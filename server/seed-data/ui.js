// ─────────────────────────────────────────────────────────────────────────────
// UI boards: the parts people see and touch.
//
// Each board's live example is a React component in
// client/src/examples/ui/ (registered in client/src/examples/registry.js).
// A part's `key` must match a `data-part="..."` attribute in that component,
// so the hotspot can snap onto it and the part can glow when highlighted.
//
// Fields for a part:
//   key       short id, e.g. "thumb"
//   term      the word to learn
//   definition one plain-English line
//   agent     a ready-to-copy instruction for a developer or AI agent
//   vague / precise   a weak instruction and a strong one
//   x, y      fallback hotspot position in % of the example (0–100)
//   measure   optional spec label, e.g. "44 px hit area"
// ─────────────────────────────────────────────────────────────────────────────

const states = {
  default: { key: 'default', name: 'Default', description: 'Resting state, nothing is happening.' },
  hover: { key: 'hover', name: 'Hover', description: 'The pointer is over it.' },
  active: { key: 'active', name: 'Active (pressed)', description: 'It is being pressed or dragged right now.' },
  focus: { key: 'focus', name: 'Focused', description: 'Selected with the keyboard (Tab key).' },
  disabled: { key: 'disabled', name: 'Disabled', description: 'Visible but cannot be used.' },
  error: { key: 'error', name: 'Error', description: 'Something is wrong and the user must fix it.' },
}

export default [
  // ═══════════════════════════════════════════════════════════════════════════
  // FULL REFERENCE BOARD: Slider
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: 'slider',
    title: 'Slider',
    type: 'ui',
    difficulty: 'beginner',
    featured: true,
    description: 'Pick a number from a range by dragging a handle along a line. Used for volume, price filters and brightness.',
    parts: [
      {
        key: 'label',
        term: 'Label',
        definition: 'The text that says what the slider controls.',
        agent: 'Add a visible label "Volume" above the slider, aligned with the left edge of the track, 14 px, and connect it to the slider with aria-labelledby.',
        vague: 'Add some text to the slider.',
        precise: 'Put a 14 px label "Volume" 16 px above the left end of the track.',
        x: 18, y: 28,
      },
      {
        key: 'value_label',
        term: 'Value label',
        definition: 'Shows the number the slider is set to right now.',
        agent: 'Show the current value to the right of the label in a monospace font and update it live on every drag movement, not only when the drag ends.',
        vague: 'Show the number somewhere.',
        precise: 'Right-align a live value label ("64") on the same line as the label, monospace, updated on every input event.',
        x: 84, y: 28,
      },
      {
        key: 'track',
        term: 'Track',
        definition: 'The full line the handle slides along. It shows the whole range.',
        agent: 'Make the slider track 4 px tall, fully rounded, gray (#3A3F48), stretching the full width of its container.',
        vague: 'Make the line thinner.',
        precise: 'Set the track height to 4 px with a 999 px border radius.',
        x: 80, y: 50,
        measure: '4 px track',
      },
      {
        key: 'fill',
        term: 'Fill (active track)',
        definition: 'The colored part of the track from the start up to the handle. It shows how much is chosen.',
        agent: 'Color the part of the track from the minimum to the thumb white, and leave the rest of the track gray.',
        vague: 'Make the slider show progress.',
        precise: 'Render the active track (min → thumb) in white and the inactive track in #3A3F48.',
        x: 35, y: 50,
      },
      {
        key: 'thumb',
        term: 'Thumb (handle)',
        definition: 'The circle you grab and drag to change the value.',
        agent: 'Make the thumb a 20 px white circle with a soft shadow; scale it to 24 px while it is being dragged.',
        vague: 'Make the dot bigger when I use it.',
        precise: 'Scale the thumb from 20 px to 24 px in the active (dragging) state, with a 150 ms ease-out.',
        x: 62, y: 50,
        measure: '20 px thumb',
      },
      {
        key: 'hit_area',
        term: 'Hit area (touch target)',
        definition: 'The invisible zone that reacts to clicks and taps. It is bigger than what you see so it is easy to hit.',
        agent: 'Give the slider a 44 px tall invisible hit area around the track, so tapping anywhere near the line moves the thumb there.',
        vague: 'Make the slider easier to tap on mobile.',
        precise: 'Increase the slider hit area to 44 px tall without changing the 4 px visible track.',
        x: 12, y: 42,
        measure: '44 px hit area',
      },
      {
        key: 'min_max',
        term: 'Min and max labels',
        definition: 'Small numbers under each end of the track that show the lowest and highest values.',
        agent: 'Show the minimum (0) and maximum (100) under the two ends of the track, 12 px monospace, muted gray.',
        vague: 'Show the range.',
        precise: 'Add "0" under the left end and "100" under the right end of the track, 12 px, #8B93A1.',
        x: 13, y: 66,
      },
      {
        key: 'ticks',
        term: 'Tick marks',
        definition: 'Short marks along the track at regular steps, like the lines on a ruler.',
        agent: 'Add small tick marks under the track at 0, 25, 50, 75 and 100.',
        vague: 'Add some marks to the slider.',
        precise: 'Render 5 tick marks (every 25 units), 1 px wide and 6 px tall, 8 px below the track.',
        x: 50, y: 60,
        measure: 'step 25',
      },
      {
        key: 'focus_ring',
        term: 'Focus ring',
        definition: 'An outline that appears when you reach the slider with the Tab key, so keyboard users can see where they are.',
        agent: 'When the thumb has keyboard focus, show a 2 px white focus ring with a 3 px gap. Arrow keys move by 1, Shift + arrow by 10, Home/End jump to min/max.',
        vague: 'Make it work with the keyboard.',
        precise: 'Show a 2 px focus ring (offset 3 px) on :focus-visible only, and support Arrow, Shift+Arrow, Home and End keys.',
        x: 66, y: 40,
        measure: '2 px ring',
      },
    ],
    variants: [
      states.default,
      states.hover,
      { key: 'active', name: 'Active (dragging)', description: 'The thumb is being dragged: it grows and shows the value above it.' },
      states.focus,
      states.disabled,
      { key: 'error', name: 'Error', description: 'The value is not allowed, so the slider turns red and explains why.' },
    ],
    flows: [
      {
        title: 'What happens when you drag the thumb',
        steps: [
          { label: 'Pointer down', detail: 'You press inside the 44 px hit area.', ms: 0 },
          { label: 'Thumb moves', detail: 'The value updates on every frame.', ms: 16 },
          { label: 'onChange', detail: 'The app gets the new number.', ms: 16 },
          { label: 'Debounced save', detail: 'Waits until you stop moving.', ms: 280 },
          { label: 'PATCH /api/settings', detail: 'The value is sent to the server.', ms: 120 },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // Simple UI boards
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: 'button',
    title: 'Button',
    type: 'ui',
    description: 'Something you click to make an action happen, like Save or Send.',
    parts: [
      { key: 'label', term: 'Button label', definition: 'The words on the button that say what will happen.', agent: 'Change the primary button label to "Save changes" (a verb + what it acts on), sentence case.', vague: 'Make the button clearer.', precise: 'Rename the primary button from "Submit" to "Save changes".', x: 55, y: 50 },
      { key: 'icon', term: 'Leading icon', definition: 'A small picture before the label that hints at the action.', agent: 'Add a 16 px check icon 8 px to the left of the button label, same color as the text.', vague: 'Add an icon.', precise: 'Add a 16 px leading check icon with an 8 px gap before the label.', x: 37, y: 50 },
      { key: 'padding', term: 'Padding', definition: 'The empty space between the button edge and its content.', agent: 'Set the button padding to 12 px top and bottom and 20 px left and right.', vague: 'Make the button bigger.', precise: 'Change the button padding to 12 px × 20 px (vertical × horizontal).', x: 30, y: 50, measure: '12 × 20 px' },
      { key: 'radius', term: 'Border radius', definition: 'How rounded the corners are.', agent: 'Set the button border radius to 8 px.', vague: 'Make it rounder.', precise: 'Change the button border-radius from 4 px to 8 px.', x: 70, y: 38, measure: '8 px radius' },
      { key: 'focus_ring', term: 'Focus ring', definition: 'The outline shown when the button is reached with the Tab key.', agent: 'Show a 2 px focus ring with a 3 px offset on :focus-visible, never remove the outline without a replacement.', vague: 'Fix the outline thing.', precise: 'Add a 2 px white focus-visible ring with a 3 px offset to all buttons.', x: 75, y: 63 },
    ],
    variants: [
      states.default, states.hover,
      { key: 'active', name: 'Active (pressed)', description: 'The moment it is pressed: slightly darker and smaller.' },
      states.focus,
      states.disabled,
      { key: 'loading', name: 'Loading', description: 'Waiting for the action to finish: a spinner replaces the icon and clicks are ignored.' },
    ],
  },
  {
    slug: 'text-input',
    title: 'Text input',
    type: 'ui',
    description: 'A box where people type a single line of text, like an email address.',
    parts: [
      { key: 'label', term: 'Label', definition: 'The text above the box that says what to type.', agent: 'Add a visible label "Email" above the input and connect it with a for/id pair. Do not rely on the placeholder as the label.', vague: 'Say what the box is for.', precise: 'Add a <label for="email">Email</label> 6 px above the input.', x: 20, y: 22 },
      { key: 'field', term: 'Input field', definition: 'The box itself, where the typing happens.', agent: 'Make the input 44 px tall, full width, with a 1 px border and 8 px radius.', vague: 'Make the box nicer.', precise: 'Set the input to height 44 px, border 1 px #3A3F48, radius 8 px, padding 0 12 px.', x: 85, y: 42, measure: '44 px tall' },
      { key: 'placeholder', term: 'Placeholder', definition: 'Gray hint text inside the empty box. It disappears when you type.', agent: 'Set the placeholder to "you@example.com" in muted gray. Keep the real label visible.', vague: 'Put an example in the box.', precise: 'Add placeholder="you@example.com" styled #8B93A1.', x: 40, y: 42 },
      { key: 'helper_text', term: 'Helper text', definition: 'A short hint under the box that helps people fill it in.', agent: 'Add helper text "We never share your email." under the input, 12 px, muted gray.', vague: 'Add a note.', precise: 'Add 12 px helper text 6 px below the input: "We never share your email."', x: 30, y: 62 },
      { key: 'error_message', term: 'Error message', definition: 'Red text that explains what is wrong and how to fix it.', agent: 'On blur, if the email is invalid, show "Enter an email like name@example.com" in red under the input, give it role="alert", and turn the border red.', vague: 'Show an error if it is wrong.', precise: 'Validate on blur; show a red error message under the input and set aria-invalid="true".', x: 45, y: 62 },
      { key: 'focus_ring', term: 'Focus ring', definition: 'The highlighted border when the box is active and ready for typing.', agent: 'When the input is focused, show a 2 px white ring around it.', vague: 'Highlight the box when I click it.', precise: 'Add a 2 px focus ring on :focus-visible for the input.', x: 92, y: 30 },
    ],
    variants: [
      states.default,
      { key: 'focus', name: 'Focused', description: 'The cursor is in the box.' },
      { key: 'filled', name: 'Filled', description: 'Someone has typed a value.' },
      states.disabled, states.error,
    ],
  },
  {
    slug: 'dropdown',
    title: 'Dropdown (select)',
    type: 'ui',
    description: 'A button that opens a list so you can pick one option.',
    parts: [
      { key: 'trigger', term: 'Trigger', definition: 'The closed box you click to open the list.', agent: 'Make the dropdown trigger 44 px tall and show the chosen option, or "Choose a country" when nothing is chosen.', vague: 'Make the dropdown look better.', precise: 'Style the trigger like the text input: 44 px tall, 1 px border, 8 px radius.', x: 30, y: 18 },
      { key: 'chevron', term: 'Chevron', definition: 'The small arrow that shows the box can open.', agent: 'Add a 16 px chevron on the right of the trigger that rotates 180° when the menu is open.', vague: 'Add an arrow.', precise: 'Rotate the chevron 180° with a 150 ms transition when the menu opens.', x: 80, y: 18 },
      { key: 'menu', term: 'Menu (listbox)', definition: 'The list that appears with all the options.', agent: 'Open the menu 4 px below the trigger, same width, max height 240 px with scrolling, and close it on Escape or outside click.', vague: 'Fix the popup list.', precise: 'Position the listbox 4 px under the trigger, max-height 240 px, overflow-y auto.', x: 85, y: 55 },
      { key: 'option', term: 'Option', definition: 'One choice in the list.', agent: 'Make each option 36 px tall with a hover background and let Up/Down arrows move between options.', vague: 'Make the items bigger.', precise: 'Set option height to 36 px and support Arrow Up/Down and Enter.', x: 30, y: 45 },
      { key: 'selected', term: 'Selected option', definition: 'The option that is currently chosen, marked with a check.', agent: 'Mark the selected option with a check icon on the right and aria-selected="true".', vague: 'Show which one I picked.', precise: 'Show a 16 px check on the selected option and set aria-selected.', x: 30, y: 58 },
    ],
    variants: [
      { key: 'closed', name: 'Closed', description: 'Nothing chosen yet, menu hidden.' },
      { key: 'open', name: 'Open', description: 'The menu is showing all options.' },
      { key: 'selected', name: 'Selected', description: 'An option was picked and the menu closed.' },
      states.disabled, states.error,
    ],
  },
  {
    slug: 'checkbox',
    title: 'Checkbox',
    type: 'ui',
    description: 'A small box you tick on or off. Several can be ticked at once.',
    parts: [
      { key: 'box', term: 'Checkbox', definition: 'The square you click to tick or untick.', agent: 'Make each checkbox an 18 px square with a 4 px radius and a 44 px tall clickable row including its label.', vague: 'Make the checkboxes easier to click.', precise: 'Make the whole row (box + label) clickable with a 44 px min height.', x: 25, y: 40 },
      { key: 'checkmark', term: 'Check mark', definition: 'The tick that appears inside the box when it is on.', agent: 'Draw a white check mark inside the box when checked, and fill the box white with dark check for contrast.', vague: 'Show the tick better.', precise: 'Checked state: filled box, 12 px check icon centered.', x: 25, y: 52 },
      { key: 'label', term: 'Checkbox label', definition: 'The text next to the box. Clicking it also toggles the box.', agent: 'Wrap each checkbox and its label in a <label> so clicking the text toggles it.', vague: 'Make the text clickable.', precise: 'Wrap input + text in <label> so the text toggles the checkbox.', x: 50, y: 52 },
      { key: 'indeterminate', term: 'Indeterminate state', definition: 'A dash in a "Select all" box when only some items below it are ticked.', agent: 'Make "Select all" show an indeterminate dash when some but not all items are checked.', vague: 'Make select all smarter.', precise: 'Set checkbox.indeterminate = true when 0 < checked < total.', x: 25, y: 28 },
    ],
    variants: [
      { key: 'unchecked', name: 'Unchecked', description: 'Nothing ticked.' },
      { key: 'checked', name: 'Checked', description: 'All items ticked.' },
      { key: 'indeterminate', name: 'Indeterminate', description: 'Some ticked, so "Select all" shows a dash.' },
      states.disabled, states.error,
    ],
  },
  {
    slug: 'radio-buttons',
    title: 'Radio buttons',
    type: 'ui',
    description: 'A group of round options where you can pick only one.',
    parts: [
      { key: 'group_label', term: 'Group label (legend)', definition: 'The question the whole group answers.', agent: 'Wrap the options in a <fieldset> with a <legend> "Shipping speed".', vague: 'Add a title.', precise: 'Use fieldset + legend "Shipping speed" for the radio group.', x: 22, y: 18 },
      { key: 'radio', term: 'Radio button', definition: 'The circle you click to pick that option.', agent: 'Make each radio 18 px with a 44 px tall clickable row.', vague: 'Make the circles bigger.', precise: 'Radio 18 px, row min-height 44 px, label clickable.', x: 22, y: 40 },
      { key: 'dot', term: 'Selected dot', definition: 'The filled dot inside the circle that shows the chosen option.', agent: 'Show an 8 px filled dot in the selected radio.', vague: 'Show which one is picked.', precise: 'Selected radio: 8 px centered dot, 150 ms scale-in.', x: 22, y: 55 },
      { key: 'option_label', term: 'Option label', definition: 'The text next to each circle.', agent: 'Show a price on the right of each option label, like "Express · $9".', vague: 'Add more info.', precise: 'Add a right-aligned price to each option row.', x: 50, y: 40 },
    ],
    variants: [
      { key: 'default', name: 'Nothing picked', description: 'No option chosen yet.' },
      { key: 'selected', name: 'Selected', description: 'One option is chosen.' },
      states.disabled, states.error,
    ],
  },
  {
    slug: 'toggle',
    title: 'Toggle switch',
    type: 'ui',
    description: 'An on/off switch that takes effect right away, like turning on notifications.',
    parts: [
      { key: 'track', term: 'Switch track', definition: 'The pill-shaped background. It changes color when on.', agent: 'Make the switch track 44 × 24 px, gray when off and white when on.', vague: 'Make it look like an iPhone switch.', precise: 'Track 44 × 24 px, radius 999 px, gray (off) → white (on), 150 ms.', x: 70, y: 45, measure: '44 × 24 px' },
      { key: 'knob', term: 'Knob (thumb)', definition: 'The circle that slides left (off) or right (on).', agent: 'Slide the 18 px knob from left to right in 150 ms when switched on.', vague: 'Animate it.', precise: 'Animate the knob translateX 0 → 20 px, 150 ms ease-out.', x: 66, y: 45 },
      { key: 'label', term: 'Switch label', definition: 'The text that says what the switch controls.', agent: 'Put the label "Email notifications" on the left and the switch on the right of the same row.', vague: 'Add text.', precise: 'Row layout: label left, switch right, 16 px gap.', x: 25, y: 45 },
      { key: 'state_text', term: 'State text', definition: 'Small "On" or "Off" text so the state is clear without color.', agent: 'Show "On" or "Off" next to the switch so the state does not rely on color alone.', vague: 'Make it clearer.', precise: 'Add visible "On"/"Off" text beside the switch; role="switch" with aria-checked.', x: 88, y: 45 },
    ],
    variants: [
      { key: 'off', name: 'Off', description: 'The feature is off.' },
      { key: 'on', name: 'On', description: 'The feature is on.' },
      states.focus, states.disabled,
    ],
  },
  {
    slug: 'modal',
    title: 'Modal (dialog)',
    type: 'ui',
    description: 'A box that pops up over the page and asks for attention before you continue.',
    parts: [
      { key: 'overlay', term: 'Overlay (backdrop)', definition: 'The dark layer over the page behind the modal.', agent: 'Add a black overlay at 60% opacity behind the modal; clicking it closes the modal.', vague: 'Make the background darker.', precise: 'Overlay: rgba(0,0,0,0.6), click to close, fade in 150 ms.', x: 8, y: 12 },
      { key: 'dialog', term: 'Dialog panel', definition: 'The box in the middle with the content.', agent: 'Center the dialog, max width 400 px, 24 px padding, 12 px radius, and trap keyboard focus inside it while open.', vague: 'Fix the popup.', precise: 'Dialog: max-width 400 px, padding 24 px, focus trapped, Escape closes.', x: 22, y: 30 },
      { key: 'title', term: 'Dialog title', definition: 'The heading that says what the modal is about.', agent: 'Give the modal the title "Delete project?" and link it with aria-labelledby.', vague: 'Add a heading.', precise: 'Title "Delete project?", 18 px semibold, aria-labelledby on the dialog.', x: 40, y: 30 },
      { key: 'close_button', term: 'Close button', definition: 'The × in the corner that closes the modal.', agent: 'Add a 32 px × close button in the top-right corner with aria-label="Close".', vague: 'Add a way to close it.', precise: 'Top-right × button, 32 px, aria-label="Close", returns focus to the trigger.', x: 75, y: 30 },
      { key: 'body', term: 'Body', definition: 'The main message of the modal.', agent: 'Explain the consequence in one sentence: "This deletes 12 files. You cannot undo this."', vague: 'Write some text.', precise: 'Body text: what happens + whether it can be undone.', x: 50, y: 48 },
      { key: 'actions', term: 'Action buttons (footer)', definition: 'The buttons at the bottom: one to confirm, one to cancel.', agent: 'Put "Cancel" (secondary) and "Delete" (red, primary) right-aligned in the footer.', vague: 'Add buttons.', precise: 'Footer: Cancel (secondary) + Delete (destructive) right-aligned, 8 px gap.', x: 70, y: 70 },
    ],
    variants: [
      { key: 'open', name: 'Open', description: 'The modal is showing.' },
      { key: 'closed', name: 'Closed', description: 'Only the button that opens it is visible.' },
      { key: 'destructive', name: 'Destructive', description: 'The confirm button is red because the action cannot be undone.' },
    ],
  },
  {
    slug: 'toast',
    title: 'Toast (notification)',
    type: 'ui',
    description: 'A short message that slides in, confirms something happened, then disappears.',
    parts: [
      { key: 'toast', term: 'Toast', definition: 'The small box that appears in a corner for a few seconds.', agent: 'Show toasts in the bottom-right corner, 16 px from the edges, max width 360 px, stacked newest on top.', vague: 'Show a popup message.', precise: 'Bottom-right toast, 16 px inset, max-width 360 px, slide up 200 ms.', x: 30, y: 45 },
      { key: 'icon', term: 'Status icon', definition: 'An icon that shows if the news is good, bad or neutral.', agent: 'Add a green check icon for success toasts and a red alert icon for errors.', vague: 'Add an icon.', precise: 'Success: green check; error: red alert; info: blue i — 18 px.', x: 15, y: 45 },
      { key: 'message', term: 'Message', definition: 'The short text that says what happened.', agent: 'Write the toast message as one short past-tense sentence: "Project saved."', vague: 'Say it worked.', precise: 'Message: "Project saved." (max 60 characters).', x: 40, y: 40 },
      { key: 'action', term: 'Action button', definition: 'A button inside the toast, often "Undo".', agent: 'Add an "Undo" text button inside the toast that reverses the delete.', vague: 'Let users undo.', precise: 'Add an "Undo" action to the delete toast; keep it open 8 s instead of 4 s.', x: 72, y: 45 },
      { key: 'timer', term: 'Auto-dismiss timer', definition: 'How long the toast stays before it hides itself.', agent: 'Auto-dismiss toasts after 4000 ms, pause the timer while hovered, and show a thin progress bar.', vague: 'Make it go away after a bit.', precise: 'Auto-dismiss after 4000 ms; pause on hover; 2 px progress bar.', x: 50, y: 58, measure: '4000 ms' },
      { key: 'close', term: 'Dismiss button', definition: 'The × that closes the toast right away.', agent: 'Add a 24 px × button on the right with aria-label="Dismiss".', vague: 'Let me close it.', precise: '24 px dismiss button, aria-label="Dismiss".', x: 88, y: 45 },
    ],
    variants: [
      { key: 'success', name: 'Success', description: 'Something worked.' },
      { key: 'error', name: 'Error', description: 'Something failed.' },
      { key: 'info', name: 'Info', description: 'Neutral news.' },
      { key: 'undo', name: 'With action', description: 'Has an Undo button.' },
    ],
  },
  {
    slug: 'tooltip',
    title: 'Tooltip',
    type: 'ui',
    description: 'A tiny label that appears when you hover or focus something, explaining what it does.',
    parts: [
      { key: 'trigger', term: 'Trigger', definition: 'The thing you hover or focus to show the tooltip.', agent: 'Show the tooltip on hover and on keyboard focus of the icon button, and hide it on Escape.', vague: 'Show help when I hover.', precise: 'Open on hover + focus, close on blur/mouseleave/Escape.', x: 50, y: 65 },
      { key: 'bubble', term: 'Tooltip bubble', definition: 'The small dark box with the text.', agent: 'Make the tooltip bubble 12 px text, 6 × 10 px padding, max width 220 px.', vague: 'Make the hint smaller.', precise: 'Tooltip: 12 px, padding 6 px 10 px, max-width 220 px, radius 6 px.', x: 50, y: 35 },
      { key: 'arrow', term: 'Arrow (caret)', definition: 'The little triangle that points from the bubble to the trigger.', agent: 'Add an 8 px arrow on the bubble pointing at the trigger.', vague: 'Add a pointer.', precise: '8 px caret centered on the bubble edge facing the trigger.', x: 50, y: 49 },
      { key: 'shortcut', term: 'Keyboard shortcut hint', definition: 'A key combo shown inside the tooltip.', agent: 'Show the shortcut "Ctrl K" in a small key-style box inside the tooltip.', vague: 'Mention the shortcut.', precise: 'Append a <kbd>Ctrl K</kbd> chip to the tooltip text.', x: 64, y: 35, measure: '300 ms delay' },
    ],
    variants: [
      { key: 'visible', name: 'Visible (top)', description: 'Showing above the trigger.' },
      { key: 'hidden', name: 'Hidden', description: 'Nothing hovered.' },
      { key: 'bottom', name: 'Placement: bottom', description: 'Shown below when there is no room above.' },
    ],
  },
  {
    slug: 'tabs',
    title: 'Tabs',
    type: 'ui',
    description: 'A row of labels that switch between panels of content in the same place.',
    parts: [
      { key: 'tab_list', term: 'Tab list', definition: 'The row that holds all the tabs.', agent: 'Put the tabs in a role="tablist" row with a 1 px bottom border.', vague: 'Line up the tabs.', precise: 'role="tablist", flex row, 1 px bottom border, arrow keys move between tabs.', x: 12, y: 22 },
      { key: 'tab', term: 'Tab', definition: 'One label you click to show its panel.', agent: 'Make each tab 40 px tall with 16 px side padding and a hover color.', vague: 'Make the tabs bigger.', precise: 'Tab height 40 px, padding 0 16 px, hover text white.', x: 50, y: 22 },
      { key: 'active_tab', term: 'Active tab', definition: 'The tab whose panel is showing now.', agent: 'Style the active tab with white text and aria-selected="true".', vague: 'Show which tab is open.', precise: 'Active tab: white text, aria-selected="true", tabindex="0".', x: 20, y: 22 },
      { key: 'indicator', term: 'Active indicator', definition: 'The line under the active tab that slides when you switch.', agent: 'Add a 2 px white underline under the active tab that slides to the new tab in 200 ms.', vague: 'Add a moving line.', precise: '2 px indicator, animates left/width over 200 ms on tab change.', x: 20, y: 30 },
      { key: 'panel', term: 'Tab panel', definition: 'The content area that changes when you pick a tab.', agent: 'Show the content in a role="tabpanel" linked to its tab with aria-labelledby.', vague: 'Show the content.', precise: 'role="tabpanel", aria-labelledby the tab id, 16 px padding.', x: 50, y: 65 },
    ],
    variants: [
      states.default,
      { key: 'second', name: 'Second tab active', description: 'The indicator slid to "Billing".' },
      { key: 'disabled', name: 'Disabled tab', description: 'One tab cannot be opened yet.' },
    ],
  },
  {
    slug: 'navbar',
    title: 'Navbar',
    type: 'ui',
    description: 'The bar across the top of a site with the logo and main links.',
    parts: [
      { key: 'logo', term: 'Logo', definition: 'The brand mark, usually on the left. Clicking it goes home.', agent: 'Make the logo link to "/" and give it alt text with the product name.', vague: 'Make the logo work.', precise: 'Wrap the logo in <a href="/"> with alt="Shopco home".', x: 12, y: 30 },
      { key: 'nav_links', term: 'Nav links', definition: 'The main links to the most important pages.', agent: 'Show 3–5 nav links in the center: Products, Pricing, Docs.', vague: 'Add menu items.', precise: 'Nav links: Products, Pricing, Docs; 24 px gap; inside <nav>.', x: 55, y: 30 },
      { key: 'active_link', term: 'Active link', definition: 'The link for the page you are on, highlighted.', agent: 'Highlight the link for the current page and set aria-current="page".', vague: 'Show where I am.', precise: 'Current page link: white text + aria-current="page".', x: 42, y: 30 },
      { key: 'cta', term: 'Call to action (CTA)', definition: 'The one button the business most wants you to press.', agent: 'Put a "Start free" primary button on the right of the navbar.', vague: 'Add a sign-up thing.', precise: 'Right-aligned primary CTA "Start free", 36 px tall.', x: 87, y: 30 },
      { key: 'hamburger', term: 'Hamburger menu', definition: 'The ☰ button that shows the links on small screens.', agent: 'Below 768 px, hide the links and show a hamburger button that opens them in a full-width panel.', vague: 'Make the menu work on phones.', precise: 'Under 768 px: replace nav links with a ☰ button (aria-expanded) that opens a dropdown panel.', x: 88, y: 30 },
    ],
    variants: [
      { key: 'desktop', name: 'Desktop', description: 'Wide screen: all links visible.' },
      { key: 'mobile', name: 'Mobile', description: 'Narrow screen: links hidden behind ☰.' },
      { key: 'mobile_open', name: 'Mobile, open', description: 'The ☰ menu is open.' },
    ],
  },
  {
    slug: 'sidebar',
    title: 'Sidebar',
    type: 'ui',
    description: 'A vertical panel on the side with navigation for an app.',
    parts: [
      { key: 'sidebar', term: 'Sidebar', definition: 'The tall panel on the side of the app.', agent: 'Make the sidebar 240 px wide, full height, with a 1 px right border.', vague: 'Make the side menu wider.', precise: 'Sidebar width 240 px (64 px collapsed), 1 px right border.', x: 8, y: 85, measure: '240 px' },
      { key: 'section_heading', term: 'Section heading', definition: 'Small gray text that groups the items below it.', agent: 'Group the items under small uppercase headings like "WORKSPACE".', vague: 'Organize the menu.', precise: 'Add 11 px uppercase section headings with 0.08em letter spacing.', x: 15, y: 15 },
      { key: 'nav_item', term: 'Nav item', definition: 'One link in the sidebar, usually icon + text.', agent: 'Make each nav item 36 px tall with an 18 px icon and 12 px gap.', vague: 'Make items bigger.', precise: 'Nav item: height 36 px, icon 18 px, gap 12 px.', x: 25, y: 46 },
      { key: 'active_item', term: 'Active item', definition: 'The item for the page you are on, highlighted.', agent: 'Give the active item a light background and aria-current="page".', vague: 'Show the current page.', precise: 'Active item: background #ffffff14, white text, aria-current="page".', x: 25, y: 33 },
      { key: 'badge', term: 'Badge (count)', definition: 'A small number showing how many new things there are.', agent: 'Show an unread count badge on the right of "Inbox".', vague: 'Show new messages.', precise: 'Right-aligned pill badge with the unread count; hide when 0.', x: 40, y: 46 },
      { key: 'collapse_button', term: 'Collapse button', definition: 'The button that shrinks the sidebar to icons only.', agent: 'Add a collapse button at the bottom that shrinks the sidebar to 64 px icons-only and remembers the choice.', vague: 'Let me hide the sidebar.', precise: 'Collapse toggle: 240 → 64 px, saved in localStorage.', x: 25, y: 88 },
    ],
    variants: [
      { key: 'expanded', name: 'Expanded', description: 'Icons and text.' },
      { key: 'collapsed', name: 'Collapsed', description: 'Icons only, to save space.' },
    ],
  },
  {
    slug: 'pagination',
    title: 'Pagination',
    type: 'ui',
    description: 'Controls that split a long list into pages and move between them.',
    parts: [
      { key: 'previous', term: 'Previous button', definition: 'Goes back one page. Disabled on page 1.', agent: 'Disable the Previous button on the first page.', vague: 'Fix the back button.', precise: 'Set disabled on "Previous" when page === 1.', x: 15, y: 50 },
      { key: 'page_number', term: 'Page number', definition: 'A link that jumps to that page.', agent: 'Show page numbers as 36 px square buttons.', vague: 'Show the pages.', precise: 'Page buttons 36 × 36 px, 4 px gap.', x: 38, y: 50 },
      { key: 'current_page', term: 'Current page', definition: 'The page you are on, highlighted.', agent: 'Highlight the current page and set aria-current="page".', vague: 'Show which page.', precise: 'Current page: filled white, aria-current="page".', x: 50, y: 50 },
      { key: 'ellipsis', term: 'Ellipsis (…)', definition: 'Three dots that stand for hidden page numbers.', agent: 'Show the first, last and 2 pages around the current page; replace gaps with "…".', vague: 'Too many numbers.', precise: 'Show 1, current±1, last; collapse gaps into "…".', x: 64, y: 50 },
      { key: 'next', term: 'Next button', definition: 'Goes forward one page.', agent: 'Disable the Next button on the last page.', vague: 'Fix the next button.', precise: 'Set disabled on "Next" when page === totalPages.', x: 85, y: 50 },
      { key: 'summary', term: 'Results summary', definition: 'Text that says which items you are seeing.', agent: 'Show "Showing 41–50 of 213" above the pagination.', vague: 'Show how many.', precise: 'Summary text: "Showing {from}–{to} of {total}".', x: 50, y: 25 },
    ],
    variants: [
      { key: 'first', name: 'First page', description: 'Previous is disabled.' },
      { key: 'middle', name: 'Middle page', description: 'Ellipsis on both sides.' },
      { key: 'last', name: 'Last page', description: 'Next is disabled.' },
    ],
  },
  {
    slug: 'accordion',
    title: 'Accordion',
    type: 'ui',
    description: 'A stack of headings that open and close to show more content. Common for FAQs.',
    parts: [
      { key: 'header', term: 'Accordion header (trigger)', definition: 'The clickable row with the question.', agent: 'Make each header a <button> with aria-expanded, 48 px tall, full width.', vague: 'Make the questions clickable.', precise: 'Header: <button aria-expanded aria-controls>, height 48 px.', x: 30, y: 20 },
      { key: 'chevron', term: 'Chevron', definition: 'The arrow that flips when the section opens.', agent: 'Rotate the chevron 180° when the section opens.', vague: 'Add an arrow.', precise: 'Chevron rotates 0 → 180° in 200 ms.', x: 90, y: 20 },
      { key: 'panel', term: 'Accordion panel', definition: 'The hidden content that appears when opened.', agent: 'Animate the panel height when it opens and closes (200 ms), no jump.', vague: 'Make it smooth.', precise: 'Animate panel height 0 → auto over 200 ms ease-out.', x: 30, y: 40 },
      { key: 'divider', term: 'Divider', definition: 'The thin line between sections.', agent: 'Separate sections with a 1 px line.', vague: 'Separate them.', precise: '1 px border-bottom #262B33 on each item.', x: 70, y: 57 },
    ],
    variants: [
      { key: 'expanded', name: 'One open', description: 'First section is open.' },
      { key: 'collapsed', name: 'All closed', description: 'Only headers show.' },
      { key: 'multiple', name: 'Several open', description: 'More than one section can be open.' },
    ],
  },
  {
    slug: 'skeleton-loader',
    title: 'Skeleton loader',
    type: 'ui',
    description: 'Gray shapes that stand in for content while it loads, so the page does not jump.',
    parts: [
      { key: 'skeleton', term: 'Skeleton', definition: 'The gray placeholder version of the card, the same size as the real one.', agent: 'While posts load, show 3 skeleton cards with the same size as a real post card.', vague: 'Add a loading thing.', precise: 'Show 3 skeleton cards matching the post card layout while isLoading is true.', x: 8, y: 20 },
      { key: 'avatar_placeholder', term: 'Avatar placeholder', definition: 'A gray circle where the profile picture will go.', agent: 'Add a 40 px gray circle placeholder for the avatar.', vague: 'Show a circle.', precise: '40 px circle, background #1F242C.', x: 20, y: 30 },
      { key: 'text_lines', term: 'Text line placeholders', definition: 'Gray bars where lines of text will appear.', agent: 'Show 3 gray bars for text: 100%, 90% and 60% wide, 10 px tall.', vague: 'Show some lines.', precise: '3 bars (100/90/60% width), height 10 px, 8 px gap.', x: 55, y: 55 },
      { key: 'shimmer', term: 'Shimmer', definition: 'A soft light that sweeps across the shapes to show it is still loading.', agent: 'Add a left-to-right shimmer every 1.5 s; turn it off when the user prefers reduced motion.', vague: 'Make it move.', precise: 'Shimmer gradient sweep, 1500 ms loop, disabled under prefers-reduced-motion.', x: 70, y: 30, measure: '1500 ms loop' },
    ],
    variants: [
      { key: 'loading', name: 'Loading', description: 'Placeholders while waiting.' },
      { key: 'loaded', name: 'Loaded', description: 'The real content arrived, same layout.' },
    ],
  },
  {
    slug: 'carousel',
    title: 'Carousel',
    type: 'ui',
    description: 'Slides that you move through one at a time, like a photo gallery.',
    parts: [
      { key: 'viewport', term: 'Viewport', definition: 'The window that shows one slide and hides the rest.', agent: 'Make the carousel viewport 16:9 with overflow hidden and rounded 12 px corners.', vague: 'Fix the slideshow size.', precise: 'Viewport aspect-ratio 16/9, overflow hidden, radius 12 px.', x: 10, y: 12 },
      { key: 'slide', term: 'Slide', definition: 'One item in the carousel.', agent: 'Slide between items with a 300 ms horizontal transition; support swipe on touch screens.', vague: 'Make it slide.', precise: 'translateX transition 300 ms; swipe threshold 40 px.', x: 50, y: 40 },
      { key: 'arrows', term: 'Previous / next arrows', definition: 'Buttons on the sides that go to the previous or next slide.', agent: 'Add 40 px round previous/next arrow buttons on the sides with aria-labels.', vague: 'Add arrows.', precise: '40 px arrow buttons, vertically centered, aria-label "Previous slide"/"Next slide".', x: 88, y: 40 },
      { key: 'dots', term: 'Dots (pagination indicators)', definition: 'Small dots that show how many slides there are and which one is showing.', agent: 'Show one dot per slide under the carousel; the current dot is white and wider.', vague: 'Show where I am.', precise: 'Dots: 8 px, current dot 20 px wide and white; clickable.', x: 50, y: 88 },
    ],
    variants: [
      { key: 'first', name: 'First slide', description: 'Previous arrow hidden.' },
      { key: 'middle', name: 'Middle slide', description: 'Both arrows visible.' },
      { key: 'last', name: 'Last slide', description: 'Next arrow hidden.' },
    ],
  },
]
