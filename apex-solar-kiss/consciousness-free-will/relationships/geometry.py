#!/usr/bin/env python3
"""Build both offline graph bases from the released atlas. Requires NumPy."""
import argparse
import hashlib
import json
import math
import os
import platform
import sys
from collections import Counter, deque
import subprocess
from pathlib import Path

for name in ("VECLIB_MAXIMUM_THREADS", "OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ[name] = "1"
import numpy as np

ROOT = Path(__file__).resolve().parent
CANVAS_UNIT = 100
COMPONENT_GAP = 1.1
SEED = 70



def encoded(data):
    return (json.dumps(data, ensure_ascii=False, sort_keys=True, indent=2, allow_nan=False) + "\n").encode()


def digest(data):
    return hashlib.sha256(data).hexdigest()


def read_atlas():
    raw = (ROOT.parent / "atlas-data.public.js").read_bytes()
    text = raw.decode("utf-8").strip()
    prefix = "window.CFW_ATLAS = "
    assert text.startswith(prefix) and text.endswith(";"), "wrong atlas assignment"
    return json.loads(text[len(prefix):-1]), digest(raw)


def pair(row):
    return tuple(sorted((row["from"], row["to"])))


def groups(pairs):
    neighbors = {}
    for a, b in sorted(pairs):
        assert a != b, "a self-loop needs an explicit geometry policy"
        neighbors.setdefault(a, set()).add(b)
        neighbors.setdefault(b, set()).add(a)
    seen = set()
    components = []
    for first in sorted(neighbors):
        if first in seen:
            continue
        queue = [first]
        seen.add(first)
        component = []
        while queue:
            node = queue.pop()
            component.append(node)
            for other in sorted(neighbors[node] - seen):
                seen.add(other)
                queue.append(other)
        components.append(sorted(component))
    return neighbors, sorted(components, key=lambda c: (-len(c), c[0]))


def graph_census(rows, primary, sources, source_basis, objects):
    pairs = {pair(e) for e in rows}
    neighbors, components = groups(pairs)
    linked_primary = primary.intersection(neighbors)
    linked_sources = sources.intersection(neighbors)
    primary_regions = [
        sorted({objects[n]["region"] for n in component if n in primary})
        for component in components
    ]
    return {
        "rows": len(rows), "pairs": len(pairs),
        "linkedPrimary": len(linked_primary), "linkedSources": len(linked_sources),
        "unlinkedPrimary": len(primary - linked_primary),
        "unlinkedSources": len(sources - linked_sources) if source_basis else None,
        "sourcesOutsidePlacementPopulation": 0 if source_basis else len(sources),
        "componentSizes": [len(c) for c in components],
        "componentsMixingNonHubPrimaryRegions": sum(
            len(set(regions) - {"The hub // shared frame"}) > 1 for regions in primary_regions
        ),
        "pairSetSHA256": digest(encoded(sorted(pairs))),
    }


def graph_distances(nodes, neighbors):
    index = {node: i for i, node in enumerate(nodes)}
    adjacent = [[index[b] for b in sorted(neighbors[a])] for a in nodes]
    dist = np.full((len(nodes), len(nodes)), -1, dtype=int)
    for i in range(len(nodes)):
        row = dist[i]
        row[i] = 0
        queue = deque([i])
        while queue:
            first = queue.popleft()
            for nxt in adjacent[first]:
                if row[nxt] == -1:
                    row[nxt] = row[first] + 1
                    queue.append(nxt)
    assert np.all(dist >= 0)
    return dist.astype(float)


def euclidean(xy):
    return np.hypot(xy[:, None, 0] - xy[:, 0], xy[:, None, 1] - xy[:, 1])


def solve_batch(requests):
    output = subprocess.run(
        ["node", str(ROOT / "run-neato.mjs")], input=json.dumps(requests),
        capture_output=True, text=True,
    )
    if output.returncode:
        raise RuntimeError("Pinned neato runtime failed: " + output.stderr[-3000:])
    if output.stderr.strip():
        raise RuntimeError("neato produced diagnostics: " + output.stderr[:2000])
    solved = json.loads(output.stdout)
    assert len(solved) == len(requests), "missing graph output"
    return [np.asarray(points, dtype=float) for points in solved]


def nearest_sets(xy, k=5):
    distances = euclidean(xy)
    np.fill_diagonal(distances, np.inf)
    return np.argsort(distances, axis=1, kind="stable")[:, :min(k, len(xy) - 1)]


def crossings(xy, edges):
    """Count proper interior intersections. Shared endpoints or tangencies do not count."""
    starts = xy[edges[:, 0]]
    ends = xy[edges[:, 1]]
    vectors = ends - starts
    total = 0
    def cross(u, v):
        return u[..., 0] * v[..., 1] - u[..., 1] * v[..., 0]
    for i, (a, b) in enumerate(edges):
        js = np.arange(i + 1, len(edges))
        js = js[(edges[js, 0] != a) & (edges[js, 1] != a) & (edges[js, 0] != b) & (edges[js, 1] != b)]
        x1 = cross(vectors[i], starts[js] - starts[i])
        x2 = cross(vectors[i], ends[js] - starts[i])
        y1 = cross(vectors[js], starts[i] - starts[js])
        y2 = cross(vectors[js], ends[i] - starts[js])
        total += int(np.count_nonzero((x1 * x2 < -1e-14) & (y1 * y2 < -1e-14)))
    return total


def layout(pairs):
    neighbors, components = groups(pairs)
    solved = []
    diagnostics = []
    summed_stress = 0
    comparison_pairs = 0
    edge_lengths = []
    crossing_count = near_centers = 0
    requests = []
    for nodes in components:
        index = {n:i for i,n in enumerate(nodes)}
        edge_indices = [(i,index[b]) for i,a in enumerate(nodes) for b in sorted(neighbors[a]) if i < index[b]]
        requests.append({"size":len(nodes), "edges":edge_indices, "seed":SEED})
    # The perturbed trial uses exactly the largest component's graph.
    xy_list = solve_batch(requests + [{**requests[0],"seed":SEED+1}])
    for i, nodes in enumerate(components):
        delta = graph_distances(nodes, neighbors)
        xy = xy_list[i]
        local_edges = np.array(requests[i]["edges"])
        distances = euclidean(xy)
        rows, cols = np.triu_indices(len(nodes), k=1)
        errors = (distances[rows, cols] / delta[rows, cols] - 1)**2
        summed_stress += float(errors.sum())
        comparison_pairs += len(rows)
        edge_lengths.extend(distances[local_edges[:, 0], local_edges[:, 1]].tolist())
        crossing_count += crossings(xy, local_edges)
        near_centers += int(np.count_nonzero(distances[rows, cols] < 0.05))
        entry = {"size": len(nodes), "firstID": nodes[0],
                 "relativeDistanceRMSE": round(float(np.sqrt(errors.mean())), 5)}
        if i == 0:
            alt = xy_list[-1]
            first, second = nearest_sets(xy), nearest_sets(alt)
            agreement = np.array([len(set(a) & set(b))/len(a) for a,b in zip(first,second)])
            selected = ["CFW-Q-001","CFW-C-001","CFW-S-232","CFW-N-272"]
            sampled = {s: float(agreement[nodes.index(s)]) for s in selected if s in nodes}
            coord_alt = euclidean(alt)
            alt_errors = (coord_alt[rows, cols] / delta[rows, cols] - 1)**2
            entry["changedStartSeed"] = {
                "seed": SEED + 1,
                "relativeDistanceRMSE": round(float(np.sqrt(alt_errors.mean())), 5),
                "top5EuclideanNeighborsMeanRetention": round(float(agreement.mean()), 4),
                "top5EuclideanNeighborsRetentionAt": sampled,
            }
        xy = xy - xy.min(axis=0)
        solved.append((nodes, xy))
        diagnostics.append(entry)
    sizes = [xy.max(axis=0) for _, xy in solved]
    shelf_width = max(max(w for w,h in sizes), math.sqrt(sum((w+COMPONENT_GAP)*(h+COMPONENT_GAP) for w,h in sizes))*1.25)
    x = y = shelf_height = 0.
    coordinates = {}
    for (nodes, xy), (w,h) in zip(solved,sizes):
        if x and x+w > shelf_width:
            y += shelf_height + COMPONENT_GAP
            x = shelf_height = 0.
        for node, p in zip(nodes, xy):
            coordinates[node] = [round(float((p[0]+x)*CANVAS_UNIT), 4), round(float((p[1]+y)*CANVAS_UNIT),4)]
        x += w + COMPONENT_GAP
        shelf_height = max(shelf_height,h)
    assert set(coordinates) == set(neighbors)
    points = np.array(list(coordinates.values()))
    assert np.isfinite(points).all()
    return coordinates, {
        "bounds": [*points.min(axis=0).tolist(), *points.max(axis=0).tolist()],
        "unitsPerGraphHop": CANVAS_UNIT, "nonsemanticGap": round(CANVAS_UNIT * COMPONENT_GAP, 4),
        "relativeDistanceRMSE": round(math.sqrt(summed_stress/comparison_pairs),5),
        "withinComponentPairDistances": comparison_pairs,
        "edgeLengthHopUnitsP05MedianP95": [round(float(x),5) for x in np.percentile(edge_lengths,[5,50,95])],
        "properCrossingsIfAllUniquePairsDrawn": crossing_count,
        "nodeCenterPairsBelowFiveCanvasUnits": near_centers,
        "components": diagnostics,
    }


def assert_expected(census, coords, primary, sources):
    expected = {
        "primary": [(212,207,124,0,425,None,124), (3,3,5,0,544,None,3), (63,63,94,0,455,None,11)],
        "expanded": [(1103,995,379,220,170,296,519), (3,3,5,0,544,516,3), (855,752,371,189,178,327,327)],
    }
    assert (len(primary),len(sources)) == (549,516), "different edition: recheck expected corpus"
    for mode, cases in expected.items():
        for which,want in zip(("all","registeredOnly","questionsSuppressed"),cases):
            r = census["bases"][mode][which]
            got = tuple(r[f] for f in ("rows","pairs","linkedPrimary","linkedSources","unlinkedPrimary","unlinkedSources")) + (r["componentSizes"][0],)
            assert got == want, f"{mode}/{which} census mismatch: {got} vs {want}"
        assert census["bases"][mode]["questionsSuppressed"]["componentsMixingNonHubPrimaryRegions"] == 0
        assert "CFW-T-020" not in coords[mode]
        assert ("CFW-N-272" in coords[mode]) == (mode == "expanded")


def build():
    data, input_hash = read_atlas()
    objects = {o["id"]:o for o in data["objects"]}
    assert len(objects) == len(data["objects"])
    for plane in ("registered","recorded","unedged"):
        for row in data[plane]:
            assert row["from"] in objects and row["to"] in objects, "unknown endpoint"
    primary = {n for n,o in objects.items() if o["class"] != "CFW-S"}
    sources = objects.keys() - primary
    questions = {n for n,o in objects.items() if o["class"] == "CFW-Q"}
    registered, recorded = data["registered"], data["recorded"]
    primary_refs = [e for e in recorded if e["from"] in primary and e["to"] in primary]
    census = {
        "atlasSHA256": input_hash, "familyGeneration": data["meta"]["family_generation"],
        "population": {"primary":len(primary),"sources":len(sources),"total":len(objects)},
        "withdrawn": len(data["withdrawn"]),
        "planes": {"registered":len(registered),"recorded":len(recorded),"unedged":len(data["unedged"]),
                   "primaryRecorded":len(primary_refs),
                   "sourceToPrimary":sum(e["from"] in sources and e["to"] in primary for e in recorded),
                   "primaryToSource":sum(e["to"] in sources and e["from"] in primary for e in recorded),
                   "sourceToSource":sum(e["from"] in sources and e["to"] in sources for e in recorded)},
        "bases": {},
    }
    coordinates = {}
    opening = {"CFW-"+s for s in ["Q-001","N-413","N-414","B-002","B-003","C-001","C-004","C-007"]}
    controls = [("CFW-F-001","CFW-N-272"),("CFW-B-002","CFW-B-004"),("CFW-B-003","CFW-B-004")]
    controls.extend((r["former_from"], r["former_to"]) for r in data["withdrawn"])
    for mode, rows in [("primary", registered+primary_refs), ("expanded", registered+recorded)]:
        source_basis = mode == "expanded"
        suppressed = [e for e in rows if e["from"] not in questions and e["to"] not in questions]
        bases = {k:graph_census(es,primary,sources,source_basis,objects)
                 for k,es in [("all",rows),("registeredOnly",registered),("questionsSuppressed",suppressed)]}
        pairs = Counter(pair(e) for e in rows)
        neighbors, comps = groups(pairs)
        assert all(tuple(sorted(ab)) not in pairs for ab in controls), "forbidden geometry edge"
        assert {"CFW-C-008","CFW-C-009"}.isdisjoint(neighbors), "the withdrawn comparison has no placement"
        assert pairs[("CFW-C-001","CFW-Q-001")] == 2
        if source_basis:
            assert {"CFW-N-099", "CFW-T-006", "CFW-S-111"} in [set(c) for c in comps if len(c) == 3]
            for record in ("CFW-N-099", "CFW-T-006"):
                assert pairs[tuple(sorted((record, "CFW-S-111")))] == 2
            assert {"CFW-N-459", "CFW-S-514"} in [set(c) for c in comps if len(c) == 2]
            assert pairs[("CFW-N-459", "CFW-S-514")] == 2
        else:
            assert "CFW-N-459" not in neighbors
        assert {"CFW-S-515","CFW-S-516"}.isdisjoint(neighbors)
        opening_rows = [e for e in rows if e["from"] in opening and e["to"] in opening]
        assert len(opening_rows)==10 and len({pair(e) for e in opening_rows})==9
        deg = {n:len(neighbors.get(n,[])) for n in ("CFW-Q-001","CFW-S-232","CFW-N-272","CFW-T-020","CFW-N-121")}
        assert deg["CFW-Q-001"] == (87 if source_basis else 51)
        assert deg["CFW-S-232"] == (46 if source_basis else 0)
        assert sorted(neighbors.get("CFW-N-272",[])) == (["CFW-S-232","CFW-S-247","CFW-S-310"] if source_basis else [])
        coordinates[mode], geom = layout(pairs)
        bases["geometry"] = geom
        bases["controls"] = {"namedDegrees":deg,"openingRows":10,"openingPairs":9}
        census["bases"][mode] = bases
    assert_expected(census,coordinates,primary,sources)
    return {"census.json": encoded(census), "coordinates.json": encoded(coordinates)}


if __name__ == "__main__":
    if not __debug__:
        sys.exit("Run without -O to retain the validation checks.")
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--check", action="store_true", help="regenerate in memory and compare saved bytes")
    args = p.parse_args()
    artifacts = build()
    if args.check:
        data, _ = read_atlas()
        primary = {o["id"] for o in data["objects"] if o["class"] != "CFW-S"}
        sources = {o["id"] for o in data["objects"] if o["class"] == "CFW-S"}
        broken = json.loads(artifacts["census.json"])
        broken["bases"]["expanded"]["questionsSuppressed"]["pairs"] += 1
        try:
            assert_expected(broken, json.loads(artifacts["coordinates.json"]), primary, sources)
        except AssertionError as exc:
            assert "expanded/questionsSuppressed census mismatch" in str(exc)
            print("Negative control rejected a fabricated suppressed-graph pair:", exc)
        else:
            sys.exit("Negative control unexpectedly passed")
        triangle = np.ones((3,3)) - np.eye(3)
        points = solve_batch([{"size":3, "edges":[[0,1],[0,2],[1,2]],"seed":SEED}])[0]
        max_error = np.max(np.abs(euclidean(points) - triangle))
        assert max_error < 0.02, "equilateral three-cycle recovery failed"
        print(f"Three-cycle control: maximum unit-distance error {max_error:.5f} hop (limit 0.02).")
    for name, raw in artifacts.items():
        path = ROOT/name
        if args.check:
            if raw != path.read_bytes():
                sys.exit(f"Reproduction failed for {name}")
        else:
            path.write_bytes(raw)
        print(name, digest(raw), len(raw))
    print(f"Runtime: Python {platform.python_version()}, NumPy {np.__version__}, {platform.system()} {platform.machine()}")
