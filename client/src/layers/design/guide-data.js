// ─────────────────────────────────────────────────────────────────────────────
// guide-data.js: the words and rules under the Design line's landing page.
//
// WORDS  start from what people say ("it looks crowded") and give the design
//        word for it, a before/after picture (props for MiniCard or MiniHero,
//        see Mini.jsx) and a precise prompt.
// RULES  landing page and layout rules, each with a bad and a good picture.
//
// To add one, copy an entry and change it. `says` is what a beginner would
// type; the word finder searches it, so add the ways people really say it.
// ─────────────────────────────────────────────────────────────────────────────

export const TOPICS = ['Spacing', 'Hierarchy', 'Color & contrast', 'Type', 'Alignment & layout', 'Style']

export const WORDS = [
  // Spacing
  {
    id: 'whitespace', topic: 'Spacing', feel: 'It looks crowded',
    says: ['crowded', 'cramped', 'squished', 'cluttered', 'tight', 'siksikan', 'no room', 'too close'],
    word: 'Whitespace (negative space)',
    meaning: 'The empty space around and between things. More whitespace makes a design feel calm and easier to scan; it is not wasted space.',
    kind: 'card', before: { pad: 4, gap: 0 }, after: { pad: 22, gap: 14 },
    vague: 'Make it less crowded.',
    prompt: 'Add more whitespace to the product card: 24 px padding inside, and 12 px between the title, the text and the button.',
  },
  {
    id: 'spacing-scale', topic: 'Spacing', feel: 'The spacing looks random',
    says: ['random', 'uneven', 'messy spacing', 'inconsistent', 'gaps', 'off'],
    word: 'Spacing scale (consistent spacing)',
    meaning: 'A short list of allowed gaps, like 4, 8, 16, 24, 32 px. When every gap comes from the list, the page feels planned instead of random.',
    kind: 'card', before: { spacing: 'random' }, after: {},
    vague: 'Fix the spacing.',
    prompt: 'Use one spacing scale (4, 8, 16, 24, 32 px) everywhere. In the card, use 8 px between title and price, and 16 px between the text and the button.',
  },
  {
    id: 'proximity', topic: 'Spacing', feel: 'Things that belong together look far apart',
    says: ['not grouped', 'far apart', 'disconnected', 'belongs together', 'floating', 'lost'],
    word: 'Proximity (grouping)',
    meaning: 'Things that are close together look related. Put a label next to its value, and a price right under the product name.',
    kind: 'card', before: { group: 'apart' }, after: {},
    vague: 'Move the price somewhere better.',
    prompt: 'Group the price with the product name: put it 4 px under the title, not at the bottom of the card.',
  },
  // Hierarchy
  {
    id: 'hierarchy', topic: 'Hierarchy', feel: 'Everything looks equally important',
    says: ['where to look', 'all the same', 'flat', 'nothing stands out', 'confusing', 'no focus', 'boring text'],
    word: 'Visual hierarchy',
    meaning: 'Showing what matters most first, using size, weight and color. The eye should land on the title, then the details, then the button.',
    kind: 'card', before: { hierarchy: 'flat' }, after: {},
    vague: 'Make it clearer.',
    prompt: 'Improve the visual hierarchy of the card: title 20 px bold, description 14 px in gray, and the button as the only filled element.',
  },
  {
    id: 'focal-point', topic: 'Hierarchy', feel: 'The button doesn\'t stand out',
    says: ['button', 'hidden', 'pop', 'stand out', 'cannot see', 'invisible', 'weak'],
    word: 'Focal point (emphasis)',
    meaning: 'The one thing that should catch the eye first. On a card or a page it is usually the main button, so it gets the strongest color.',
    kind: 'card', before: { buttons: 'weak' }, after: {},
    vague: 'Make the button pop.',
    prompt: 'Make "Add to cart" the focal point: a filled button in the brand color with white text, the only filled thing on the card.',
  },
  {
    id: 'competing-ctas', topic: 'Hierarchy', feel: 'There are too many buttons',
    says: ['too many buttons', 'which button', 'competing', 'choices', 'overwhelming'],
    word: 'Competing calls to action',
    meaning: 'When several buttons look equally strong, people hesitate. Keep one primary action and make the others quieter.',
    kind: 'card', before: { buttons: 'many' }, after: {},
    vague: 'Too many buttons, fix it.',
    prompt: 'Keep one primary button, "Add to cart". Turn "Save" and "Share" into small icon buttons with no fill.',
  },
  // Color & contrast
  {
    id: 'contrast', topic: 'Color & contrast', feel: 'The text is hard to read',
    says: ['hard to read', 'faded', 'light text', 'washed out', 'cannot read', 'gray', 'pale'],
    word: 'Contrast (contrast ratio)',
    meaning: 'How different the text color is from the background. Normal text needs a ratio of at least 4.5 to 1 to be easy to read.',
    kind: 'card', before: { faded: true }, after: {},
    vague: 'Make the text darker.',
    prompt: 'Raise the text contrast to at least 4.5:1: change the description color from #c3c8d0 to #5a6478 on the white card.',
  },
  {
    id: 'palette', topic: 'Color & contrast', feel: 'There are too many colors',
    says: ['too many colors', 'rainbow', 'colorful', 'loud', 'circus', 'childish', 'makulay'],
    word: 'Limited palette (one accent color)',
    meaning: 'Using a few neutral colors plus one accent color for what matters. A common guide is 60% background, 30% secondary, 10% accent.',
    kind: 'card', before: { colors: 'many' }, after: {},
    vague: 'Fix the colors.',
    prompt: 'Limit the card to neutrals plus one accent (#0e5c66): white background, dark text, and the accent only on the button.',
  },
  {
    id: 'depth', topic: 'Color & contrast', feel: 'It looks flat and plain',
    says: ['flat', 'plain', 'boring', 'dull', 'lifeless', 'blends in'],
    word: 'Depth (elevation)',
    meaning: 'Making something look lifted off the page with a soft shadow or a slightly different background, so it separates from what is behind it.',
    kind: 'card', before: {}, after: { depth: 'soft' },
    vague: 'Make it look less flat.',
    prompt: 'Give the card a soft elevation: a large, faint shadow (0 12px 24px at 15% opacity) and no heavy border.',
  },
  // Type
  {
    id: 'line-length', topic: 'Type', feel: 'Reading the text is tiring',
    says: ['tiring', 'long lines', 'wall of text', 'block of text', 'hard to follow', 'dense'],
    word: 'Line length (measure) and line height (leading)',
    meaning: 'Lines of about 45 to 75 characters, with space between them (line height around 1.5), are the easiest to read.',
    kind: 'card', before: { text: 'wide', leading: 'tight' }, after: { text: 'narrow' },
    vague: 'Make the text easier to read.',
    prompt: 'Set body text to a max width of 65 characters and a line height of 1.5.',
  },
  {
    id: 'font-pairing', topic: 'Type', feel: 'The fonts look mismatched',
    says: ['fonts', 'mismatched', 'weird font', 'too many fonts', 'messy text', 'comic sans'],
    word: 'Font pairing (type system)',
    meaning: 'Using one or two fonts that work together, for example one for headings and one for body text, and nothing else.',
    kind: 'card', before: { fonts: 'mixed' }, after: {},
    vague: 'Change the fonts.',
    prompt: 'Use one font family for the whole card (Inter): bold for the title, regular for the text and the button.',
  },
  // Alignment & layout
  {
    id: 'alignment', topic: 'Alignment & layout', feel: 'Things don\'t line up',
    says: ['line up', 'crooked', 'off', 'not straight', 'messy', 'misaligned', 'tabingi'],
    word: 'Alignment (shared edge)',
    meaning: 'Lining things up on the same invisible edge. When the picture, title, text and button share a left edge, the card looks tidy.',
    kind: 'card', before: { align: 'messy' }, after: {},
    vague: 'Straighten things up.',
    prompt: 'Left-align everything in the card on one edge: image, title, price, text and button all start at the same 16 px padding.',
  },
  {
    id: 'consistency', topic: 'Alignment & layout', feel: 'The corners and borders all look different',
    says: ['inconsistent', 'different corners', 'random borders', 'not matching', 'sloppy'],
    word: 'Visual consistency (one radius, one border)',
    meaning: 'Using the same corner rounding, border and shadow for things of the same kind. Small mismatches make a design feel careless.',
    kind: 'card', before: { radius: 'mixed' }, after: {},
    vague: 'Make it look more consistent.',
    prompt: 'Use one corner radius across the card: 8 px on the image, the card and the button.',
  },
  // Style
  {
    id: 'visual-noise', topic: 'Style', feel: 'It looks busy',
    says: ['busy', 'noisy', 'too much', 'cheap', 'messy', 'distracting', 'magulo'],
    word: 'Visual noise (decluttering)',
    meaning: 'Extra badges, borders and decorations that don\'t help anyone decide. Removing them makes the important parts clearer.',
    kind: 'card', before: { busy: true }, after: {},
    vague: 'Clean it up.',
    prompt: 'Remove visual noise from the card: drop the extra badges and the thick border; keep one "New" tag at most.',
  },
  {
    id: 'vague-headline', topic: 'Style', feel: 'The headline doesn\'t say what we do',
    says: ['headline', 'what we do', 'unclear', 'generic', 'buzzwords', 'title'],
    word: 'Value proposition (clear headline)',
    meaning: 'One plain sentence that says what the product does and for whom. Buzzwords like "synergy" or "next-generation" say nothing.',
    kind: 'hero', before: { headline: 'vague' }, after: {},
    vague: 'Write a better headline.',
    prompt: 'Replace the headline with a plain value proposition under 8 words that says what it does: "Run your shop from one calm screen".',
  },
]

export const RULES = [
  {
    id: 'one-cta', title: 'One main button per screen',
    why: 'Three equal buttons make people stop and think. One clear primary action gets more clicks.',
    kind: 'hero', bad: { buttons: 'three' }, good: {},
    prompt: 'In the hero, keep one filled primary button ("Start free") and make every other button outlined or a text link.',
  },
  {
    id: 'clear-headline', title: 'Say what it does in the headline',
    why: 'Visitors decide in seconds. A headline full of buzzwords makes them leave.',
    kind: 'hero', bad: { headline: 'vague' }, good: {},
    prompt: 'Rewrite the H1 to say what the product does and for whom, in under 8 plain words.',
  },
  {
    id: 'short-headline', title: 'Keep the headline short',
    why: 'Long headlines get skimmed, not read. Put the detail in the subheadline.',
    kind: 'hero', bad: { headline: 'long' }, good: {},
    prompt: 'Shorten the headline to one line (under 8 words) and move the rest into the subheadline.',
  },
  {
    id: 'real-product', title: 'Show the real product',
    why: 'Stock photos of smiling people could be any company. A real screenshot shows what people get.',
    kind: 'hero', bad: { image: 'stock' }, good: {},
    prompt: 'Replace the stock photo in the hero with a screenshot of the real product dashboard.',
  },
  {
    id: 'above-fold', title: 'Keep the main button above the fold',
    why: 'Many people never scroll. The headline and the main button should be visible right away.',
    kind: 'hero', bad: { fold: 'below' }, good: {},
    prompt: 'Make sure the headline and the primary CTA are visible without scrolling on a 1366 × 768 screen: cut the top padding to 48 px.',
  },
  {
    id: 'proof-near-ask', title: 'Put proof next to the ask',
    why: 'A rating or customer count right by the button answers "can I trust this?" at the moment people decide.',
    kind: 'hero', bad: { proof: 'none' }, good: {},
    prompt: 'Add a small line of social proof under the hero buttons: 5 stars and "4,000 shops use Shopco".',
  },
  {
    id: 'readable-contrast', title: 'Text must pass contrast',
    why: 'Pale gray text looks elegant but many people can\'t read it, especially outdoors on a phone.',
    kind: 'card', bad: { faded: true }, good: {},
    prompt: 'Make all body text meet a 4.5:1 contrast ratio against its background.',
  },
  {
    id: 'spacing-system', title: 'Use a spacing scale',
    why: 'Gaps of 4, 22, 2 and 16 px look accidental. A few repeated values look designed.',
    kind: 'card', bad: { spacing: 'random' }, good: {},
    prompt: 'Replace one-off margins with a spacing scale (4, 8, 16, 24, 32 px) and use it everywhere.',
  },
  {
    id: 'one-accent', title: 'One accent color',
    why: 'When everything is colorful, nothing stands out. Save the accent for what you want clicked.',
    kind: 'card', bad: { colors: 'many' }, good: {},
    prompt: 'Use neutral colors for the page and one accent color only for buttons and links.',
  },
  {
    id: 'line-length-rule', title: 'Keep lines 45–75 characters long',
    why: 'Very long lines make the eye lose its place when it jumps back to the start of the next line.',
    kind: 'card', bad: { text: 'wide', leading: 'tight' }, good: { text: 'narrow' },
    prompt: 'Limit paragraph width to 65ch and set line-height to 1.5.',
  },
]

// ── Prompt builder ───────────────────────────────────────────────────────────
// Where the change goes. `name` is how to say it so the agent finds it.
export const SECTIONS = [
  { id: 'hero', label: 'Hero', name: 'the hero section (the first section, with the main headline)' },
  { id: 'navbar', label: 'Navbar', name: 'the navbar (the bar across the top)' },
  { id: 'features', label: 'Feature cards', name: 'the feature cards in the features section' },
  { id: 'pricing', label: 'Pricing table', name: 'the pricing table' },
  { id: 'testimonial', label: 'Testimonial', name: 'the testimonial section' },
  { id: 'form', label: 'Signup form', name: 'the email signup form' },
  { id: 'footer', label: 'Footer', name: 'the footer' },
  { id: 'page', label: 'Whole page', name: 'the whole page' },
]

// What to do about each problem from the word finder, written so it works
// for any section.
export const FIXES = {
  whitespace: 'add more whitespace: increase the inner padding to 24–32 px and the gaps between items to 16 px',
  'spacing-scale': 'make the spacing consistent: use only gaps from one spacing scale (4, 8, 16, 24, 32 px)',
  proximity: 'group related things: put each label, value and button close to what it belongs to, and add more space between groups than inside them',
  hierarchy: 'improve the visual hierarchy: make the heading clearly bigger and bolder, the supporting text smaller and gray, and only one thing filled',
  'focal-point': 'make the main button the focal point: the only filled element, in the accent color, with white text',
  'competing-ctas': 'keep one primary call to action and turn the other buttons into outlined buttons or text links',
  contrast: 'raise the text contrast to at least 4.5:1 against the background',
  palette: 'limit the colors to neutrals plus one accent color, used only for buttons and links',
  depth: 'add depth: a soft, large, faint shadow or a slightly different background so it separates from the page',
  'line-length': 'make the text easier to read: max 65 characters per line and a line height of 1.5',
  'font-pairing': 'use one font pairing only: one font for headings and one for body text',
  alignment: 'align everything to one shared left edge so nothing looks crooked',
  consistency: 'make it consistent: one corner radius, one border style and one shadow style for things of the same kind',
  'visual-noise': 'remove visual noise: drop extra badges, borders, icons and decorations that do not help people decide',
  'vague-headline': 'rewrite the headline as a plain value proposition under 8 words that says what it does and for whom',
}

// Moods people want but can't name. `words` is how to say it to an agent;
// `sample` styles the little preview card.
export const STYLES = [
  {
    id: 'minimal', label: 'Calm and minimal', also: 'clean, simple, quiet',
    words: 'lots of whitespace, a neutral palette with one accent color, thin 1 px borders, no shadows, and one sans-serif font',
    sample: { bg: '#ffffff', ink: '#14213d', accent: '#14213d', radius: 6, border: '1px solid #e1e5ea', shadow: 'none', font: 'inherit', weight: 600, pad: 22, btnRadius: 6 },
  },
  {
    id: 'bold', label: 'Bold and loud', also: 'strong, punchy, confident',
    words: 'very large, heavy headlines with tight letter spacing, high contrast, and big blocks of solid color',
    sample: { bg: '#111111', ink: '#ffffff', accent: '#ffd400', accentInk: '#111111', radius: 0, border: 'none', shadow: 'none', font: 'inherit', weight: 900, pad: 18, btnRadius: 0, size: 24, tracking: '-0.04em' },
  },
  {
    id: 'friendly', label: 'Warm and friendly', also: 'soft, welcoming, cozy',
    words: 'rounded corners (16 px), soft warm colors like cream and terracotta, a rounded sans-serif font, and gentle shadows',
    sample: { bg: '#fff6ec', ink: '#5a2e1a', accent: '#d9673f', radius: 18, border: 'none', shadow: '0 10px 24px -14px rgb(150 80 40 / 0.5)', font: 'inherit', weight: 700, pad: 20, btnRadius: 999 },
  },
  {
    id: 'premium', label: 'Premium and elegant', also: 'luxury, classy, high-end',
    words: 'a serif display font for headings, generous spacing, a dark muted palette with a thin gold accent, and very subtle details',
    sample: { bg: '#1c1b19', ink: '#efe7d8', accent: '#c8a96a', accentInk: '#1c1b19', radius: 2, border: '1px solid #3a3731', shadow: 'none', font: 'Georgia, "Times New Roman", serif', weight: 400, pad: 24, btnRadius: 2, tracking: '0.01em' },
  },
  {
    id: 'playful', label: 'Playful', also: 'fun, bright, young',
    words: 'bright accent colors, pill-shaped buttons, a slight tilt on cards, chunky borders, and bouncy hover animations',
    sample: { bg: '#e9f7ff', ink: '#14213d', accent: '#ff5aa5', radius: 16, border: '3px solid #14213d', shadow: '4px 4px 0 #14213d', font: 'inherit', weight: 800, pad: 18, btnRadius: 999, tilt: -2 },
  },
  {
    id: 'technical', label: 'Technical and precise', also: 'developer, data, nerdy',
    words: 'monospace labels and numbers, sharp corners, a visible grid, small uppercase labels, and dense information',
    sample: { bg: '#f7f8fa', ink: '#14213d', accent: '#1f5fd6', radius: 0, border: '1px solid #b9c1cc', shadow: 'none', font: 'ui-monospace, Consolas, monospace', weight: 600, pad: 16, btnRadius: 0, size: 15 },
  },
]
