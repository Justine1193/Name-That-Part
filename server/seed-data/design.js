// ─────────────────────────────────────────────────────────────────────────────
// Design boards: the sections of a landing page and the layout words around
// them. They live on the Design line, as one working landing page (Shopco's
// own website) in client/src/layers/design/LandingPage.jsx.
//
// Same rules as ui.js: a part's `key` must match a data-part="..." inside the
// element that has data-board="<slug>". Design boards are type 'ui' because
// their live example is a React component, not a diagram.
// ─────────────────────────────────────────────────────────────────────────────

export default [
  {
    slug: 'page-layout',
    title: 'Page layout',
    type: 'ui',
    featured: true,
    description: 'The invisible structure of a page: how wide the content can get, how sections are spaced, and the columns things line up on.',
    parts: [
      { key: 'container', term: 'Container (max width)', definition: 'An invisible box that stops content from getting too wide on big screens and keeps it centered.', agent: 'Put every section\'s content in a centered container with a max width of 1120 px and 24 px padding on the sides.', vague: 'The page is too stretched.', precise: 'Wrap the content in a centered container, max-width 1120 px, 24 px side padding.' },
      { key: 'section', term: 'Section', definition: 'One full-width band of the page with one job, like the hero, the features or the pricing.', agent: 'Split the page into sections that each do one job, and give each a short heading.', vague: 'Organize the page better.', precise: 'Make features, testimonials and pricing three separate sections, each with its own heading.' },
      { key: 'section_padding', term: 'Section padding (vertical rhythm)', definition: 'The empty space above and below each section. Keeping it the same everywhere makes the page feel calm and planned.', agent: 'Give every section the same 96 px of padding on top and bottom (64 px on phones).', vague: 'Add more space.', precise: 'Set section padding to 96 px top and bottom on desktop and 64 px on phones, the same for every section.', measure: '96 px' },
      { key: 'grid', term: 'Grid (columns)', definition: 'Invisible columns that things line up on. Most sites use 12 columns, so content can be split into halves, thirds or quarters.', agent: 'Lay the feature cards out on a 3-column grid on desktop, 1 column on phones.', vague: 'Line things up.', precise: 'Use a 12-column grid; feature cards span 4 columns each (3 per row), and stack to 1 column below 640 px.' },
      { key: 'gutter', term: 'Gutter', definition: 'The gap between columns or cards in a grid.', agent: 'Set the gap between the feature cards to 24 px.', vague: 'The cards are too close.', precise: 'Set the grid gap (gutter) between cards to 24 px.', measure: '24 px' },
      { key: 'fold', term: 'Above the fold', definition: 'Everything visible before you scroll. The main message and the main button should be here.', agent: 'Make sure the headline and the main button are both visible without scrolling on a 1366 × 768 laptop screen.', vague: 'Make the important stuff visible.', precise: 'Keep the headline and primary CTA above the fold at 1366 × 768; shrink the hero image if needed.' },
    ],
  },
  {
    slug: 'hero',
    title: 'Hero section',
    type: 'ui',
    featured: true,
    description: 'The first section of a landing page. In a few seconds it must say what the product is, who it is for, and what to do next.',
    parts: [
      { key: 'eyebrow', term: 'Eyebrow', definition: 'A small line of text above the headline, often in capitals or a colored pill, that gives context or news.', agent: 'Add a small eyebrow above the headline: "New: bulk orders", in a pill, 13 px.', vague: 'Add a little label on top.', precise: 'Add a 13 px eyebrow pill "New: bulk orders" 16 px above the headline.' },
      { key: 'headline', term: 'Headline (H1)', definition: 'The biggest text on the page. It says the main promise in one short line.', agent: 'Rewrite the headline to say the main benefit in under 8 words, and make it the only H1 on the page.', vague: 'Make the title better.', precise: 'Change the H1 to "Run your shop from one calm screen" (under 8 words), 56 px, bold.' },
      { key: 'subheadline', term: 'Subheadline', definition: 'One or two sentences under the headline that explain how the promise works and who it is for.', agent: 'Write a subheadline of at most 2 sentences under the headline that says who it is for and how it helps.', vague: 'Explain more.', precise: 'Add a 20 px subheadline, max 2 lines and 560 px wide: who it is for + how it helps.' },
      { key: 'primary_cta', term: 'Primary CTA', definition: 'The one main button. It is the most eye-catching thing in the section and says exactly what happens.', agent: 'Make "Start free" the only filled button in the hero, in the brand color, with a verb that says what happens.', vague: 'Make the button pop.', precise: 'Primary CTA: filled brand-color button "Start free", 48 px tall, left of the secondary button.' },
      { key: 'secondary_cta', term: 'Secondary CTA', definition: 'A quieter second choice next to the main button, like "Watch demo". It must never compete with the primary.', agent: 'Make "Watch the demo" a secondary button: outlined, not filled, next to the primary CTA.', vague: 'Add another button.', precise: 'Add an outlined secondary CTA "Watch the demo" 12 px to the right of "Start free".' },
      { key: 'microcopy', term: 'Microcopy (reassurance)', definition: 'Tiny text near a button that removes a worry, like "No credit card needed".', agent: 'Under the buttons, add 13 px gray microcopy: "Free for 14 days · No credit card needed".', vague: 'Make people trust it.', precise: 'Add 13 px muted microcopy 12 px under the CTAs: "Free for 14 days · No credit card needed".' },
      { key: 'hero_image', term: 'Hero image (product shot)', definition: 'The big picture in the hero, ideally showing the real product in use.', agent: 'Replace the stock photo with a screenshot of the real dashboard, on the right half of the hero.', vague: 'Use a better picture.', precise: 'Hero image: real product screenshot, right column, 16 px radius, soft shadow, no stock photos.' },
    ],
  },
  {
    slug: 'social-proof',
    title: 'Social proof',
    type: 'ui',
    description: 'Signs that other people already use and like the product: logos, ratings and numbers. It builds trust right after the hero.',
    parts: [
      { key: 'logo_cloud', term: 'Logo cloud (logo bar)', definition: 'A row of logos from well-known customers, shown in gray so they don\'t shout.', agent: 'Add a "Trusted by" row of 5 customer logos under the hero, all gray, the same height (28 px).', vague: 'Show who uses it.', precise: 'Add a logo cloud below the hero: 5 grayscale logos, 28 px tall, evenly spaced, label "Trusted by 4,000 shops".' },
      { key: 'rating', term: 'Rating', definition: 'A star score from a review site, with how many reviews it is based on.', agent: 'Show "4.8 out of 5 from 1,200 reviews" with 5 stars next to the logo row.', vague: 'Add stars.', precise: 'Add a rating: 5 stars + "4.8/5 from 1,200 reviews", linked to the review site.' },
      { key: 'stat', term: 'Stat (proof number)', definition: 'A big, specific number that proves a result, like "3 hours saved a week".', agent: 'Add 3 stats in a row: a big number on top and a short label under it.', vague: 'Add some numbers.', precise: 'Add 3 stats: 32 px bold number + 14 px label, e.g. "3 h saved per week".' },
    ],
  },
  {
    slug: 'feature-grid',
    title: 'Feature grid',
    type: 'ui',
    description: 'A section that shows what the product does, usually as cards in a grid, each with an icon, a short title and one sentence.',
    parts: [
      { key: 'section_title', term: 'Section title + intro', definition: 'The heading that opens a section and a short line that says what the section is about.', agent: 'Open the features section with a centered H2 "Everything in one place" and a one-line intro under it.', vague: 'Add a title.', precise: 'Add a centered 36 px H2 and an 18 px intro line, max 560 px wide, 48 px above the cards.' },
      { key: 'feature_card', term: 'Feature card', definition: 'One box in the grid that presents one feature.', agent: 'Make all feature cards the same height, with 24 px padding, a 1 px border and 12 px radius.', vague: 'Make the boxes nicer.', precise: 'Feature cards: equal height, 24 px padding, 1 px border, 12 px radius, no shadow.' },
      { key: 'feature_icon', term: 'Feature icon', definition: 'A small picture at the top of each card that hints at the feature. All icons should come from one set.', agent: 'Use one 24 px icon from the same icon set at the top of every card, in the brand color.', vague: 'Add icons.', precise: 'Add a 24 px line icon (same set for all) in a 40 px tinted square at the top of each card.' },
      { key: 'benefit', term: 'Benefit copy', definition: 'The text that says what the user gets, not just what the feature is. "Know what to restock" beats "Inventory module".', agent: 'Rewrite each card title as a benefit (what the user gets), and keep the sentence under 20 words.', vague: 'Write better text.', precise: 'Change card titles from feature names to benefits, e.g. "Inventory" → "Know what to restock".' },
    ],
  },
  {
    slug: 'testimonial',
    title: 'Testimonial',
    type: 'ui',
    description: 'A quote from a real customer saying how the product helped, with their name and face so it feels real.',
    parts: [
      { key: 'quote', term: 'Pull quote', definition: 'The customer\'s words, shown large. The best ones mention a specific result.', agent: 'Show the testimonial as a large 24 px quote that mentions a specific result, max 2–3 lines.', vague: 'Add a review.', precise: 'Testimonial quote: 24 px, max 3 lines, with a concrete result ("cut packing time in half").' },
      { key: 'author_photo', term: 'Author photo', definition: 'A small photo of the person who said it. Faces make a quote more believable.', agent: 'Add a 48 px round photo of the customer next to their name.', vague: 'Add a picture.', precise: 'Add a 48 px circular author photo left of the name and role.' },
      { key: 'attribution', term: 'Attribution (name + role)', definition: 'Who said it: their name, job and company.', agent: 'Under the quote, show the name in bold and "Owner, Mori Ceramics" in gray.', vague: 'Say who said it.', precise: 'Attribution: bold 15 px name + 14 px muted "role, company" on the next line.' },
    ],
  },
  {
    slug: 'pricing',
    title: 'Pricing table',
    type: 'ui',
    featured: true,
    description: 'Plans side by side so people can compare what they get and pick one.',
    parts: [
      { key: 'billing_toggle', term: 'Billing toggle', definition: 'A switch between monthly and yearly prices, often with a "save 20%" note.', agent: 'Add a Monthly / Yearly toggle above the plans; yearly shows the lower monthly price and a "Save 20%" tag.', vague: 'Let people pay yearly.', precise: 'Add a segmented Monthly/Yearly toggle above the plans with a "Save 20%" badge on Yearly.' },
      { key: 'plan_card', term: 'Plan card', definition: 'One column of the table: one plan, its price, what it includes and a button.', agent: 'Show 3 plan cards side by side with the same structure: name, price, short description, feature list, button.', vague: 'Show the plans.', precise: '3 plan cards, equal width, same order of content: name → price → one line → features → button.' },
      { key: 'featured_plan', term: 'Highlighted plan (recommended)', definition: 'The plan you want most people to pick, made to stand out with a border, a color or a "Most popular" badge.', agent: 'Highlight the middle plan: 2 px brand-color border and a "Most popular" badge on top.', vague: 'Make one plan stand out.', precise: 'Middle plan: 2 px brand border, "Most popular" badge, filled button (others outlined).' },
      { key: 'price', term: 'Price', definition: 'The amount, shown big, with the period ("/month") small next to it.', agent: 'Show the price at 40 px bold with "/month" at 15 px in gray next to it.', vague: 'Make the price clearer.', precise: 'Price: 40 px bold number, 15 px muted "/month" on the same baseline.' },
      { key: 'feature_list', term: 'Feature list (checklist)', definition: 'The list of what a plan includes, each line with a check mark.', agent: 'List what each plan includes with check marks, most important first, max 6 lines.', vague: 'List the features.', precise: 'Feature list: 16 px check icon + 15 px text per line, max 6 lines, most important first.' },
      { key: 'plan_cta', term: 'Plan button', definition: 'The button at the bottom of each plan that starts it.', agent: 'Give every plan a full-width button at the bottom: filled for the highlighted plan, outlined for the others.', vague: 'Add buttons to the plans.', precise: 'Full-width plan buttons pinned to the card bottom; filled on the featured plan, outlined elsewhere.' },
    ],
  },
  {
    slug: 'faq',
    title: 'FAQ section',
    type: 'ui',
    description: 'Answers to the questions that stop people from signing up, usually as an accordion near the end of the page.',
    parts: [
      { key: 'question', term: 'Question', definition: 'One question people really ask, written the way they would ask it.', agent: 'Write the FAQ questions in the customer\'s words, like "Can I cancel anytime?", and put the biggest worry first.', vague: 'Add questions.', precise: 'FAQ: 5 real customer questions, phrased in their words, biggest objection (price, cancelling) first.' },
      { key: 'answer', term: 'Answer', definition: 'A short, direct answer: yes or no first, then one or two sentences.', agent: 'Start every answer with a direct "Yes." or "No.", then explain in at most 2 sentences.', vague: 'Answer better.', precise: 'Answers: direct yes/no first, max 2 sentences, link to docs for more.' },
    ],
  },
  {
    slug: 'final-cta',
    title: 'Final CTA section',
    type: 'ui',
    description: 'The last push before the footer: one more clear invitation to sign up, for people who scrolled the whole page.',
    parts: [
      { key: 'closing_headline', term: 'Closing headline', definition: 'A short line that sums up the promise one last time.', agent: 'Add a closing section with a short headline that repeats the main promise in new words.', vague: 'End the page better.', precise: 'Add a full-width closing band: 36 px headline restating the promise, centered.' },
      { key: 'email_capture', term: 'Email capture (signup form)', definition: 'A one-field form where people type their email to sign up or join a list.', agent: 'Add an email field and a "Start free" button on one line; check the email and show an error under the field if it is wrong.', vague: 'Let people sign up here.', precise: 'Inline email capture: 44 px email input + "Start free" button on one row, inline validation message under it.' },
      { key: 'contrast_band', term: 'Contrast band', definition: 'A section with a dark or colored background that breaks the rhythm of the page and pulls the eye.', agent: 'Give the final CTA section a dark navy background with white text so it stands out from the rest of the page.', vague: 'Make the end stand out.', precise: 'Final CTA: dark (#14213d) full-width background, white text, 96 px padding.' },
    ],
  },
  {
    slug: 'site-footer',
    title: 'Site footer',
    type: 'ui',
    description: 'The bottom of every page: the map of the site, the small print and ways to stay in touch.',
    parts: [
      { key: 'link_columns', term: 'Link columns (sitemap)', definition: 'Groups of links under small headings, like Product, Company and Help.', agent: 'Put the footer links in 3 columns with small headings: Product, Company, Help.', vague: 'Organize the footer.', precise: 'Footer: 3 link columns (Product, Company, Help), 13 px uppercase headings, 14 px links.' },
      { key: 'social_links', term: 'Social links', definition: 'Small icons that link to the company\'s social media pages.', agent: 'Add 20 px social icons with aria-labels in the footer, right-aligned.', vague: 'Add social media.', precise: 'Add 20 px social icons (X, Instagram, YouTube) with aria-labels, 16 px apart.' },
      { key: 'legal', term: 'Legal line (small print)', definition: 'The copyright and links to Terms and Privacy, in small gray text at the very bottom.', agent: 'Add a bottom line: "© 2026 Shopco" left, Terms and Privacy links right, 13 px gray.', vague: 'Add the copyright stuff.', precise: 'Bottom bar: 13 px muted "© 2026 Shopco" left, Terms · Privacy right, 1 px top border.' },
    ],
  },
]
