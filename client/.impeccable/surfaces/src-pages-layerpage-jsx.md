---
version: 1
slug: "src-pages-layerpage-jsx"
primary_target: "src/pages/LayerPage.jsx"
related_targets: ["src/pages/QuizPage.jsx"]
---

## Scope

Surface: the five layer screens (`/learn/:layer`, `src/pages/LayerPage.jsx`) plus the shared shell (header line map, details panel, hover overlay) and the Quiz page. Mode: Operate. Users: beginner developers at a laptop, learning part names to instruct developers and AI agents. Must keep: every working control in Shopco and the system panels, the `data-board`/`data-part` naming contract, keyboard naming, reduced motion. Content and copy unchanged unless a label must change for clarity.

## Direction contract

THESIS: An app is a line you ride from the screen down to the server, and every part is a named stop. Refuses the dark dev-tool shell with a neon accent and the generic white docs-site with tabs.

OWN-WORLD: Enamel-white ground (#F2F4F6), deep navy ink (#14213D), white panels framed by 2px navy borders with 12px corners; each layer owns a line colour (Frontend vermilion #E3412B, API cobalt #1F5FD6, Backend green #118A4F, Database violet #7A3FB0, Hosting amber #E9A21A) used only for the line map, the hover sign, the station board's base rule and selected chips. Overpass (signage sans) for everything; Overpass Mono only for code and stop codes. Few sizes; rank by weight and case.

STORY: The visitor sees which stop of the app they are on, uses the working app, points at any piece and reads its name on a sign plus a full explanation on the station board, copies the instruction, then rides to the next layer.

FIRST VIEWPORT: Top bar: own logo mark (a stop on a line, not any transit brand's roundel), product name, a five-stop line map spanning the bar with the current stop enlarged and marked "You are here", Quiz pill at right. Below: page title and one-line intro; then a two-column split: the live app in a framed white panel (left, flexible) and the station board (right, 380px, sticky): navy name board with the term, its stop code chip, "Part of …", a layer-colour base rule, then definition, tinted "Tell your agent" box with Copy, vague/precise, and the component's stops as chips. Primary action: hovering the app; secondary: Copy.

FORM: Transit Line, candidate 4 of the grounded list (city metro wayfinding), raised by: split-flap (names change in place with a letter cascade), catalog numbering (stop codes like F-05), timetable (few sizes, rank by weight/case), design annual (one family). Signature move: the hover sign in the layer's colour with its stop code, joined to the part by a short leader; motion grammar: the stop marker travels along the line between layers (GSAP), the sign leader draws, the board name cascades in. seed:088f8f9909a8c913

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
