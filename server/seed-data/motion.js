// ─────────────────────────────────────────────────────────────────────────────
// Motion boards: the names of animations and effects on app screens. They
// belong to the Design line (its "Motion" view), numbered after design.js.
// Their live demos are in client/src/layers/motion/MotionScreen.jsx: each
// part's key matches a data-part="..." inside data-board="<slug>".
// Libraries give effects brand names (React Bits calls a click burst "Click
// Spark"); each definition gives the general name first and the others after.
// ─────────────────────────────────────────────────────────────────────────────

export default [
  {
    slug: 'motion-basics',
    title: 'Motion basics',
    type: 'ui',
    featured: true,
    description: 'The few words that describe any animation: how long, how it speeds up and slows down, when it starts, and how it repeats.',
    parts: [
      { key: 'duration', term: 'Duration', definition: 'How long an animation takes, in milliseconds. Small things feel right at 150–300 ms; big moves at 300–600 ms.', agent: 'Make the menu open in 200 ms and close in 150 ms.', vague: 'Make it faster.', precise: 'Set the dropdown open transition to 200 ms and close to 150 ms.', measure: '1200 ms' },
      { key: 'easing', term: 'Easing (timing curve)', definition: 'How speed changes during the move. Linear is robotic; ease-out starts fast and slows down, which feels natural for things arriving.', agent: 'Use an ease-out curve for things that appear and ease-in for things that leave.', vague: 'Make it smoother.', precise: 'Entering: cubic-bezier(0.22, 1, 0.36, 1). Exiting: ease-in, 150 ms.' },
      { key: 'delay', term: 'Delay', definition: 'Waiting before an animation starts.', agent: 'Wait 300 ms after hover before showing the tooltip.', vague: 'Show it a bit later.', precise: 'Tooltip: 300 ms delay on hover, 0 ms on keyboard focus.', measure: '+600 ms' },
      { key: 'keyframes', term: 'Keyframes', definition: 'The fixed points an animation passes through (start, middle, end), with the browser filling in the frames between.', agent: 'Animate the badge with keyframes: scale 1 → 1.2 → 1 over 400 ms.', vague: 'Make it bounce once.', precise: '@keyframes pop { 0% scale(1); 50% scale(1.2); 100% scale(1) } 400 ms.' },
      { key: 'stagger', term: 'Stagger', definition: 'Starting the same animation on a list of items one after another, with a small gap between each.', agent: 'Fade the list items in one after another, 40 ms apart.', vague: 'Animate the list nicely.', precise: 'List items fade + rise 8 px, 200 ms each, stagger 40 ms.' },
      { key: 'spring', term: 'Spring (bounce)', definition: 'Motion that behaves like a spring: it overshoots a little and settles. Set by stiffness and damping instead of a duration.', agent: 'Open the panel with a gentle spring that barely overshoots.', vague: 'Make it bouncy.', precise: 'Spring: stiffness 300, damping 30 (about 5% overshoot).' },
      { key: 'loop', term: 'Loop (infinite)', definition: 'An animation that repeats forever, like a spinner. Use only for things that are still going on.', agent: 'Loop the loading spinner until the data arrives, then stop it.', vague: 'Keep it spinning.', precise: 'Spinner: rotate 360° in 800 ms, linear, infinite; remove when loaded.' },
    ],
  },
  {
    slug: 'click-effects',
    title: 'Click & tap effects',
    type: 'ui',
    description: 'Feedback that shows a press was felt. Try clicking each one.',
    parts: [
      { key: 'ripple', term: 'Ripple effect', definition: 'A circle that spreads out from the exact spot you clicked. Made popular by Material Design.', agent: 'Add a ripple to buttons: a circle that grows from the click point, 450 ms, ease-out, white at 30%.', vague: 'Make clicks look nicer.', precise: 'Button ripple from pointer position, scale 0 → 2.5, 450 ms ease-out, rgba(255,255,255,0.3).' },
      { key: 'click_spark', term: 'Click burst (spark)', definition: 'Small lines or particles that shoot out from where you click. Also sold as "Click Spark" or "confetti".', agent: 'On click, burst 8 short lines outward from the pointer, 400 ms, then fade.', vague: 'Add sparkles when clicking.', precise: '8 radial strokes, length 10 px, travel 24 px, 400 ms ease-out, fade to 0.' },
      { key: 'press_scale', term: 'Press feedback (scale down)', definition: 'The button shrinks slightly while pressed, like a real key going down.', agent: 'Scale buttons to 96% while pressed, 100 ms.', vague: 'Make the button feel clickable.', precise: ':active { transform: scale(0.96) } transition 100 ms.' },
      { key: 'success_check', term: 'Success state (check morph)', definition: 'After an action works, the button turns into a check mark for a moment, so you know it saved.', agent: 'After saving, swap the button label for a drawn check mark for 1.5 s, then back.', vague: 'Show that it saved.', precise: 'On success: label → check icon drawn with stroke animation 300 ms; revert after 1500 ms.' },
    ],
  },
  {
    slug: 'hover-effects',
    title: 'Hover effects',
    type: 'ui',
    description: 'What happens when the pointer rests on something. Move your pointer over each one.',
    parts: [
      { key: 'hover_lift', term: 'Hover lift', definition: 'A card rises a few pixels and its shadow grows, as if lifted toward you.', agent: 'On hover, lift product cards 4 px and deepen the shadow, 200 ms.', vague: 'Make the cards pop on hover.', precise: 'Card :hover → translateY(-4px), shadow 0 12px 24px rgba(0,0,0,.12), 200 ms ease-out.' },
      { key: 'magnet', term: 'Magnetic button', definition: 'The button leans toward the pointer when it comes close, as if pulled by a magnet. Also called "Magnet".', agent: 'Make the main CTA magnetic: it moves up to 8 px toward the pointer within 80 px.', vague: 'Make the button follow the mouse.', precise: 'Magnetic CTA: offset = pointer distance × 0.25, max 8 px, spring back on leave.' },
      { key: 'tilt', term: '3D tilt', definition: 'The card tilts in 3D to face the pointer as it moves across. Also called "Tilted Card" or parallax tilt.', agent: 'Tilt the pricing cards up to 8° toward the pointer, with perspective 800 px.', vague: 'Make it 3D.', precise: 'rotateX/rotateY up to ±8° from pointer position, perspective 800 px, reset on leave.' },
      { key: 'glare', term: 'Shine sweep (glare)', definition: 'A band of light slides across the surface on hover, like light on glass. Also called "Glare Hover".', agent: 'On hover, sweep a soft white band across the card from left to right in 600 ms.', vague: 'Add a shiny effect.', precise: 'Hover: 30%-wide white band at 25% opacity, translateX -100% → 200%, 600 ms.' },
      { key: 'underline', term: 'Animated underline', definition: 'A link\'s underline grows from left to right when hovered.', agent: 'Animate nav link underlines growing from the left on hover, 200 ms.', vague: 'Make the links fancier.', precise: '2 px underline, scaleX 0 → 1 from left, 200 ms ease-out on hover.' },
      { key: 'spotlight', term: 'Cursor spotlight', definition: 'A soft light follows the pointer across a card. Also called "Spotlight Card".', agent: 'Add a soft spotlight that follows the pointer inside the feature cards.', vague: 'Add a glow where the mouse is.', precise: 'Radial highlight 220 px wide at pointer position, 12% white, only on hover.' },
    ],
  },
  {
    slug: 'text-animations',
    title: 'Text animations',
    type: 'ui',
    description: 'Ways words can appear, change and move. Point at each one to learn its name.',
    parts: [
      { key: 'typewriter', term: 'Typewriter (typing text)', definition: 'Letters appear one at a time with a blinking cursor, as if being typed. Also called "Text Type".', agent: 'Type the hero headline letter by letter, 40 ms per letter, with a blinking cursor.', vague: 'Make the title look like it is being typed.', precise: 'Typewriter: 40 ms per character, caret blinks every 500 ms, runs once.' },
      { key: 'count_up', term: 'Count up (number ticker)', definition: 'A number rolls up from 0 to its value. Also called "Counter" or "Count Up".', agent: 'Count the stats up from 0 when they scroll into view, over 1.2 s, ease-out.', vague: 'Animate the numbers.', precise: 'Count 0 → value in 1200 ms ease-out when 50% visible; format with commas.' },
      { key: 'shiny_text', term: 'Shimmer text (shiny text)', definition: 'A highlight slides across the letters, making the text look shiny. Also called "Shiny Text".', agent: 'Add a slow shimmer across the "New" label, every 3 seconds.', vague: 'Make the text shine.', precise: 'Text shimmer: highlight band moves across in 1.5 s, repeats every 3 s.' },
      { key: 'split_text', term: 'Split text reveal', definition: 'The text is split into letters or words that animate in one after another. Also called "Split Text".', agent: 'Reveal the headline word by word: each rises 12 px and fades in, 60 ms apart.', vague: 'Animate the headline.', precise: 'Split headline by word; each: y 12 → 0, opacity 0 → 1, 400 ms, stagger 60 ms.' },
      { key: 'scramble', term: 'Text scramble (decrypt)', definition: 'Random characters flicker and then settle into the real text. Also called "Decrypted Text" or "Scrambled Text".', agent: 'On hover, scramble the link text and resolve it left to right in 500 ms.', vague: 'Make a hacker effect.', precise: 'Scramble: random A–Z/0–9 per letter, resolve left → right over 500 ms on hover.' },
      { key: 'rotating_words', term: 'Rotating words (text loop)', definition: 'One word in a sentence keeps changing to another. Also called "Rotating Text" or "Text Loop".', agent: 'Rotate the last word of the headline between "build", "ship" and "grow" every 2 s.', vague: 'Change the word sometimes.', precise: 'Rotating word: slide up and fade, 400 ms, every 2000 ms, 3 words.' },
      { key: 'blur_in', term: 'Blur in', definition: 'Text starts blurry and comes into focus as it appears. Also called "Blur Text".', agent: 'Let the subheadline come in from an 8 px blur to sharp, 500 ms.', vague: 'Make it fade in nicely.', precise: 'filter blur(8px) → blur(0) + opacity 0 → 1, 500 ms ease-out.' },
      { key: 'marker_highlight', term: 'Marker highlight', definition: 'A colored highlight draws itself behind a word, like a highlighter pen.', agent: 'Draw a yellow highlight behind "free" in the headline, left to right, 600 ms.', vague: 'Highlight the word.', precise: 'Highlight background-size 0% → 100% from left, 600 ms ease-out, 40% height.' },
      { key: 'wave_text', term: 'Wave text', definition: 'Letters bob up and down one after another, like a wave passing through.', agent: 'Make the "Loading" letters bob in a wave, 80 ms apart, while loading.', vague: 'Make the letters move.', precise: 'Each letter y 0 → -6 → 0, 900 ms loop, stagger 80 ms.' },
      { key: 'glitch_text', term: 'Glitch text', definition: 'Text jitters with red and blue copies slipping out of place, like a broken screen. Also called "Glitch Text".', agent: 'Give the 404 title a glitch effect every 3 s, short and subtle.', vague: 'Make it look broken.', precise: 'Two offset copies (red/cyan) shift ±2 px for 200 ms every 3000 ms.' },
      { key: 'tracking_in', term: 'Tracking in (letter-spacing)', definition: 'Letters start spread far apart and slide together into place.', agent: 'Bring the logo word in with letter-spacing from 0.5em to 0, 700 ms.', vague: 'Animate the logo text.', precise: 'letter-spacing 0.5em → 0 + opacity 0 → 1, 700 ms ease-out.' },
    ],
  },
  {
    slug: 'scroll-effects',
    title: 'Scroll effects',
    type: 'ui',
    description: 'Motion driven by scrolling. Scroll inside each small window.',
    parts: [
      { key: 'scroll_reveal', term: 'Scroll reveal (animate on scroll)', definition: 'Things fade or slide in when they scroll into view. Also called "AOS" or "Scroll Reveal".', agent: 'Fade each section in and up 16 px when 20% of it is visible, once only.', vague: 'Make things appear when scrolling.', precise: 'IntersectionObserver at 20%: opacity 0 → 1, y 16 → 0, 500 ms, once.' },
      { key: 'parallax', term: 'Parallax', definition: 'Background layers scroll slower than the foreground, which makes the page feel deep.', agent: 'Move the hero background at half the scroll speed.', vague: 'Make the background move.', precise: 'Hero background translateY = scrollY × 0.5; disable for reduced motion.' },
      { key: 'sticky', term: 'Sticky element (pinned)', definition: 'Something stays stuck to the top while the content under it scrolls.', agent: 'Keep the table header stuck to the top while the rows scroll.', vague: 'Keep the header visible.', precise: 'thead th { position: sticky; top: 0; } with a 1 px bottom border.' },
      { key: 'scroll_progress', term: 'Scroll progress bar', definition: 'A thin bar that fills up as you read down the page.', agent: 'Show a 3 px reading progress bar at the top of articles.', vague: 'Show how far I have read.', precise: '3 px bar fixed at top, width = scroll progress 0–100%, accent color.' },
      { key: 'marquee', term: 'Marquee (infinite scroll)', definition: 'A row that slides sideways forever, like a news ticker. Often used for customer logos. Also called "Logo Loop".', agent: 'Make the logo row slide left forever at 40 px per second, pausing on hover.', vague: 'Make the logos move.', precise: 'Marquee: duplicated row, translateX 0 → -50%, linear, 40 px/s, pause on hover.' },
    ],
  },
  {
    slug: 'loading-animations',
    title: 'Loading animations',
    type: 'ui',
    description: 'Motion that says "wait, something is happening".',
    parts: [
      { key: 'spinner', term: 'Spinner', definition: 'A spinning circle that means "loading" when you can\'t tell how long it will take.', agent: 'Show a 20 px spinner inside the button while the form submits.', vague: 'Show loading.', precise: 'Inline 20 px spinner replaces the button icon; button disabled while pending.' },
      { key: 'skeleton_shimmer', term: 'Skeleton shimmer', definition: 'Gray placeholder shapes with a light sweeping over them, shown where content will appear.', agent: 'Show skeleton cards with a shimmer while products load.', vague: 'Add a loading thing.', precise: '3 skeleton cards matching the real card layout, shimmer every 1.5 s.' },
      { key: 'progress_bar', term: 'Progress bar', definition: 'A bar that fills as work gets done. Indeterminate: a moving stripe when the amount is unknown.', agent: 'Show an upload progress bar with the percent next to it.', vague: 'Show progress.', precise: 'Determinate bar 0–100% bound to upload progress, label "42%".' },
      { key: 'typing_dots', term: 'Typing indicator (pulsing dots)', definition: 'Three dots that pulse one after another, meaning someone is typing or thinking.', agent: 'Show three pulsing dots while the assistant is writing a reply.', vague: 'Show it is thinking.', precise: '3 dots, scale 0.6 → 1, 600 ms each, stagger 150 ms, loop.' },
      { key: 'progress_ring', term: 'Progress ring', definition: 'A circle that fills around its edge, often with the percent in the middle.', agent: 'Show a progress ring around the avatar while the photo uploads.', vague: 'Show a circle loading.', precise: 'SVG ring, stroke-dashoffset bound to progress, 4 px stroke, percent centered.' },
    ],
  },
  {
    slug: 'transitions',
    title: 'Transitions',
    type: 'ui',
    description: 'How one thing changes into another: content, panels and pages. Click each one.',
    parts: [
      { key: 'fade', term: 'Fade (cross-fade)', definition: 'The old content fades out while the new one fades in.', agent: 'Cross-fade between tab panels in 150 ms.', vague: 'Make switching smoother.', precise: 'Tab panel: opacity cross-fade, 150 ms, no movement.' },
      { key: 'slide', term: 'Slide', definition: 'The new content pushes in from one side while the old one leaves the other way.', agent: 'Slide steps of the checkout in from the right, and back from the left.', vague: 'Make the steps move.', precise: 'Next step: x 100% → 0; previous: x -100% → 0; 300 ms ease-out.' },
      { key: 'pop', term: 'Pop (scale in)', definition: 'A popup grows from slightly small to full size while fading in. Used for modals and menus.', agent: 'Open the modal by scaling from 96% to 100% and fading in, 200 ms.', vague: 'Make the popup appear nicely.', precise: 'Modal: scale 0.96 → 1, opacity 0 → 1, 200 ms ease-out; backdrop fades 150 ms.' },
      { key: 'morph', term: 'Shared element (morph)', definition: 'One element smoothly changes into another, like a card growing into a full page. Also called a layout animation.', agent: 'When a product card is clicked, grow it into the product page instead of cutting.', vague: 'Make the card open nicely.', precise: 'Shared layout transition: card bounds → page bounds, 350 ms, image keeps its id.' },
      { key: 'drawer', term: 'Drawer (slide-in panel)', definition: 'A panel slides in from the edge of the screen on top of the page.', agent: 'Open the cart as a drawer from the right, 360 px wide, 250 ms.', vague: 'Show the cart on the side.', precise: 'Cart drawer: x 100% → 0, 250 ms ease-out, backdrop 40% black, Esc closes.' },
    ],
  },
  {
    slug: 'ambient-effects',
    title: 'Cursor & background effects',
    type: 'ui',
    description: 'Decoration that moves on its own or follows the pointer. Use sparingly.',
    parts: [
      { key: 'cursor_follower', term: 'Cursor follower (custom cursor)', definition: 'A shape that follows the pointer with a little lag. Also called "Blob Cursor" or "Target Cursor".', agent: 'Add a 24 px ring that follows the pointer with a slight lag on the hero only.', vague: 'Make a cool cursor.', precise: 'Ring 24 px, follows pointer with spring (stiffness 200), hidden on touch devices.' },
      { key: 'cursor_trail', term: 'Cursor trail', definition: 'Dots or images that appear behind the pointer and fade away. Also called "Pixel Trail" or "Image Trail".', agent: 'Leave a short trail of fading dots behind the pointer on the 404 page.', vague: 'Make the mouse leave a trail.', precise: 'Trail of 8 dots, each fades out over 400 ms, only on desktop.' },
      { key: 'particles', term: 'Particles (floating dots)', definition: 'Small dots drifting slowly in the background. Also called "Particles" or "Dot Field".', agent: 'Add slow floating dots behind the hero, low contrast, max 30.', vague: 'Add moving stuff in the background.', precise: '30 dots, 2–4 px, 10% opacity, drift 10 px/s; paused for reduced motion.' },
      { key: 'aurora', term: 'Aurora (animated gradient)', definition: 'Soft blurred color shapes that slowly drift and blend. Also called "Aurora" or "mesh gradient".', agent: 'Give the signup band a slow aurora background in the brand colors, 20 s loop.', vague: 'Make the background colorful and moving.', precise: '3 blurred blobs (brand colors), drift over 20 s, opacity 40%, text stays 4.5:1.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // More motion: entrances, micro-interactions, cards, navigation, numbers
  // Demos: client/src/layers/motion/MotionMore.jsx
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: 'entrance-animations',
    title: 'Entrance animations',
    type: 'ui',
    description: 'How things arrive on the screen the first time.',
    parts: [
      { key: 'fade_up', term: 'Fade up', definition: 'The element fades in while rising a few pixels. The most common, calmest entrance.', agent: 'Fade each card in while it rises 12 px, 400 ms, ease-out.', vague: 'Make the cards appear nicely.', precise: 'Entrance: opacity 0 → 1, y 12 → 0, 400 ms cubic-bezier(.22,1,.36,1).' },
      { key: 'slide_in', term: 'Slide in', definition: 'The element enters from outside its spot, from the left, right, top or bottom.', agent: 'Slide the sidebar in from the left when the page opens, 300 ms.', vague: 'Bring the sidebar in.', precise: 'Sidebar: x -100% → 0, 300 ms ease-out, once on load.' },
      { key: 'zoom_in', term: 'Zoom in (scale in)', definition: 'The element grows from smaller to full size while fading in.', agent: 'Zoom the success badge in from 80% to 100% with a fade, 250 ms.', vague: 'Make the badge pop up.', precise: 'Badge: scale 0.8 → 1, opacity 0 → 1, 250 ms ease-out.' },
      { key: 'flip_in', term: 'Flip in', definition: 'The element turns in 3D, like a card flipping onto the table.', agent: 'Flip each tile in on the X axis from 90° to 0°, 500 ms, staggered 60 ms.', vague: 'Make the tiles flip.', precise: 'rotateX 90° → 0° with perspective 600 px, 500 ms, stagger 60 ms.' },
      { key: 'mask_reveal', term: 'Mask reveal (wipe)', definition: 'The element is uncovered by an edge moving across it, like a curtain. Also called a clip-path reveal.', agent: 'Reveal the hero image with a wipe from left to right, 700 ms.', vague: 'Show the picture in a cool way.', precise: 'clip-path: inset(0 100% 0 0) → inset(0 0 0 0), 700 ms ease-in-out.' },
      { key: 'stroke_draw', term: 'Line drawing (SVG stroke)', definition: 'An outline draws itself on, as if traced by a pen.', agent: 'Draw the logo outline on over 1.2 s when the page loads.', vague: 'Animate the logo.', precise: 'SVG path stroke-dashoffset from length → 0, 1200 ms ease-in-out, once.' },
    ],
  },
  {
    slug: 'micro-interactions',
    title: 'Micro-interactions',
    type: 'ui',
    description: 'Tiny animations on one control that make it feel alive and clear. Try each one.',
    parts: [
      { key: 'like_pop', term: 'Like pop (heart burst)', definition: 'A heart that scales up, fills with color and throws out little dots when you like something.', agent: 'When liked, pop the heart to 130% and back with a small burst of 6 dots, 400 ms.', vague: 'Make the like button fun.', precise: 'Heart: scale 1 → 1.3 → 1 (400 ms spring), fill red, 6-dot radial burst.' },
      { key: 'menu_morph', term: 'Icon morph (hamburger to X)', definition: 'One icon turns smoothly into another, like the three-line menu icon becoming a close X.', agent: 'Morph the hamburger icon into an X when the menu opens, 250 ms.', vague: 'Animate the menu button.', precise: 'Top and bottom bars rotate ±45° to meet, middle bar fades, 250 ms.' },
      { key: 'wiggle', term: 'Wiggle (shake)', definition: 'A quick side-to-side shake that draws attention, like a bell ringing.', agent: 'Wiggle the bell icon when a new notification arrives: ±12° three times, 500 ms.', vague: 'Make the bell move.', precise: 'Bell: rotate 0 → 12 → -10 → 6 → 0°, 500 ms, on new notification.' },
      { key: 'error_shake', term: 'Error shake', definition: 'A field shakes left and right when what you typed is wrong, like a head saying no.', agent: 'Shake the password field 3 times when the login fails, then show the error.', vague: 'Show the error better.', precise: 'translateX 0 → -8 → 8 → -6 → 6 → 0, 400 ms on failed submit.' },
      { key: 'attention_pulse', term: 'Attention pulse', definition: 'A ring that keeps growing and fading around something to say "look here".', agent: 'Pulse a soft ring around the new-feature dot every 2 s until it is clicked.', vague: 'Make people notice it.', precise: 'Ring scale 1 → 2.2, opacity .5 → 0, 1.5 s, repeat every 2 s; stop after click.' },
      { key: 'copy_feedback', term: 'Copy feedback', definition: 'After you click Copy, a small "Copied" label pops up for a moment.', agent: 'When the code is copied, show a "Copied" tooltip above the button for 1.2 s.', vague: 'Show it copied.', precise: 'Tooltip "Copied": y 4 → 0, fade in 150 ms, hide after 1200 ms.' },
    ],
  },
  {
    slug: 'card-image-effects',
    title: 'Card & image effects',
    type: 'ui',
    description: 'Motion for cards and pictures. Hover or click each one.',
    parts: [
      { key: 'flip_card', term: 'Flip card', definition: 'A card turns over in 3D to show its back side.', agent: 'Flip the plan card on click to show the full feature list on its back.', vague: 'Show more info on the card.', precise: '3D flip rotateY 0 → 180°, 600 ms, backface-visibility hidden.' },
      { key: 'image_zoom', term: 'Image zoom on hover', definition: 'The picture slowly grows inside its frame when you hover, without the frame changing size.', agent: 'Zoom product images to 108% inside their frame on hover, 400 ms.', vague: 'Make the photos bigger on hover.', precise: 'img scale 1 → 1.08 inside overflow:hidden frame, 400 ms ease-out.' },
      { key: 'caption_reveal', term: 'Hover reveal (overlay)', definition: 'A caption or buttons slide up over the picture when you hover.', agent: 'On hover, slide a dark caption bar up over the photo with the product name.', vague: 'Show the name on the photo.', precise: 'Overlay: y 100% → 0, 250 ms, dark 70% background, white 15 px text.' },
      { key: 'blur_up', term: 'Blur-up loading', definition: 'A tiny blurry version of the image shows first, then sharpens when the full image has loaded.', agent: 'Show a blurred placeholder of each photo, then fade to the sharp image when loaded.', vague: 'Make images load nicer.', precise: '20 px blurred thumbnail → full image, blur 20 → 0 px over 400 ms on load.' },
      { key: 'ken_burns', term: 'Ken Burns (slow pan & zoom)', definition: 'A still photo slowly zooms and drifts, so it feels like video.', agent: 'Give the hero photo a slow Ken Burns zoom: 100% → 110% over 12 s.', vague: 'Make the photo move a bit.', precise: 'scale 1 → 1.1 and translate 2%, 12 s ease-in-out, alternate, infinite.' },
      { key: 'card_stack', term: 'Card stack (swap)', definition: 'Cards sit in a pile; the top one moves to the back to show the next. Also called "Card Swap" or "Stack".', agent: 'Show testimonials as a stack; clicking sends the top card to the back.', vague: 'Show reviews one by one.', precise: 'Stacked cards offset 8 px; on click top card moves to back, 400 ms.' },
    ],
  },
  {
    slug: 'navigation-motion',
    title: 'Navigation motion',
    type: 'ui',
    description: 'Motion in menus, tabs and headers. Click or scroll each one.',
    parts: [
      { key: 'sliding_indicator', term: 'Sliding indicator', definition: 'The underline or highlight glides to the tab you pick instead of jumping.', agent: 'Make the active-tab underline slide to the clicked tab, 250 ms.', vague: 'Animate the tabs.', precise: 'Underline animates left and width to the new tab, 250 ms ease-out.' },
      { key: 'dropdown_unfold', term: 'Dropdown unfold', definition: 'A menu opens by growing down from its button, with the items arriving one after another.', agent: 'Open the account menu by scaling it down from the top, items staggered 30 ms.', vague: 'Make the menu open smoothly.', precise: 'Menu scaleY 0.9 → 1 from top + fade, 180 ms; items stagger 30 ms.' },
      { key: 'staggered_menu', term: 'Staggered menu', definition: 'A full menu whose links slide in one after another. Also called "Staggered Menu".', agent: 'On phones, slide the menu links in one after another, 50 ms apart.', vague: 'Make the phone menu fancy.', precise: 'Mobile menu links: x -16 → 0 + fade, 300 ms each, stagger 50 ms.' },
      { key: 'header_shrink', term: 'Shrinking header', definition: 'The header gets shorter and simpler after you start scrolling, to give the page more room.', agent: 'Shrink the header from 80 px to 56 px after 40 px of scroll.', vague: 'Make the header smaller when scrolling.', precise: 'Header height 80 → 56 px and logo 32 → 24 px when scrollY > 40, 200 ms.' },
      { key: 'pill_glide', term: 'Gliding pill (segmented control)', definition: 'A filled pill slides behind the chosen option in a row of choices.', agent: 'Make the Monthly/Yearly switch a segmented control with a gliding pill.', vague: 'Make the toggle nicer.', precise: 'Pill animates to the chosen option with a spring (stiffness 400, damping 30).' },
    ],
  },
  {
    slug: 'feedback-numbers',
    title: 'Numbers & feedback',
    type: 'ui',
    description: 'Motion that shows a value changed or something happened.',
    parts: [
      { key: 'odometer', term: 'Rolling digits (odometer)', definition: 'Each digit rolls like a car\'s mileage counter when the number changes.', agent: 'Roll the digits of the cart total when it changes, 300 ms per digit.', vague: 'Animate the total.', precise: 'Each digit column translates to its new value, 300 ms ease-out.' },
      { key: 'bar_grow', term: 'Chart grow-in', definition: 'Bars or lines in a chart grow from zero to their value when the chart appears.', agent: 'Grow the chart bars from 0 when the chart scrolls into view, staggered 40 ms.', vague: 'Animate the chart.', precise: 'Bars scaleY 0 → 1 from bottom, 500 ms ease-out, stagger 40 ms, once.' },
      { key: 'stepper_progress', term: 'Step progress', definition: 'The line between steps fills in as each step is completed.', agent: 'Fill the line between checkout steps as each one is completed, 300 ms.', vague: 'Show checkout progress.', precise: 'Connector width 0 → 100%, 300 ms; finished step dot turns into a check.' },
      { key: 'toast_slide', term: 'Toast slide-in', definition: 'A small message slides in from a corner, waits with a shrinking timer bar, then slides away.', agent: 'Slide toasts up from the bottom-right, auto-hide after 4 s with a timer bar.', vague: 'Show a message.', precise: 'Toast y 24 → 0 + fade, 250 ms; timer bar 100 → 0% over 4000 ms; then exit.' },
      { key: 'badge_bump', term: 'Badge bump', definition: 'A count badge jumps a little when its number goes up.', agent: 'Bump the cart badge (scale 1.3 → 1) every time an item is added.', vague: 'Show the cart changed.', precise: 'Badge: scale 1 → 1.3 → 1, 300 ms spring, when count increases.' },
      { key: 'live_dot', term: 'Live indicator (pulsing dot)', definition: 'A small green dot with a soft pulse that means online or live.', agent: 'Show a pulsing green dot next to "Live" while the stream is on.', vague: 'Show it is live.', precise: '8 px green dot + ring pulse scale 1 → 2.4, opacity .6 → 0, 1.5 s loop.' },
    ],
  },
]
