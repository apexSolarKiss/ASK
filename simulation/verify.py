"""Read both production aliases. Run independently, even if the trial never built."""
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import build_opener, HTTPRedirectHandler, Request

from build import ASK, BASE, CFW, IDENTITY, ROUTES, VIEWS, check, render, sha

TRIAL = 'https://simulation.a-s-k.studio'
ASK_PROJECT = 'prj_TkjfagGr3lLpZ2upqMEVT9lIrzP1'
TEAM = 'team_HI6AitL3lwDY1FdXzOoAqSVW'


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def get(url, headers=None):
    request = Request(url, headers=headers or {})
    try:
        with build_opener(NoRedirect).open(request, timeout=15) as r:
            return r.status, r.headers, r.read()
    except HTTPError as e:
        return e.code, e.headers, b''


def identity(site):
    host = site.split('//')[1]
    project = ASK_PROJECT if site == ASK else os.environ['TRIAL_PROJECT']
    check(site == ASK or (project and project != ASK_PROJECT), 'Specify an isolated trial project')
    token = os.environ['HOSTING_READ_TOKEN']
    check(token, 'Missing read access')
    status, _, data = get(f'https://api.vercel.com/v13/deployments/{host}?teamId={TEAM}',
                          {'Authorization': 'Bearer ' + token})
    check(status == 200, f'{host} deployment lookup HTTP {status}')
    deployment = json.loads(data)
    meta = deployment['meta']
    revision = meta['githubCommitSha']
    check(deployment.get('projectId', deployment.get('project', {}).get('id')) == project
          and deployment['readyState'] == 'READY' and deployment['target'] == 'production'
          and meta['githubCommitRef'] == 'main' and re.fullmatch('[a-f0-9]{40}', revision),
          f'{host} unexpected project, target or revision')
    return {'id': deployment['id'], 'sha': revision, 'project': project}


def git(*args):
    return subprocess.check_output(['git', '-C', str(BASE.parent), *args])


def expected(revision, trial):
    # Use only tracked data from the served revision. Never run its code.
    git('merge-base', '--is-ancestor', revision, 'HEAD')
    if trial:
        # Never substitute today's generator or routes for an incompatible
        # historical revision, or execute code from a rollback target.
        for name in ('build.py', 'vercel.json'):
            check(git('show', revision + ':simulation/' + name) == (BASE / name).read_bytes(),
                  f'Incompatible simulation/{name} at {revision}. Review the release before retrying.')
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp).resolve()
        files = (BASE / 'inputs.txt').read_text().splitlines()
        for key in files + ['/simulation/inputs.txt'] + ['/simulation' + name for name in IDENTITY]:
            path = root / key[1:]
            path.parent.mkdir(parents=True, exist_ok=True)
            here = BASE.parent / key[1:]
            local = here.read_bytes()
            path.write_bytes(local if not trial and key.startswith('/simulation/') else
                             git('show', revision + ':' + key[1:]))
            if key == '/simulation/inputs.txt':
                check(path.read_bytes() == local, 'Changed trial inventory requires review')
        return render(root)


def verify_one(request, fetch):
    site, path, expected_bytes = request
    status, headers, data = fetch(site + path)
    if expected_bytes is None:
        check(status == 404, f'{site}{path} leak check HTTP {status}')
    else:
        check(status == 200, f'{site}{path} HTTP {status}')
        if site == TRIAL:
            directives = headers.get('X-Robots-Tag', '').lower().split(',')
            check(any(value.strip() == 'noindex' for value in directives), f'{site}{path} noindex')
        elif path in VIEWS:
            robots = headers.get('X-Robots-Tag', '').lower()
            check(not re.search(r'\b(noindex|none)\b', robots), f'{site}{path} blocked by header')
        check(data == expected_bytes, f'{site}{path} expected {sha(expected_bytes)} received {sha(data)}')
    return (site + path, status, sha(data) if expected_bytes is not None else None)


def intended():
    """Use the trusted main checkout for every trigger, including status and scheduled runs."""
    head = git('rev-parse', 'HEAD').decode().strip()
    pin = os.getenv('SIMULATION_ROLLBACK', '')
    if not pin:
        return head, 'CURRENT'
    # A rollback must explicitly name this main, an earlier release and its activation
    # time (Unix seconds). A new main or 24 hours invalidates the exception.
    match = re.fullmatch(r'([0-9a-f]{40}):([0-9a-f]{40}):([0-9]{10})', pin)
    check(match, 'Malformed rollback pin')
    anchor, target, issued = match.groups()
    check(anchor == head and target != head, 'Rollback does not apply to current main')
    check(0 <= time.time() - int(issued) < 86400, 'Rollback outside its 24-hour window')
    git('merge-base', '--is-ancestor', target, head)
    return target, 'ROLLBACK'


def compare(resolve=identity, build=expected, fetch=get):
    revision, mode = intended()
    current, candidate, target = build(revision, True)
    label = f"{mode} {revision} digest {target['digest']}"
    print('Intended release', label, flush=True)
    basis = {site: resolve(site) for site in (ASK, TRIAL)}
    print('Active deployments', json.dumps(basis), flush=True)
    canonical, _, ordinary = build(basis[ASK]['sha'], False)
    source, mirror, trial = build(basis[TRIAL]['sha'], True)
    for site, release in ((ASK, ordinary), (TRIAL, trial)):
        print(site, release['release'], release['family'], release['digest'], flush=True)
    for path in sorted(set(canonical) | set(source)):
        check(canonical.get(path) == source.get(path), f'CFW input mismatch {path} on {TRIAL} vs {ASK}')
    check(ordinary['digest'] == trial['digest'], 'CFW digest differs')
    for path in sorted(set(canonical) | set(current)):
        check(canonical.get(path) == current.get(path), f'Pending ASK release {path} for {label}')
    check(ordinary['digest'] == trial['digest'] == target['digest'], f'Stale release for {label}')
    for path in sorted(set(mirror) | set(candidate)):
        check(candidate.get(path) == mirror.get(path), f'Pending trial release {path} for {label}')
    requests = [(ASK, path.removesuffix('/index.html'), value) for path, value in canonical.items()]
    requests += [(TRIAL, path, value) for path, value in mirror.items() if not path.endswith('.html')]
    requests += [(TRIAL, path, mirror[name]) for path, name in ROUTES.items()]
    requests += [(ASK, path, None) for path in ('/simulation/build.py', '/simulation/identity/symbol-light.png',
                                               '/identity/opening.css', '/simulation/inputs.txt',
                                               '/.github/workflows/cfw-delivery.yml')]
    requests += [(TRIAL, path, None) for path in ('/apex-solar-kiss', '/asymptotic-system-key',
                                                 '/simulation/build.py', '/inputs.txt')]
    with ThreadPoolExecutor(5) as pool:
        receipts = list(pool.map(lambda req: verify_one(req, fetch), requests))
    for site in (ASK, TRIAL):
        for legacy in ('guides', 'diagrams'):
            url = site + CFW + '/' + legacy
            code, headers, _ = fetch(url)
            check(code == 308 and headers.get('Location') in (CFW + '/figures', site + CFW + '/figures'),
                  'Unexpected redirect ' + url)
            # The edge can omit robots headers on redirects. Require the exact
            # destination and its independently verified page on the same host.
            check(any(link == site + CFW + '/figures' and status == 200
                      for link, status, _ in receipts), 'Unverified redirect destination ' + url)
        check(resolve(site) == basis[site], f'{site} changed during verification')
    check(os.getenv('DELIVERY_STATE') not in ('failure', 'error'),
          'Production reported a failed deployment. Inspect the release even if old bytes still match.')
    print(json.dumps(receipts))
    check(intended() == (revision, mode), 'Intended release changed during verification')
    return f"{label}. Verified {len(receipts)} responses and four redirects. Release {trial['release']} " \
           f"{trial['family']}, inputs {trial['digest']}. {json.dumps(basis)}"


def main():
    # Allow a slow build to settle. A nightly comparison also covers missing provider events.
    deadline = time.monotonic() + 180
    while True:
        # Retry transient delivery gaps only. An invalid or future-dated
        # operator instruction must fail this run at once.
        valid_intent = False
        try:
            intended()
            valid_intent = True
            result = compare()
            passed = True
            break
        except Exception as error:
            result = f'ASK release owner // check both serving revisions and {TRIAL}. {error}'
            print(result, flush=True)
            if not valid_intent or time.monotonic() >= deadline or os.getenv('DELIVERY_STATE') in ('failure', 'error'):
                passed = False
                break
            time.sleep(20)
    print(result)
    if os.getenv('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as report:
            verdict = 'VERIFIED ROLLBACK' if result.startswith('ROLLBACK ') else 'PASS'
            print('## CFW delivery //', verdict if passed else 'INVESTIGATE', '\n\n', result, file=report)
    return 0 if passed else 1


if __name__ == '__main__':
    sys.exit(main())
