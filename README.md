# ASK

The **ASK** meta-brand front door — the meta-brand surface itself, and a coded
static **reference implementation of [`design-system-ASK`](https://github.com/apexSolarKiss/design-system-ASK)**.
The front door is a build artifact (proof), not a brochure.

The repo is named `ASK` (no category suffix) deliberately: this is the one
surface that *is* ASK-the-entity — it carries ASK's own Tier 3 (the `ASK` name
+ the `logo-ASK` wordmark). Category-suffix grammar (`asset-pipeline-ASK`,
`design-system-ASK`) names artifacts *inside* the ecology; this is not one of
those. The domain `A-S-K.studio` uses the `A-S-K.` URL workaround; the artifact
identity does not.

> **order from chaos // beauty in systems**

## What it is

The root front door is a single static page — no build step, no framework — within a multi-page static site. It consumes the canonical
ASK design tokens (vendored `colors_and_type.css`, fonts, and the `logo-ASK`
wordmark) — no new colors, type, or scale. It carries
ASK's own **Tier 3** identity (the wordmark + the `ASK` name) and inherits
Tier 1 (foundation) and Tier 2 (ASK design language, incl. the tagline).

**Page chrome is inherited, not local.** Every content page except the homepage
consumes the vendored `surface-shell` **pattern** (`surface-shell.css`) — a
pinned, byte-identical copy of the canonical file in `design-system-ASK`, never
hand-edited here. The shell owns the page container, the header, the wordmark
slot, the structural title and lede, the header rule, and the footer ROW — its
alignment and arrangement. It does not own each footer destination's
presentation: those are compact actions, so their type, geometry, paint and
interaction belong to the action rule. The shell is Tier-3-neutral — it carries
no Tier 3 value and supplies none; this site supplies its own. ASK **consumes the shell's
optional navigation runtime**: `surface-shell.js` is vendored once at the repo
root and every shell page loads it. The runtime is opt-in per page — it acts
only where that page authors a `template.surface-nav-source`, and without it a
page keeps an ordinary home link rather than a dead control. The visible
breadcrumb remains the single authored path; the panel derives the current
location from it, so no page states its own position twice. `site.css` adds ASK's own payload layout and instance adaptations around
it; it no longer owns a shared page shell of its own.

The 68 p5 sketch runners under `assets/asymptotic/p5/gallery/` are not content
pages and are outside the shell: they are full-viewport canvas embeds loaded in
iframes, with no site chrome by design.

One page is a **named full-viewport interactive-application exception**:
`/apex-solar-kiss/consciousness-free-will/map/`, the CFW mind map over its typed
relation atlas. The map is a fixed full-viewport application rather than a
scrolling document, so it does not consume `surface-shell`; it follows the
design-system interactive-diagram family grammar and carries ASK Tier 3 in its
application bar. It is drawn by the design-system interactive radial pattern,
`diagram-interactive-radial`, vendored beside the route, pinned and
byte-identical; the map's own adapter, instance and page layer supply its
content, its links and its bar. The exception applies only to that one page and
creates no exemption for ordinary non-home content pages.

The route root, `/apex-solar-kiss/consciousness-free-will/`, is an **ordinary
conclusions shell page**: it adopts `surface-shell` and the shell's navigation
like every other subpage, and links to the Radial map, Recorded relationships and the full collection at
`figures/`. Three essay figures also appear beside the passages they illustrate. It carries three distinct
things — a structured survey over that atlas, a separately labelled ASK-authored
conclusion derived from the operator-side family hub, and a separately labelled
ASK prospective axis: the question-space that research opened and did not survey.
Neither ASK section is a survey finding, and neither settles any of the survey's
held questions. The prospective axis is not a seventh held question either. The orientation
overlay that used to hold the conclusions inside the application, and its
footer, no longer exist.

**Three visual rules are inherited too.** `surface-panel.css` (the shared visual
contract for live content panels), `surface-action.css` (the shared
compact-action contract) and `surface-text-link.css` (the shared unboxed
textual-link contract) are vendored the same way — pinned, byte-identical, never
hand-edited here. The homepage's three tier panels consume the panel rule; every
page's compact controls consume the action rule. Both own presentation — and the
action rule its interaction as well — but neither owns markup or semantics. ASK
keeps its own element semantics, destinations, copy, row and placement decisions.
The panel rule deliberately leaves support-copy foreground local; the action rule
owns its base foreground, with only the bounded `gal-link` on-image paint
adaptation described below. The text-link rule is **opt-in by class** — only an
element carrying `.surface-text-link` takes it — and it sets no foreground at
all: the contextual text colour stays consumer-owned, supplied by whichever
region the link sits in. The unboxed links set in a subpage's own prose
consume it. The CFW conclusions page also consumes it, for every link in its
reading text: its contents list, its link to the Figures collection, and its
links to ASK's method doctrine and to the sources it cites, inside its
disclosures as well as outside them. The CFW Figures page consumes it for its
contents list and its links to the conclusions and the map. The CFW map
additionally consumes it for one separate population, the inspector's source
links, whose foreground the vendored radial pattern's stylesheet supplies. Every
shaped control, mark, image link, breadcrumb and footer action is excluded by
design.

**The CFW conclusions page adopts the document register.**
`surface-document.css` (the shared document register: text roles, the space
between them, the hierarchy rail, quotation and structured text),
`surface-treatments.css` (the shared surface treatments, of which the page uses
the disclosure for the thirteen blocks that open on request, the surface axes
for those blocks and its five panels —
the framing openings of the ASK conclusion and the ASK prospective axis, the
conclusion of its section 8 and its two compressions —
the emphasis rail for its authorial callouts and attention passage, and the
emphasis label) and `surface-document-overflow.js` (the register's optional
overflow cue) are vendored the same way — pinned, byte-identical, never
hand-edited here. The conclusions page consumes all three, and the panel rule
for the material and free corners of its disclosures and panels and for each
held-question ruling's title; its own layer,
`cfw-conclusions.css`, keeps only the reading measure, rows and grids, count
figures, the search field's width and its results, section error line and the
space the register's compositions do
not set after a list and before each compression panel. The CFW Figures page
adopts the same three, and the panel rule for its three disclosures; its own
layers are listed in the file map below. Six of the thirteen
disclosures, each labeled "the ruling as recorded", hold the held-question
rulings: each disclosure's enclosure is its ruling's one surface, and the record
keeps its text roles and field layout and takes no surface of its own. The map's panels,
inspector, atlas drawer, controls and their coordination are the vendored radial
pattern's, and the map adopts neither the register nor its overflow cue. The
drawer's search field takes the shared text input, `surface-input.css`, vendored
the same way. The map's own
layer, `cfw-map.css`, composes only the application bar: the ASK mark, the title
block and the release stamp, and on a short landscape touch screen one row of
controls, so the drawing keeps the height. Where the bar's controls do not all
fit, in portrait as on a short landscape screen, their row scrolls sideways. The
pattern takes two grammars from the treatments rule. One is its **fill paint**,
which the pattern applies to every mark that asserts a governed state; a mark
that asserts none keeps the pattern's own neutral wash. The other is the
**controlled disclosure trigger**: a native button whose `aria-expanded` and
`aria-controls` state the region it opens. The inspector's collapse control is
one. On a canvas too small
to keep the map's caption and legend open beside the HUD, those two panels close
behind two more, About and Legend, beside or above the HUD, and open one at a
time above the bottom controls; where a panel would have no readable room, its
trigger is not offered. A canvas that holds them shows both panels open, placed
so that none overlaps another. The presentation of each trigger's label and
triangle indicator — pointing right when collapsed and down when expanded — and
its hover and keyboard focus come from `surface-treatments.css`, the grammar of
the asymptotic system key page's disclosures. The map loads `surface-panel.css`
before `surface-treatments.css`, the order the treatments rule and the pattern
require. The inspector folds with the panels around the map: it is collapsed on
a compact screen and wherever About and Legend have folded, and a selection, a
record or its own toggle opens it over the map.

**The browser-icon set is inherited too.** `favicon.svg`, `favicon-32.png`,
`favicon.ico` and `apple-touch-icon.png` are vendored from `design-system-ASK`,
which is the canonical implementation owner of the ASK browser-chrome
expression. The three files this site already served remained byte-identical
when that authority moved — only the ownership changed — and `favicon.ico` was
added, answering the root probe browsers make without being asked for it. As
with every other carrier here, they are pinned, byte-identical, and never
hand-edited.

**The homepage is the explicit exception.** `/index.html` keeps its own centered,
viewport-height composition and does not adopt the shell. It does consume both
visual rules.

On ordinary ASK pages, light/dark follows the system preference
(`prefers-color-scheme`) with no toggle or theming JS; the two diagonal
gradients switch with the OS. The named
`/apex-solar-kiss/consciousness-free-will/map/` full-viewport application is the
local exception: it carries a non-persistent `auto / light / dark` selector,
the vendored radial pattern's theme control. The design system's style-guide
theme selector is **not** vendored here.

## Structure — three-tier front door

| Tier | Surface | Links to |
| --- | --- | --- |
| builder | **apex solar kiss** | AP-ASK at `https://asset-pipeline.a-s-k.studio/` (direct project destination) + native `/apex-solar-kiss/` (the object map) + GitHub `@apexSolarKiss` + native `/apex-solar-kiss/design/` (live design-system surfaces + the design portfolio) |
| artistic practice | **asymptotic system key** | native `/asymptotic-system-key/` (Lightroom stills + YouTube motion as named external media) + the hosted instruments at `https://mazes.a-s-k.studio/` and `https://cubes.a-s-k.studio/` (each card shows that instrument's own sharing card, `og-image.jpg`, from its origin) |
| creative production | **ASKproduKtion** | native `/askproduktion/` (Timberland films = named external-video exception) |

The homepage leads with systems for creative operations + commercial visual production. Its apex solar kiss card names information architecture + workflow systems and links directly to AP-ASK. The builder page presents AP first, then the supporting method, execution-protocol + visual-system layers, the underlying method, other active work, research and earlier work. The other two practices retain their own identities and portfolios; UO remains active and reachable.

Native repo surfaces (`/apex-solar-kiss/`, `/askproduktion/`, `/asymptotic-system-key/`) are the public canonical. **Notion is retired as a public source.** Every former ASK public Notion surface has been migrated or retired, and none is a source of truth, a staging surface or a maintained mirror. The sole retained ASK public media-hosting exception is ASKproduKtion's Timberland video page, which hosts those films; it carries no other part of ASKproduKtion. The sociedade mecânica de futebol page separately retains links to that collaborative project's historical external records; these are not maintained ASK mirrors or pending migration work. Former Notion pages that are still reachable are historical and are not maintained. The apex solar kiss **design portfolio** is native at `/apex-solar-kiss/design/` and the builder **object map** at `/apex-solar-kiss/`; the **UI/UX** and **logo/branding comp boards** are retired. Asymptotic system key uses named external media sources (Lightroom stills + YouTube motion) through ASK-native facades.

One durable **child sub-surface** (not a fourth tier card): **studioLeoV** at `/studioleov/` — a conceptual / collaborative project under **asymptotic system key** (breadcrumbed and linked from `/asymptotic-system-key/`). It began with ASK sourcing discarded book-printing test paper from Arion Press and setting up an aperture for LeoV's expressive mark-making from early childhood onward; LeoV's drawings carry the live expressive judgment of the realized marks, while ASK's role is the project-level source of intent — substrate selection, body-of-work framing (continuity, collection, presentation, curation), and closure. **The marks are not instructed or specified by ASK; LeoV's drawing span is live expressive judgment inside the authored conditions.** In method terms, a bounded-generativity instance with a high-discretion human middle: ASK authors the aperture and governs the body; LeoV's expression generates the work inside it. Lightroom collections + Instagram are its named external media/source surfaces.

## Files

```
index.html            the homepage (inline logo-ASK wordmark; three tier panels; footer) — the explicit shell exception
site.css              ASK payload layout + shell instance adaptations, on top of the tokens (no new tokens)
site-gallery.js       ASK-local gallery dialog (not vendored) — shared by the ASKproduKtion production portfolio, the design portfolio and the sociedade mecânica de futebol page
surface-shell.css     vendored from design-system-ASK — the surface-shell PATTERN, pinned + byte-identical; every non-home content page consumes it
surface-panel.css     vendored from design-system-ASK — the live-content-panel VISUAL RULE, pinned + byte-identical; the homepage tier panels consume it (presentation only — ASK keeps its own markup, semantics, and support foreground), as do the asymptotic-system-key and studioLeoV pages' external cards, the asymptotic-system-key page's nine disclosures and its lineage page's six for their panel material and free corners, and the CFW conclusions page, for the panel material and free corners of its thirteen disclosures and its five panels (the framing openings of the ASK conclusion and the ASK prospective axis, the conclusion of its section 8 and its two compressions) and for each held-question ruling's title; the CFW Figures page takes it for the panel material and free corners of its three disclosures; the CFW map loads it ahead of surface-treatments.css, the order that rule requires, and applies none of its classes
surface-shell.js      vendored from design-system-ASK — the shell's optional NAVIGATION RUNTIME, pinned + byte-identical; opt-in per page through template.surface-nav-source
surface-text-link.css vendored from design-system-ASK — the unboxed-textual-link VISUAL RULE, pinned + byte-identical; opt-in by class; the homepage does not consume it
surface-action.css    vendored from design-system-ASK — the compact-action VISUAL RULE, pinned + byte-identical; every page's compact controls consume it (the owner owns the base surface, foreground, border, geometry and interaction; ASK keeps the element semantics, destination, copy, row and placement); the gallery cards and thumbnails, video facades, p5 launch cards and gallery dialog controls take only its attention edge, by class
surface-input.css     vendored from design-system-ASK — the single-line text-input VISUAL RULE, pinned + byte-identical; the CFW conclusions page's search field takes it in its query role, and the CFW map's atlas drawer search takes it, in the vendored radial pattern's own markup, at its compact density and in its query role; both take surface-action.css's attention edge for hover and focus
surface-document.css  vendored from design-system-ASK — the document-register VISUAL RULE, pinned + byte-identical; the CFW conclusions page and the CFW Figures page consume the full register, while the apex solar kiss, asymptotic system key and studioLeoV pages consume its document-body and authored-inline-emphasis treatment in their opening paragraphs; the apex solar kiss, design, design portfolio project, ASKproduKtion and studioLeoV pages set their section headings in its section-title role, the bonAmi.ai portfolio page sets its feature headings in its subsection-title role, and the asymptotic system key page sets the Like Art founding statement, and the cryptoEATS portfolio page its tagline, as a quotation
surface-treatments.css  vendored from design-system-ASK — the surface-treatments VISUAL RULE, pinned + byte-identical; the CFW conclusions page consumes its disclosure (thirteen blocks, six of them the held-question rulings), surface axes, emphasis rail and label, the CFW Figures page its disclosure, for three blocks, surface axes, bordered label, fill paint, including the neutral fill for the figures’ entity shapes, and marker, the asymptotic system key page its disclosure, for nine sections, and its lineage page, for six, and the CFW map its fill paint, for the marks that assert a governed state, and its controlled disclosure trigger, for the inspector's collapse control and the About and Legend triggers used where the canvas cannot hold its caption and legend open
surface-document-overflow.js  vendored from design-system-ASK — the document register's optional overflow-cue helper, pinned + byte-identical; the CFW conclusions page and the CFW Figures page load it
colors_and_type.css   vendored from design-system-ASK (canonical tokens)
fonts/                vendored Inter + JetBrains Mono (OFL)
assets/logo-ASK.*     vendored wordmark (svg primary; white + lavender-ASK png pairings)
favicon.svg           vendored from design-system-ASK — canonical browser icon, pinned + byte-identical
favicon-32.png        vendored from design-system-ASK — 32px raster browser icon, pinned + byte-identical
favicon.ico           vendored from design-system-ASK — the root-probe fallback browsers request unasked
apple-touch-icon.png  vendored from design-system-ASK — the iOS home-screen icon, pinned + byte-identical
apex-solar-kiss/      native builder subpage — current AP-ASK focus, supporting systems, method + grounding, other active work, research and earlier work
apex-solar-kiss/design/  native design gateway — live design-system surfaces, and the design portfolio: each entry of the ASK-approved selection as a card, under UI/UX or branding/identity + graphic design
apex-solar-kiss/design/{voltaire,rqwst,bonami,cryptoeats,nisei,systamental}/  design portfolio project pages — the entries that carry text or links; the other entries open as galleries on the gateway
apex-solar-kiss/consciousness-free-will/  CFW conclusions — the structured survey over the typed relation atlas, a distinct ASK-authored conclusion + an ASK prospective axis; an ordinary shell page
apex-solar-kiss/consciousness-free-will/figures/  the complete collection of 12 essay figures, grouped by essay, with one worked example; the conclusions page imports three of these same figures at their corresponding passages
apex-solar-kiss/consciousness-free-will/guides/  stable asset URLs for both pages; the former page address redirects to Figures. ASK owns the responsive geometry and connector code. The figures use the pinned diagram-static-H stylesheet (diagrams.css) for node type and line and surface-treatments.css for neutral entity fill. Only the worked example uses three-functions.css, vendored at the CFW root
apex-solar-kiss/consciousness-free-will/relationships/  Recorded relationships — the interactive network pattern inside the ordinary shell. The route reads the released atlas and two saved layouts. Run its build.cjs --check before publishing an atlas update.
apex-solar-kiss/consciousness-free-will/map/  the interactive CFW mind map — the one named full-viewport interactive-application exception to the shell; drawn by the design-system interactive radial pattern (diagram-interactive-radial: its stylesheet, modules, pointer controller and fit helper diagrams-fit.js) with spectral-state.css, all vendored in the route folder from design-system-ASK, pinned + byte-identical; the map's own code is cfw-map-adapter.js, cfw-map.js and cfw-map.css
apex-solar-kiss/sociedade/  sociedade mecânica de futebol — an earlier collaborative project (2022), outside the design portfolio; ASK's personal series from it, sociedadeMecanicaASK, is a section of the asymptotic system key page
askproduktion/        native creative-production subpage (Track A.1)
asymptotic-system-key/  native artistic-practice subpage (Track A.2; per-category p5.js pages)
asymptotic-system-key/lineage/  public-safe influence lineage (canon as substrate: readymade >> pop >> appropriation >> generative systems)
studioleov/           studioLeoV child sub-surface (conceptual/collaborative project under asymptotic system key)
NOTICE / LICENSE      Apache-2.0; provenance for the vendored foundations
vercel.json           security headers + static config
```

For repo-to-repo citations, the canonical source is the file in this repo; `A-S-K.studio` is the rendered public view.

## Hosting

Static deploy on **Vercel**; canonical domain **A-S-K.studio**. Also valid as
plain static hosting anywhere (e.g. GitHub Pages with a `.nojekyll`).

## Provenance

A reference implementation of the [ASK design family](https://github.com/apexSolarKiss/design-system-ASK):
it vendors the canonical foundations (tokens, fonts, wordmark) and browser-icon
set, **the `surface-shell` pattern**, and **six visual rules** — `surface-panel`,
`surface-action`, `surface-text-link`, `surface-document` (the document register,
with its optional overflow helper), `surface-treatments` and `surface-input` —
then adds its own payload layout and instance adaptations around them.
The shared page chrome is owned upstream, not here. The CFW map named above is
the one full-viewport application exception to that chrome, and it vendors the
design-system interactive radial pattern that draws it,
`diagram-interactive-radial`, and one further primitive, `spectral-state.css`,
on the same terms. The Recorded relationships page vendors the three runtime files of
`diagram-interactive-network` and supplies its own adapter. The conclusions and Figures pages use the pinned `diagram-static-H` stylesheet for
their essay figures. The worked example on Figures also uses the pinned
`three-functions.css` primitive. ASK owns the compositions.

The homepage tier panels and every page's compact controls inherit their
presentation from the panel and action rules. The split is not identical
across the two, and stating it precisely matters more than stating it briefly:

- **Panel.** The owner governs the panel's arrangement and paint and the type
  roles of its title and supporting copy. It deliberately sets **no** supporting
  foreground, so **ASK owns the support-copy foreground** — a value the
  consuming surface is meant to choose.
- **Action.** The owner governs the **base surface, foreground, border,
  geometry and interaction** — it disclaims none of those. **ASK owns the
  element semantics, destination, copy, and the row and placement** around the
  control. One bounded exception exists and is deliberate: the gallery
  `gal-link` carries an **on-image contextual-paint adaptation** — a scrim, a
  brighter translucent border, and a white foreground — layered over that
  canonical base so the control stays legible above a photograph.
  Separately, the gallery cards and thumbnails, the video facades, the p5
  launch cards and the gallery dialog's close, previous, next and full-size
  controls opt into the rule's
  **attention edge** by class: the owner governs only their hover and
  keyboard-focus edge, and ASK keeps their surface, geometry and behavior.

That split is the point of those modules. So an inert panel carrying its own
links and a panel that is itself a link can share one look without sharing a
structure, and an anchor that navigates and a button that acts can share one
control without either stopping being what it is.

When this site and `design-system-ASK` disagree on a foundation value, on the
shell, or on a vendored visual rule, the canonical file wins — see `NOTICE`.

Licensed under the Apache License 2.0 // see [LICENSE](LICENSE). Some material is excluded or under other terms, including parts of the design portfolio // see [NOTICE](NOTICE).
