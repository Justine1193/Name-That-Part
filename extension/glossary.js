// ─────────────────────────────────────────────────────────────────────────────
// glossary.js: everyday web words that are not boards in the app yet.
//
// Real websites are full of plain pieces (headings, images, tables, footers)
// that the app's Frontend layer doesn't teach. The extension still names
// them, using these short explanations. They get no stop code, because they
// are not stops in the app. If one of them becomes a board in
// server/seed-data/ui.js, delete it here and the board's name takes over.
// ─────────────────────────────────────────────────────────────────────────────
globalThis.NTP_GLOSSARY = {
  heading: {
    term: 'Heading',
    definition: 'A title that starts a section. h1 is the biggest and main one; h2 to h6 are smaller sub-titles.',
    agent: 'Change the page heading to "Your orders" and keep it the only h1 on the page.',
  },
  paragraph: {
    term: 'Paragraph (body text)',
    definition: 'A block of normal reading text.',
    agent: 'Set body paragraphs to 16 px with 1.6 line height and a max width of 65 characters.',
  },
  link: {
    term: 'Link',
    definition: 'Text you click to go to another page or another place on this page.',
    agent: 'Underline links in body text so they are not shown by color alone.',
  },
  image: {
    term: 'Image',
    definition: 'A picture on the page. It needs alt text that describes it for people who cannot see it.',
    agent: 'Give the product image alt text that describes it, like "Sand-colored desk lamp".',
  },
  icon: {
    term: 'Icon',
    definition: 'A small picture that stands for an action or idea, like a magnifying glass for search.',
    agent: 'Use 20 px icons from one icon set and give icon-only buttons an aria-label.',
  },
  avatar: {
    term: 'Avatar',
    definition: 'A small round picture of a person or account.',
    agent: 'Show a 32 px round avatar with the person\'s initials when there is no photo.',
  },
  list: {
    term: 'List',
    definition: 'A group of items shown one after another, with or without bullets or numbers.',
    agent: 'Turn these lines into a bulleted list (ul) with 8 px between items.',
  },
  list_item: {
    term: 'List item',
    definition: 'One entry in a list.',
    agent: 'Add an 8 px gap between list items.',
  },
  table: {
    term: 'Table',
    definition: 'Rows and columns of data, like a spreadsheet.',
    agent: 'Make the table header stick to the top while the rows scroll.',
  },
  table_header: {
    term: 'Column header',
    definition: 'The cell at the top of a column that says what the column holds.',
    agent: 'Let people sort by clicking the "Date" column header, and show an arrow for the sort direction.',
  },
  table_row: {
    term: 'Table row',
    definition: 'One line across a table: one item and all its values.',
    agent: 'Highlight a table row on hover and make the whole row clickable.',
  },
  table_cell: {
    term: 'Table cell',
    definition: 'One box in a table, where a row and a column meet.',
    agent: 'Right-align the numbers in the "Total" cells so they line up.',
  },
  card: {
    term: 'Card',
    definition: 'A box that groups the information about one thing, like a product, post or person.',
    agent: 'Give every product card the same height, with the price at the bottom.',
  },
  form: {
    term: 'Form',
    definition: 'A group of fields people fill in and send, like a sign-up or checkout.',
    agent: 'Put the form fields in one column and the submit button at the bottom left.',
  },
  header: {
    term: 'Header',
    definition: 'The strip across the top of the page, often with the logo and main links.',
    agent: 'Make the header stick to the top of the screen while scrolling.',
  },
  footer: {
    term: 'Footer',
    definition: 'The area at the very bottom of the page with small links, contact info and copyright.',
    agent: 'Put the footer links in 3 columns: Product, Company, Help.',
  },
  main: {
    term: 'Main content',
    definition: 'The central part of the page that holds what it is about.',
    agent: 'Limit the main content to 1200 px wide and center it.',
  },
  section: {
    term: 'Section',
    definition: 'One part of a page that holds content about one topic, usually with its own heading.',
    agent: 'Add 64 px of space between page sections.',
  },
  hero: {
    term: 'Hero',
    definition: 'The big first section at the top of a landing page, with the main message and a button.',
    agent: 'Shorten the hero headline to one line and put the main button under it.',
  },
  breadcrumb: {
    term: 'Breadcrumbs',
    definition: 'A trail of links that shows where this page sits, like Home › Shoes › Sneakers.',
    agent: 'Add breadcrumbs above the page title: Home › Category › This page.',
  },
  tag: {
    term: 'Tag (chip)',
    definition: 'A small rounded label that marks a category or status, like "New" or "Sale".',
    agent: 'Show a green "In stock" tag next to the price.',
  },
  progress: {
    term: 'Progress bar',
    definition: 'A bar that fills up to show how much of something is done.',
    agent: 'Show a progress bar while the file uploads, with the percent next to it.',
  },
  spinner: {
    term: 'Spinner',
    definition: 'A small spinning circle that means "wait, it is loading".',
    agent: 'Show a 20 px spinner in the button while the form sends.',
  },
  divider: {
    term: 'Divider',
    definition: 'A thin line that separates two parts of the page.',
    agent: 'Put a 1 px light gray divider between the sections.',
  },
  code: {
    term: 'Code block',
    definition: 'Computer code shown in a fixed-width font, usually with a copy button.',
    agent: 'Add a Copy button to the top-right corner of every code block.',
  },
  video: {
    term: 'Video player',
    definition: 'A box that plays a video, with play, pause and volume controls.',
    agent: 'Show captions in the video player by default and never autoplay with sound.',
  },
  iframe: {
    term: 'Embedded frame (iframe)',
    definition: 'A window that shows another website inside this page, like a map or a video. Its parts belong to that other site.',
    agent: 'Give the embedded map a title attribute so screen readers announce it.',
  },
  alert: {
    term: 'Alert banner',
    definition: 'A message box inside the page that warns or informs, like "Your card expires soon".',
    agent: 'Show a yellow alert banner above the form when the card is about to expire.',
  },
  label: {
    term: 'Label',
    definition: 'Short text that names a field or a value.',
    agent: 'Put each label above its field, not beside it.',
  },
  text: {
    term: 'Text',
    definition: 'A piece of words on the page, like a note, a value or a caption.',
    agent: 'Make this caption 13 px and gray so it reads as secondary.',
  },
  container: {
    term: 'Container',
    definition: 'A plain box (a div) that holds and arranges other pieces. It has no special job, so it has no special name.',
    agent: 'Put these items in a row with 16 px gaps (a flex container).',
  },
  page: {
    term: 'Page (body)',
    definition: 'The whole page: everything you see sits inside it.',
    agent: 'Set the page background to a light gray, #f2f4f6.',
  },
}
