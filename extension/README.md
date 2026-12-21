# Name That Part: browser extension

Point at any part of **any website** and a sign tells you its name, like in the
app's Frontend layer. It works in Chrome and Edge.

![The icon: a red line with a white stop](icons/icon-128.png)

## Install it (2 minutes, free)

1. Open the extensions page: type `chrome://extensions` in the address bar
   (in Edge: `edge://extensions`).
2. Turn on **Developer mode** (a switch in the top-right corner; in Edge it is
   on the left).
3. Click **Load unpacked** and pick this `extension` folder.
4. Click the puzzle-piece icon in the toolbar and pin **Name That Part**, so
   its button is always visible.

After you change any file in this folder, click the ↻ (reload) button on the
extension's card in `chrome://extensions`, then reload the website.

## Use it

| Do this | What happens |
|---|---|
| Click the toolbar button (or **Alt+Shift+N**) | Turns it on for this tab. The button shows a red **ON**. |
| Point at anything | A sign names it. The card in the corner says what it is. **Why this name** explains the guess. |
| **Tab** | Names whatever the keyboard reaches. |
| **P** | Pins the card: it stops following the pointer and shows **Tell your agent**: one block with the part's name, a unique CSS selector, its React/Vue component (and file, when the site shares it), its HTML tag and the suggested change. One Copy gives your AI agent everything. P again unpins. |
| **Esc**, the × or the button again | Turns it off. Opening another page turns it off too. |

If **Alt+Shift+N** does nothing, set a shortcut yourself at
`chrome://extensions/shortcuts`.

How to read the sign:

- **“Home”** in quotes is that piece's own label on this site (its visible
  words, its accessible label, or the heading of a card or dialog). Typed
  text is never shown.
- **The colour and the code** say which line of the app teaches it.
  **Red, F-16**: a piece of an app screen (Frontend line). **Pink, V-10**:
  a section of a landing page (Design line), like *Hero section*,
  *Primary CTA*, *Pricing table*, *Testimonial* or *Site footer*. **Navy,
  no code**: an everyday web word the app doesn't teach yet.
- **component** means the whole thing (the whole navbar), not one part of it.
- **The small code line** under the name, like `a.btn-primary  <Hero> › <Button>`, is
  where the part lives in the code: a short CSS name, and on React or Vue sites
  the components around it.
- **guess** (and a dashed outline) means the name comes from class names or
  shape, not from the HTML itself. It is usually right, but check it.

## Where it can't run

- Chrome's own pages (`chrome://…`, the new-tab page) and the Chrome Web
  Store. The button shows **×** there.
- Local files (`file://…`), unless you turn on **Allow access to file URLs**
  on the extension's card.
- Inside embedded frames (an embedded map or video). The frame is named as a
  whole.

## How it works

The files run in this order when you click the button:

| File | Job |
|---|---|
| `manifest.json` | The extension's ID card: name, icon, permissions, shortcut. |
| `background.js` | The toolbar button. Puts the scripts below into the tab and flips them on and off. |
| `terms.js` | Every Frontend and Design board and part, copied from `server/seed-data/ui.js` and `design.js` with the app's stop codes. **Generated**: don't edit it. |
| `glossary.js` | Everyday web words that aren't boards in the app yet (Heading, Card, Table…). Written by hand. |
| `fonts.js` | The Overpass font, packed into the file so it works on every site. **Generated**. |
| `guess.js` | Looks at what you're pointing at and decides its name (see below). |
| `codename.js` | Works out where the part lives in the code: a CSS selector that matches only that element, a short code name and its HTML tag. |
| `bridge.js` | Runs inside the page itself (Chrome's "main world") to read React or Vue component names, which the extension's own script can't see. It only reads. |
| `content.js` | Draws the outline, the sign and the board. |

**Why it has to guess.** In the app, every piece carries a label
(`data-part="thumb"`), so the name is always right. Other websites don't have
those labels, so `guess.js` reads the clues the browser already has, in this
order:

1. **Our own labels.** A page built with Name That Part labels is named for
   sure.
2. **Controls** around the pointer: `<button>`, `<input>`, `<select>`, links,
   and accessibility roles like `role="tab"` or `aria-current="page"`. Where
   the control sits matters: a link in the top bar is a nav link, a button in a
   dialog that says "Close" is the close button.
3. **Content**: headings, paragraphs, images, tables, code.
4. **The bigger place** it sits in: a dialog, the top bar, a sidebar, a card,
   the footer.
5. **Landing page sections.** If the place looks like a hero (a big heading
   and a button), a pricing table (prices per month), an FAQ, a testimonial,
   a row of logos, a feature grid, a signup band or the footer, the generic
   name is swapped for the Design line's name for that part.

Websites that follow accessibility rules get the best names, because the
browser can see what each piece is for.

**Privacy.** The extension asks only for `activeTab` and `scripting`. It
touches a page only after you click its button on that tab. It doesn't read
pages in the background, doesn't send anything anywhere, and needs no
internet connection.

## Change the words

- Change a Frontend or Design term in `server/seed-data/ui.js` or `design.js`, then run
  `npm run ext:build` from the project folder. That rewrites `terms.js`, so the
  extension and the app always use the same words and stop codes.
- Change an everyday word in `glossary.js` directly.
- Then reload the extension in `chrome://extensions`.

## Share it with other people (optional)

Loading it unpacked is free and only for your own browser. To put it on the
Chrome Web Store: zip this folder (without `scripts/`), sign up at the
[Chrome Web Store developer dashboard](https://chrome.google.com/webstore/devconsole)
(a one-time $5 fee), upload the zip and wait for Google's review. You'll need
a short privacy statement. The **Privacy** paragraph above covers it.
