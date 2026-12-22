---
name: Name That Part
description: Learn the name of every part of an app by riding it, stop by stop, from the screen to the server.
colors:
  ground: "#f2f4f6"
  surface: "#ffffff"
  surface-2: "#f7f8fa"
  surface-3: "#eceff3"
  fill: "#dfe3e9"
  line: "#d5dae1"
  line-strong: "#b9c1cc"
  ink: "#14213d"
  ink-2: "#3b4a66"
  mute: "#5a6478"
  board-sub: "#c9d1e0"
  line-frontend: "#e3412b"
  line-frontend-ink: "#b42a19"
  line-api: "#1f5fd6"
  line-api-ink: "#1a4fb3"
  line-backend: "#118a4f"
  line-backend-ink: "#0d6e3f"
  line-database: "#7a3fb0"
  line-database-ink: "#6a3399"
  line-hosting: "#e9a21a"
  line-hosting-ink: "#8a5b00"
  on-accent: "#ffffff"
  signal: "#e9a21a"
  ok: "#127c47"
  warn: "#a35f00"
  bad: "#c62d1f"
  shop: "#0e5c66"
  shop-hover: "#0b4a52"
typography:
  display:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline-sm:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: 1.375
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.625
  body-sm:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
  control:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.4
  chip:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.4
  label:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0.08em"
  micro:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0.06em"
  code:
    fontFamily: "Overpass Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.5
  code-micro:
    fontFamily: "Overpass Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  tag: "3px"
  code-chip: "4px"
  sign: "6px"
  md: "6px"
  lg: "8px"
  panel: "12px"
  pill: "9999px"
spacing:
  xs: "6px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.ink-2}"
  pill-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.chip}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  pill-outline-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
  chip-selected:
    backgroundColor: "{colors.line-frontend}"
    textColor: "{colors.on-accent}"
    typography: "{typography.chip}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 8px"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "24px"
  station-header-roundel:
    backgroundColor: "{colors.line-frontend}"
    textColor: "{colors.on-accent}"
    typography: "{typography.title}"
    rounded: "{rounded.pill}"
    size: "44px"
  station-board-head:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    typography: "{typography.headline}"
    padding: "20px 24px"
  stop-code:
    backgroundColor: "{colors.line-frontend}"
    textColor: "{colors.on-accent}"
    typography: "{typography.code}"
    rounded: "{rounded.code-chip}"
    padding: "2px 8px"
  shop-button:
    backgroundColor: "{colors.shop}"
    textColor: "{colors.surface}"
    typography: "{typography.chip}"
    rounded: "{rounded.md}"
    padding: "6px 12px"
  shop-button-hover:
    backgroundColor: "{colors.shop-hover}"
---

# Design System: Name That Part

## Overview

**Creative North Star: "The Transit Line"**

An app is a line you ride from the screen down to the server, and every part of it is a named stop. The system borrows the plain confidence of city metro wayfinding: an enamel-white ground, deep navy ink, white panels held in 2px navy frames, and one line colour per layer of the app. The learner always knows which stop they are on, because the header is a line map, the page opens with a station name in its line's roundel, and the whole page takes the current line's colour.

Density is that of a working tool, not a brochure. The live app sits in a framed panel on the left and does real work; the station board sits sticky on the right and explains whatever the pointer touches, and it is never empty, because every layer arrives with its first stop already named. Hierarchy comes from weight and case far more than from size: one family (Overpass) on a fixed eight-step scale, with Overpass Mono reserved for code and stop codes. Motion is wayfinding motion: the "you are here" ring travels along the line, the hover sign unrolls from its post, the board name flips in like a departure board.

The world deliberately replaces the previous dark "blueprint" dev-tool shell with its neon accent, and refuses the generic white docs site with tabs.

**Key Characteristics:**
- Enamel-white ground, navy ink, white panels in 2px navy frames with 12px corners.
- Five line colours, one per layer; only the current one appears on a page, driving every accent through `--layer`.
- Stop codes (F-05, A-12) name every part, set in Overpass Mono on a line-coloured chip.
- One sans family on eight sizes (40 / 30 / 24 / 20 / 16 / 15 / 13 / 11); rank by weight and uppercase labels.
- Flat colour throughout: no gradients, no glass, no side stripes; line rules run horizontally under a block.
- GSAP motion that moves along the line or out of a sign post, always skipped under reduced motion.

## Colors

A cool, near-neutral signage palette carried by navy ink, with five saturated line colours that each own one layer, a small set of state colours, and one colour that belongs to the demo shop alone.

### Primary
- **Current Line** (`--color-accent`, resolves to the active layer's line colour; Frontend Vermilion by default): the station roundel and the 6px rule under the page header, the hover outline and sign, the station board's 8px base rule, the stop-code chip, selected chips and radio pills, the quiz progress fill, the logo mark's line, text selection, caret and the focus ring. Set at runtime by `applyLineColors()` in `src/layers/layers.js`, which writes `--layer`, `--layer-ink` and `--on-layer` on the root.
- **Current Line Ink** (`--color-accent-soft`, the layer's `ink` value): the same hue darkened for text on white (sibling-name tags, the code in the hover sign, path-param highlights, link hover).
- **On Line** (on-accent, `--color-on-accent` from `--on-layer`): text and glyphs placed on the line colour. White on four lines; Navy Ink on Hosting Amber, whose layer sets `on: '#14213d'`, because white on amber fails contrast.

### Secondary (the five lines)
- **Frontend Vermilion** (line-frontend / line-frontend-ink): the screen layer, letter F.
- **API Cobalt** (line-api / line-api-ink): the request layer, letter A.
- **Backend Green** (line-backend / line-backend-ink): the server layer, letter B.
- **Database Violet** (line-database / line-database-ink): the data layer, letter D.
- **Hosting Amber** (line-hosting / line-hosting-ink): the deploy layer, letter H; the only line with navy on-line text.

Each line is defined once in `src/layers/layers.js` (`color`, `ink`, optional `on`) and mirrored in `@theme`. The header's line map shows all five as one continuous striped rail; nowhere else shows more than one.

### Tertiary (meaning)
- **Signal Amber** (signal): attention only.
- **Go Green** (ok): correct answers, the "Precise" tag, success toasts, GET.
- **Caution Brown** (warn): warnings.
- **Stop Red** (bad): errors, the "Vague" tag, wrong answers, DELETE.

### Shop (the demo app's own brand)
- **Shopco Teal** (shop, hover shop-hover): the primary call to action, badges, links, and the lead carousel slide inside the Shopco demo app on the Frontend layer. It exists so the demo shop has a brand of its own that is never mistaken for a line colour or a state.

### Neutral
- **Enamel White** (ground): the page.
- **Panel White** (surface): panels, the header, sign interiors.
- **Inset** (surface-2): diagram stages inside panels, the station board's footer strip, hovered cards.
- **Chip Grey** (surface-3): chips, code, hovered rows, a flat carousel slide.
- **Skeleton Fill** (fill): placeholder bars.
- **Hairline** (line) and **Field Edge** (line-strong): thin dividers and input borders.
- **Navy Ink** (ink): text, every frame, primary buttons, the station board head, a flat carousel slide.
- **Slate Ink** (ink-2): secondary text and the page intro. **Caption Slate** (mute): captions and unselected line map labels, still 4.5:1 on white.
- **Board Subtitle** (board-sub): the "Part of the …" line on the navy board.
- **Agent Card** (`--color-card`, `color-mix(in oklab, var(--layer) 9%, white)`): the washed-out current line behind every "Tell your agent" box.

### Named Rules
**The One Line Rule.** The only line colour on a page is that page's line. It goes to the station roundel and header rule, the hover sign and outline, the board's base rule, stop codes and selected chips; nowhere else. The other four colours appear only together, on the line map.

**The Navy Frame Rule.** Containers are framed, not floated: a 2px Navy Ink border is the default edge of every panel, card, pill and the header's base.

**The Meaning Colour Rule.** Green, red, brown and Signal Amber carry state (right, wrong, warning, attention) and are never used as decoration or as brand.

**The Shop Is Not A Line Rule.** Anything branded inside the demo app uses Shopco Teal, never a line colour or a meaning colour, so the learner never reads the shop's own button as part of the wayfinding.

## Typography

**Display Font:** Overpass (with ui-sans-serif, system-ui)
**Body Font:** Overpass
**Label/Mono Font:** Overpass Mono (code and stop codes only)

**Character:** A highway-signage sans used for everything, so the whole product reads as one set of signs; the mono appears only where something is literally a code. Tabular numerals are on globally (`font-feature-settings: "tnum"`), so codes, counts and prices line up. Loaded weights: Overpass 400, 500, 600, 700, 800; Overpass Mono 500.

### Hierarchy
The scale has exactly eight sizes: 40, 30, 24, 20, 16, 15, 13, 11.
- **Display** (800, 40px, line-height 1, -0.02em): the station name on each layer page beside its letter roundel, the Quiz page title, the quiz score (in Overpass Mono 500).
- **Headline** (800, 30px, 1.1, -0.02em): the term on the station board; quiz result titles.
- **Headline Small** (800, 24px, -0.01em): the quiz question; Shopco carousel slide titles.
- **Title** (800, 20px, -0.01em): panel and section titles on system screens and the quiz, the product name in the header, the roundel letter.
- **Body** (400, 16px, 1.625): definitions, the page intro, quiz choices; capped near 48rem.
- **Body Small** (400, 15px, 1.625): panel descriptions, the agent instruction, vague/precise examples, the board subtitle.
- **Control** (600, 15px): line map labels (800 when current), the header stats line, most buttons and running text in controls.
- **Chip** (600, 13px): chips, pills, toggles, captions and specs.
- **Label** (800, 13px, 0.08em, uppercase): panel section labels ("Tell your agent", "Stops on the …", "Try").
- **Micro** (800, 11px, 0.06em, uppercase): the Vague / Precise badges, the "You are here" label (0.1em), table type rows; at 600 for sibling-name tags.
- **Code** (Overpass Mono 500, 13px; 11px for code chips in signs and badges): stop codes, stop-code ranges, URLs, headers, JSON, SQL.

### Named Rules
**The Eight Sizes Rule.** Every piece of text sits on 40 / 30 / 24 / 20 / 16 / 15 / 13 / 11. A new need is met with weight or case on an existing step, never a new size.

**The Code Is Mono Rule.** Overpass Mono marks something you could type or quote exactly: a stop code, a URL, a query, a score. Never use it for prose, labels or decoration.

## Layout

The page is a centred container up to 1700px with 16px side padding (24px from 640px). The header is a sticky 84px bar: logo mark and name at left, the five-stop line map filling the middle, the Quiz pill at right.

Each layer page opens with a station header up to 48rem wide: the station name at 40px beside a 44px letter roundel in the line colour; a stats line at 15px / 600 reading "N components · N stops · F-01 to F-NN", with drawn 4px dots as separators (`components/layout/Sep.jsx`, never a typed middle dot) and the stop-code range in mono; the one-line intro at 16px Slate Ink; and a 6px line-colour rule under the whole block, 20px below the intro. Below it, a two-column grid from 1280px: the live app (flexible, `minmax(0,1fr)`) and the station board (390px, sticky at 104px from the top, max height the viewport minus 120px), with a 24px gap. Each layer arrives with a seeded first stop already selected on the board (`START_STOP` in `src/layers/layers.js`).

Below 1280px the station board becomes a fixed bar along the bottom with a 5px line-coloured top rule and a More / Less toggle; the page reserves 128px of bottom padding for it. Below 640px the line map keeps only the current stop's label under its ring (the other stops stay unlabelled and the "You are here" label hides); the product name hides below 1024px, leaving the mark.

Spacing runs on a 4px Tailwind grid; the recurring values are 6px between chips, 12px inside dense rows, 16px and 24px panel padding, 20px and 24px inside the station board, 32px page top.

## Elevation & Depth

Flat by default; depth is drawn with frames and tonal insets (ground, surface, surface-2), not with shadows, gradients or glass. Shadows appear only on things that float above the app: the hover sign, the sibling-name tags, and popovers inside the live app. All shadows are tinted with Navy Ink, never pure black.

### Shadow Vocabulary
- **Sign lift** (`box-shadow: 0 4px 10px rgb(20 33 61 / 0.22)`): the hover sign.
- **Popover** (`box-shadow: 0 12px 30px rgb(20 33 61 / 0.16)`): menus and floating layers inside the Shopco app.
- **Tag** (`box-shadow: 0 1px 3px rgb(20 33 61 / 0.15)`): small "Show all names" tags.
- **Outline halo** (`box-shadow: 0 0 0 6px color-mix(in oklab, var(--color-accent) 16%, transparent)`): the soft line-coloured ring outside the 3px hover outline.
- **Ring knockout** (`box-shadow: 0 0 0 3px #fff`): separates the "you are here" ring from the rail.

### Named Rules
**The Frame Before Shadow Rule.** If a surface sits in the page, give it a navy frame or a tonal inset. A shadow means it floats above the app and points at something.

**The Flat Field Rule.** Fills are single flat colours. Carousel slides are flat fields of Shopco Teal, Navy Ink, Chip Grey or a pale teal; the only gradient in the product is the transparent band of the skeleton sweep.

## Shapes

Gently rounded, never soft: 12px on panels and the station board, 8px on buttons, inputs, inner boxes and the agent card, 6px on the hover sign and small controls, 3 to 4px on tags and code chips, and full pills for every chip, toggle, the Quiz link and Copy. Stops are circles: a 24px navy-ringed white dot on the rail, a 34px line-coloured ring for "you are here", a 44px filled roundel carrying the layer letter beside the station name. The line itself is an 8px fully rounded rail. Borders are 2px Navy Ink for frames and selectable pills and 1px Hairline for internal dividers. Line-colour rules are always horizontal and full-width: 6px under the station header, 8px under the board head, 5px over the mobile board bar. Rows and cards never carry a coloured side stripe.

## Components

### Buttons
- **Shape:** gently rounded (8px).
- **Primary:** Navy Ink fill, Panel White text, 15px at 800, 10px by 20px; hover shifts to Slate Ink.
- **Pill outline:** 2px Navy Ink border, Navy Ink text, 13px at 600, full pill; hover fills navy with white text. Used for Quiz, Copy, the stop chips and "More / Less".
- **Toggle pill:** 2px border at 25% navy when off (full navy on hover), solid navy with white text when on. Used for "Show all names" and "Pin · P".
- **Shop buttons (inside the demo app only):** Shopco Teal fill, white text, 13px at 600, 6px corners; hover to the deeper teal; press to 97% scale.
- **Focus:** a 3px outline in the current line colour, 3px offset, everywhere.

### Chips
- **Style:** full pill, 2px border, 13px at 600.
- **State:** a stop chip or scenario radio that is selected fills with the current line colour and On Line text; unselected chips are navy-outlined or 25%-navy-outlined.

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** Panel White; inner diagram stages use Inset with a 1px Hairline border and 8px corners.
- **Shadow Strategy:** none (see Elevation).
- **Border:** 2px Navy Ink.
- **Internal Padding:** 16px, 24px from 640px; quiz cards 20px.

### Inputs / Fields
- **Style:** 2px Field Edge border, Panel White, 8px corners, 44px tall, 15px text; caret in the current line colour.
- **Focus:** border shifts to Navy Ink, plus the line-coloured focus ring.

### Navigation (the line map)
A five-stop rail spanning the header: five equal coloured stretches in one rounded 8px bar, a white 24px stop with a 5px navy ring per layer (scales to 110% on hover), labels at 15px (600 Caption Slate, 800 Navy Ink when current). The "you are here" marker is a 34px ring in the current line colour with an 11px uppercase "You are here" label above it. On layer change, GSAP slides the ring to the new stop (0.7s, power3.inOut) and keeps the trip intact through resizes and font loads.

### Station Header (signature)
The block that opens every layer page: a 44px roundel in the current line colour carrying the layer letter (20px / 800, On Line text) beside the station name at 40px / 800; the stats line (15px / 600 Navy Ink) with drawn dot separators and the mono stop-code range; the intro at 16px Slate Ink; a 6px current-line rule beneath.

### Hover Sign (signature)
Every named part, when pointed at or tabbed to, gets a 3px solid outline in the current line colour (5px corners, 3px outset) with a 6px tinted halo, and a sign on a short 3px post: a line-coloured plate with the term in On Line text at 15px / 800 and the stop code in a white chip (Overpass Mono 11px, Current Line Ink). Whole components show a bordered "component" tag instead of a code. A hovered part's sign sits above it when there is room, otherwise below; the seeded starting stop's sign always hangs below its part so it never covers app text. The sign right-aligns to the part whenever it would cross the app frame's right edge (the inspect area, not only the window). GSAP grows the post (0.12s) then unrolls the plate left to right with a clip-path (0.24s, power3.out). "Show all names" adds dashed 55% line-coloured outlines with small white 11px tags for the sibling parts.

### Station Board (signature)
The sticky right column, never empty: each layer arrives on its seeded first stop. Its head is a Navy Ink plate with the term at 30px / 800, the stop code in a line-coloured mono chip at the right, a "Part of the …" subtitle at 15px in Board Subtitle (or "A whole component · N parts"), and an 8px current-line base rule. When the term changes its letters flip down into place one after another like a departure board (GSAP rotationX -90 to 0, 0.32s, 14ms stagger). The body holds the definition (16px), a "Tell your agent" box on the Agent Card wash with a Copy pill, Vague / Precise rows tagged with 11px uppercase badges in Stop Red and Go Green on 10% tints, and the component's stops as chips. A footer strip on Inset carries the Show all names and Pin toggles.

### Progress Line
The 6px rule under a layer's header is a full-width track in Field Edge at 60%. It fills with the current line colour as names are found, with a 16px stop at the end of the fill. The count and the "Find it" button sit at the right above it.

### Find a Word
A native dialog: Panel White, 2px navy frame, 12px corners, navy backdrop at 45%. Each result carries its layer's letter in a 28px ring in that line's colour. This is the one place besides the line map and the start page where several line colours appear, because the results span the whole line.

### Find It Card
Takes the station board's place while playing: same navy head and accent base rule, one 6px bar per round, the wanted name at 30px. The part under the pointer keeps its outline but loses its sign.

## Do's and Don'ts

### Do:
- **Do** take every accent from `--color-accent` / `--color-accent-soft` / `--color-on-accent` so it follows the current line, and set new lines in `src/layers/layers.js` with a `color`, an `ink`, and an `on` when white text fails on the colour.
- **Do** frame panels with a 2px Navy Ink border and 12px corners on Panel White, with Enamel White (#f2f4f6) behind.
- **Do** give every named part a stop code (layer letter plus two-digit number, e.g. F-05) and show it in Overpass Mono.
- **Do** set every text on the eight-step scale (40 / 30 / 24 / 20 / 16 / 15 / 13 / 11) and rank with weight and uppercase labels.
- **Do** give every new layer a `START_STOP` so its station board opens on a named part.
- **Do** separate values in a stats line with the drawn `Sep` dot, not a typed middle dot.
- **Do** make motion move along the line or out of a sign, ease with power3, and skip it entirely under `prefers-reduced-motion`.
- **Do** keep the `data-board` / `data-part` naming contract on every element that should get a sign.

### Don't:
- **Don't** return to the dark dev-tool shell with a neon accent, or drift toward a generic white docs site with tabs.
- **Don't** show more than one line colour on a layer page; the five appear together only on the line map.
- **Don't** brand anything in the demo shop with a line or meaning colour; the shop uses Shopco Teal.
- **Don't** use Overpass Mono for prose or labels, or load weights beyond Overpass 400 / 500 / 600 / 700 / 800 and Overpass Mono 500.
- **Don't** fill a surface with a gradient or glass, or give a row or card a coloured side stripe.
- **Don't** add a shadow to a panel that sits in the page; shadows are for the sign, tags and popovers.
- **Don't** use any transit operator's roundel or branding for the mark; the mark is our own stop on a short line.
- **Don't** use the meaning colours (ok, bad, warn, signal) for decoration.
