![A frosted ASK mark above the words “Ceci n’est pas une simulation” on a lavender gradient](identity/share.png)

# Simulation

The trial has four views and one source, ASK’s published Consciousness + Free Will release. Edit those files in their ordinary locations. Run `node apex-solar-kiss/consciousness-free-will/relationships/build.cjs --check` from the repository root, then `python3 -B simulation/build.py`. The disposable site is in `simulation/dist`. The last line of the log contains the input inventory, release, reading digest, output hashes and route map.

Only the reading gets the new opening. The companion pages retain their original titles, maps and attribution. Both the root and the original reading path resolve to the same document. Relative reading links from the other three pages land below the opening. All four trial views use one light social card. The reading shares the trial root and each companion shares its own URL. The original CFW publication keeps its own preview and research citations.

## Files

- `inputs.txt` lists the ordinary site's approved public inputs. Review this list when adding a dependency. Test both map exports and follow links from the Figures page after structural changes.
- `identity/` contains the light and dark layers for Andrew S Klug’s frosted ASK mark and its Orbitron Regular lettering. The opening and menu use the same images. The menu fits the visible letters to the ASK control and lets the glow extend past its edges. The opening styles adapt [pipeline’s entrance](https://github.com/apexSolarKiss/pipeline/blob/ece80c52cf39bb93ff038259a94a3d2e264e4a9a/docs/assets/pipeline/pipeline.css). Shared styles, font notices and map scripts come from ASK unchanged.
- `vercel.json` applies to this project only. Set its root to `simulation`, include files outside that root and build every update to `main` even if only CFW files outside that root changed. The root site's exclusions keep these sources out of the ordinary deployment.

## Delivery

Vercel builds both sites independently from the same ASK commit. The ordinary site serves the CFW sources directly. The trial reads those same sources and builds its own opening and companion pages. Automatic assignment to the intended production domains is required on both projects for hands-off publication. With assignment off, a successful build can remain staged.

The CFW delivery workflow checks public content. Enable `SIMULATION_TRIAL_ACTIVE=true` only for an authorized public trial. A push to main, a production deployment status, the daily schedule or a manual main run starts a comparison. The job needs read-only repository checkout and public HTTPS access. It uses no Vercel credential. It cannot publish a build, identify a deployment or distinguish deployments with identical content. Verify the project, assignments and deployment IDs separately at launch, promotion, rollback and when investigating a failure.

The checker reads ASK’s public main ref before and after each comparison. If that ref is unavailable or differs from the checkout, the run fails. Check the run for the latest main or rerun from main. For a content mismatch, inspect the reported path and expected release. Check both deployments and rebuild the affected site from the intended release. Keep ordinary CFW publication independent.

Every run checks both publications against the current main checkout. An authorized rollback may explicitly pin a release with the repository variable `SIMULATION_ROLLBACK`. Its value joins the current main SHA, the earlier release SHA and the activation time in Unix seconds with a colon between fields. Use full lowercase SHAs. Both sites must match the nominated release. The summary identifies a verified rollback separately. Clear the pin after recovery. A new main revision, a future timestamp or a pin aged 24 hours or more fails verification.

## Artwork

Copyright 2026 Andrew S Klug // ASK. The Apache License, Version 2.0 in the repository root covers ASK’s rights in the four original PNG layers under `identity/`. The 1200 × 630 social card in `identity/share.png` places the two light layers on the ASK light gradient. The artwork adapts ASK’s mark with Nano Banana and uses Orbitron Regular for the lettering. Third-party material retains its own terms. No separate permission to use names or marks is added.
