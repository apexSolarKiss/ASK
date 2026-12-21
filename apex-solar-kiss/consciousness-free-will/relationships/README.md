# Recorded relationships

The [relationship map](https://a-s-k.studio/apex-solar-kiss/consciousness-free-will/relationships) uses the released CFW atlas at `../atlas-data.public.js`. It opens on the whole field of linked objects and sources. The other basis places primary objects with a recorded primary-object link. Search and inspection include the full release. The [radial map](https://a-s-k.studio/apex-solar-kiss/consciousness-free-will/map) organizes the same release by containment.

## Maintaining the release

The page uses the site's foundations and shell, and vendors the design system's `diagram-interactive-network` files together. CFW owns the saved coordinates, bases, row admissions, labels, shapes and state meanings, and its record addresses. Geometry measures shortest paths in each connected component under the chosen basis. Disconnected components occupy separately packed regions. The filter changes visible links while preserving the basis coordinates. List and inspector rows carry their registered relation ID or an address made from the released generation, plane and original zero-based row index. This keeps parallel field references individually traceable even when they cite the same endpoints.

Only the active rows in `registered` and the field references in `recorded` enter the network. The five entries in `withdrawn` retain their original IDs, former labels, endpoints and reasons in [Withdrawn relations](https://a-s-k.studio/apex-solar-kiss/consciousness-free-will/relationships#withdrawn) and the relevant record inspectors. A bookmark for the former conflict view opens this history. Neither withdrawals nor the separately recorded `unedged` context enter the layouts. Review the active and withdrawn ID checks in `build.cjs` against the register when it changes.

F-001 and F-002 carry 19 references to 17 distinct readings. Both inspectors distinguish those readings from each source’s own grade. If the references change, review each limb, event and grade in both directions, including repeated uses, before updating the ordered digest of the source and target IDs and notes in `build.cjs`. Check the explanation of extracted text on the survey page and in both maps.

N-459 records two propositions from S-514 event 1. Inspect them separately even though they make one undirected pair. The two records form their own expanded component and neither receives a primary position. S-515 and S-516 are searchable with no recorded links. Survey comparisons and map links to the readings are navigation only.

Serve the ASK repository from its root. The static page reads the public atlas directly. Before drawing, it checks the atlas generation and population against the saved census and verifies that both sets of positioned IDs resolve to released records. Run `node apex-solar-kiss/consciousness-free-will/relationships/build.cjs --check` from the repository root to verify the atlas identity, both sets of positioned IDs, linked and unlinked populations for each diagnostic, all six diagnostic pair sets, and the generated source qualifications. Running the command without `--check` refreshes `qualifications.json` from the radial adapter's published table. The build checks that every adopted reference has corresponding wording. The **CFW relationship release** pull-request check runs this validation and the typography checks below for changes anywhere under CFW or to the workflow itself.

For a new atlas release, review the edition-specific checks in `geometry.py` against the released rows. That script reads the same atlas and writes `coordinates.json` and `census.json`. Set `QUARTO_SHARE_PATH` to Quarto 1.7.33's share directory and run `python3 geometry.py` from this directory. The layout uses Graphviz 3.0.0 neato, fixed start 70, and stress majorization over unique undirected endpoint pairs. `run-neato.mjs` checks the exact JS and WebAssembly bytes before loading them. The saved release was calculated with Node 22.12.0, Python 3.9.6 and NumPy 2.0.2. Viewers use the saved placements without running the solver.

Review the new census, update the coordinate digest in `build.cjs`, and run `python3 geometry.py --check` to reproduce both files in memory and compare their bytes. Then run `node build.cjs` and `node build.cjs --check`. Keep the atlas, placements, census and qualifications together when publishing a revised release.

## Publishing CFW text

Use the [ASK public prose rule](https://github.com/apexSolarKiss/design-system-ASK) in authored English, including static HTML, figures, metadata and accessible names. Use double marks for the primary quotation, single marks inside it and a right apostrophe, as in “I can’t tell what ‘I’ means here.” Keep source wording, code and technical literals exact.

The release stays intact. `../cfw-typography.js` typesets the earlier prose when it is displayed. A citation can have editorial quotation marks around a title whose own punctuation must survive. The source inspector’s exact work, complete released records, original rows and recorded rulings preserve the supplied text. Keep article checks against the source. Publish matching static and scripted text for the opening and four-question figure.

Run `node build.cjs --check` here after replacing atlas data or editing CFW text. The check compares the source fields and their display forms against the reviewed punctuation in `../check-typography.cjs`. If that set changes, then inspect the affected prose, titles, excerpts, clipping boundaries and locators against the new source. Update the field assignments and protection examples as needed. Check quoted text across links and emphasis as one passage, especially nested quotations and leading apostrophes. When a new literal needs straight marks in HTML, protect its exact text in both checks and test it against the source. Never rewrite the literal to satisfy the check. Replace the digest only after reviewing the differences and running the browser check.

Before publishing, run the following from this directory with Chrome installed. Supply the design system’s [checker](https://github.com/apexSolarKiss/design-system-ASK/blob/main/tools/check-public-prose.mjs) and a local Playwright Core module by path.

```sh
node ../check-typography.cjs /path/to/tools/check-public-prose.mjs /path/to/playwright-core/index.mjs
```

This checks the four pages from local files, including searches with typed and pasted quotation marks. The radial map uses the design system’s `foldQuotes` option before ranking. The test checks that the drawer shows the first 40 matches in order and that quotation style leaves the full order unchanged. When updating the pattern, copy the radial files and their required foundations unchanged from one design system revision.

Inspect the changed passages in both themes at narrow and wide widths. Also verify the static opening, survey and figures with scripts disabled.

## Contents and heading focus

The release check verifies the seven inline destinations and runs the menu builder without atlas data. It compares the ordered titles and fragments under the current page with the inline list.

Before publishing changes to the contents, the readings or the navigation panel, run both browser checks here with Chrome and Playwright’s WebKit installed.

```sh
node ../check-navigation.cjs /path/to/playwright-core/index.mjs chromium
node ../check-navigation.cjs /path/to/playwright-core/index.mjs webkit
```

Each run checks the rendered menu, the numbered readings and both ways to reach all seven headings at three widths with normal and reduced motion. Check the panel and heading focus with touch and VoiceOver on an iPhone when available.
