// ─────────────────────────────────────────────────────────────────────────────
// Form controls of the Shopco demo app. Each is a real, working control.
//
// Naming for the inspector:
//   data-board="slider"  on the whole component  → "Slider"
//   data-part="thumb"    on one of its parts     → "Thumb (handle)"
// The keys match server/seed-data/ui.js.
// ─────────────────────────────────────────────────────────────────────────────
import { forwardRef, useEffect, useId, useRef, useState } from 'react'
import { useGoTo, useSpot } from '../../components/inspector/index.js'

const Check = ({ className = 'size-3' }) => (
  <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
    <path d="M3 8.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

// Remembers whether something got focus from the keyboard (to show a focus ring).
function useKeyboardFocus() {
  const [on, setOn] = useState(false)
  return [on, { onFocus: (e) => setOn(e.currentTarget.matches(':focus-visible')), onBlur: () => setOn(false) }]
}

// ── Button ───────────────────────────────────────────────────────────────────
// The main button, with every part named (padding, corner radius, icon...).
export function PrimaryButton({ children, onClick, loading, icon = 'plus' }) {
  const [hasFocus, focusProps] = useKeyboardFocus()
  const focus = useSpot('button:focus_ring') || hasFocus
  return (
    <span data-board="button" className="relative inline-flex">
      <button
        type="button"
        onClick={onClick}
        disabled={loading}
        aria-busy={loading || undefined}
        {...focusProps}
        className="relative inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2 text-[15px] font-semibold text-ground outline-none transition-[transform,background-color] duration-100 hover:bg-ink-2 active:scale-[0.97] active:bg-[#0b1428] disabled:opacity-70"
      >
        <span data-part="padding" className="pointer-events-none absolute inset-y-0 left-0 w-4 rounded-l-lg" />
        <span data-part="radius" className="pointer-events-none absolute right-0 top-0 size-2.5" />
        {loading ? (
          <span data-part="icon" className="size-4 animate-spin rounded-full border-2 border-ground/30 border-t-ground" />
        ) : (
          <svg data-part="icon" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            {icon === 'plus' ? <path d="M8 3v10M3 8h10" strokeLinecap="round" /> : <path d="M3 8.5l3 3 7-7" strokeLinecap="round" />}
          </svg>
        )}
        <span data-part="label">{children}</span>
      </button>
      {focus && <span data-part="focus_ring" className="pointer-events-none absolute -inset-[4px] rounded-[12px] border-2 border-ink" />}
    </span>
  )
}

// Any other button: named as a whole "Button".
export function PlainButton({ children, className = '', ...props }) {
  return (
    <button
      type="button"
      data-board="button"
      className={`inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-2 text-[13px] font-medium text-ink-2 transition-colors hover:border-mute hover:text-ink active:scale-[0.97] ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

// ── Text input ───────────────────────────────────────────────────────────────
// Used for search boxes and for plain form fields. `validate(value)` returns
// an error message (or nothing); without it, a search box asks for 2+ letters.
export const SearchInput = forwardRef(function SearchInput(
  { value, onChange, label = 'Search', placeholder = 'Lamp, mug…', hint = 'Searches product names.', icon = true, type = 'search', validate },
  ref,
) {
  const id = useId()
  const [hasFocus, setFocused] = useState(false)
  const focused = useSpot('text-input:focus_ring') || hasFocus
  const showError = useSpot('text-input:error_message')
  const errorText = validate ? validate(value) : value.trim().length === 1 || showError ? 'Type at least 2 letters.' : null
  const error = Boolean(errorText)
  return (
    <div data-board="text-input">
      <label htmlFor={id} data-part="label" className="mb-1.5 inline-block text-[13px] font-medium text-ink">
        {label}
      </label>
      <div className="relative">
        <div data-part="field" className={`relative h-11 rounded-lg border bg-surface transition-colors ${error ? 'border-bad' : focused ? 'border-ink' : 'border-line-strong'}`}>
          {icon && (
            <svg viewBox="0 0 16 16" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="7" cy="7" r="4.5" />
              <path d="M10.5 10.5L14 14" strokeLinecap="round" />
            </svg>
          )}
          <input
            ref={ref}
            id={id}
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            aria-invalid={error || undefined}
            aria-describedby={`${id}-hint`}
            className={`h-full w-full rounded-lg bg-transparent pr-3 text-[15px] text-ink outline-none ${icon ? 'pl-9' : 'pl-3'}`}
          />
          {!value && (
            <span data-part="placeholder" className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[15px] text-mute ${icon ? 'left-9' : 'left-3'}`}>
              {placeholder}
            </span>
          )}
        </div>
        {focused && <div data-part="focus_ring" className="pointer-events-none absolute -inset-[4px] rounded-[11px] border-2 border-ink/70" />}
      </div>
      {error ? (
        <p id={`${id}-hint`} role="alert" data-part="error_message" className="mt-1.5 text-[13px] text-bad">
          {errorText}
        </p>
      ) : (
        <p id={`${id}-hint`} data-part="helper_text" className="mt-1.5 text-[13px] text-mute">
          {hint}
        </p>
      )}
    </div>
  )
})

// ── Dropdown (select) ────────────────────────────────────────────────────────
export function Dropdown({ label, options, value, onChange, placeholder }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const root = useRef(null)

  useGoTo((board, part) => {
    if (board === 'dropdown' && ['menu', 'option', 'selected'].includes(part)) setOpen(true)
  })

  // Click outside closes the menu.
  useEffect(() => {
    if (!open) return
    const close = (e) => !root.current?.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  const choose = (option) => {
    onChange(option)
    setOpen(false)
  }
  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setOpen(true)
      setActive((i) => (e.key === 'ArrowDown' ? Math.min(options.length - 1, i + 1) : Math.max(0, i - 1)))
    } else if (e.key === 'Enter' && open) {
      e.preventDefault()
      choose(options[active])
    } else if (e.key === 'Escape') setOpen(false)
  }

  return (
    <div data-board="dropdown" ref={root} className="relative">
      <p className="mb-1.5 text-[13px] font-medium text-ink">{label}</p>
      <button
        type="button"
        data-part="trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKeyDown}
        className={`flex h-11 w-full items-center justify-between rounded-lg border bg-ground px-3 text-left text-[15px] outline-none transition-colors focus-visible:border-ink ${open ? 'border-ink' : 'border-line-strong hover:border-mute'}`}
      >
        <span className={value ? 'text-ink' : 'text-mute'}>{value ?? placeholder}</span>
        <svg data-part="chevron" viewBox="0 0 16 16" className={`size-4 text-ink-2 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M4 6l4 4 4-4" />
        </svg>
      </button>
      {open && (
        <ul id={id} role="listbox" data-part="menu" data-layer="" className="absolute inset-x-0 top-[calc(100%+4px)] z-20 rounded-lg border border-line-strong bg-surface-3 p-1 shadow-[0_12px_30px_rgb(20_33_61/0.16)]">
          <li role="presentation" className="px-2.5 pb-1 pt-1.5 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink-2">
            Choose one
          </li>
          {options.map((option, i) => {
            const selected = option === value
            return (
              <li
                key={option}
                role="option"
                aria-selected={selected}
                data-part={selected ? 'selected' : 'option'}
                onClick={() => choose(option)}
                onPointerEnter={() => setActive(i)}
                className={`flex h-9 cursor-pointer items-center justify-between rounded-md px-2.5 text-[15px] ${i === active ? 'bg-ink/[0.07] text-ink' : 'text-ink-2'}`}
              >
                {option}
                {selected && <Check className="size-4 text-ink" />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

// ── Slider ───────────────────────────────────────────────────────────────────
export function PriceSlider({ value, onChange, max = 200, step = 1, label = 'Max price', format = (n) => `${n}` }) {
  const labelId = useId()
  const track = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [hasFocus, focusProps] = useKeyboardFocus()
  const focus = useSpot('slider:focus_ring') || hasFocus
  const pct = (value / max) * 100
  const clamp = (n) => Math.min(max, Math.max(0, Math.round(n / step) * step))

  const fromPointer = (clientX) => {
    const r = track.current.getBoundingClientRect()
    return clamp(((clientX - r.left) / r.width) * max)
  }
  const down = (e) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* synthetic event */
    }
    setDragging(true)
    onChange(fromPointer(e.clientX))
  }
  const move = (e) => dragging && onChange(fromPointer(e.clientX))
  const up = () => setDragging(false)
  const key = (e) => {
    const big = e.shiftKey ? 10 : 1
    const moves = { ArrowRight: big, ArrowUp: big, ArrowLeft: -big, ArrowDown: -big }
    if (e.key in moves) onChange(clamp(value + moves[e.key]))
    else if (e.key === 'Home') onChange(0)
    else if (e.key === 'End') onChange(max)
    else return
    e.preventDefault()
  }

  return (
    <div data-board="slider" className="select-none">
      <div className="flex items-baseline justify-between">
        <span id={labelId} data-part="label" className="text-[13px] font-medium text-ink">
          {label}
        </span>
        <output data-part="value_label" className="font-mono text-[13px] text-ink">
          {format(value)}
        </output>
      </div>
      <div className="relative mt-1 h-11">
        <div data-part="hit_area" className="absolute inset-0 cursor-pointer touch-none" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
        <div ref={track} data-part="track" className="pointer-events-none absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-line-strong" />
        <div data-part="fill" className="pointer-events-none absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-ink" style={{ width: `${pct}%` }} />
        <div
          role="slider"
          tabIndex={0}
          aria-labelledby={labelId}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={format(value)}
          data-part="thumb"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onKeyDown={key}
          {...focusProps}
          className="absolute top-1/2 size-5 cursor-grab touch-none rounded-full bg-ink outline-none transition-transform duration-150"
          style={{
            left: `calc(${pct}% - 10px)`,
            transform: `translateY(-50%) scale(${dragging ? 1.2 : 1})`,
            boxShadow: dragging ? '0 0 0 8px rgb(255 255 255 / 0.14), 0 2px 6px rgb(0 0 0 / .5)' : '0 2px 6px rgb(0 0 0 / .5)',
          }}
        />
        {focus && <div data-part="focus_ring" className="pointer-events-none absolute top-1/2 size-[30px] -translate-y-1/2 rounded-full border-2 border-ink" style={{ left: `calc(${pct}% - 15px)` }} />}
        {dragging && (
          <span className="pointer-events-none absolute -top-6 -translate-x-1/2 rounded bg-ink px-1.5 font-mono text-[11px] text-ground" style={{ left: `${pct}%` }}>
            {format(value)}
          </span>
        )}
      </div>
      <div data-part="ticks" className="pointer-events-none relative -mt-2.5 h-1.5">
        {[0, 25, 50, 75, 100].map((t) => (
          <span key={t} className="absolute top-0 h-1.5 w-px bg-[#9aa4b5]" style={{ left: `${t}%` }} />
        ))}
      </div>
      <div className="mt-1 flex justify-between font-mono text-[11px] text-mute">
        <span data-part="min_max">{format(0)}</span>
        <span data-part="min_max">{format(max)}</span>
      </div>
    </div>
  )
}

// ── Checkbox group with "Select all" ─────────────────────────────────────────
function Box({ state }) {
  const filled = state !== 'off'
  return (
    <span data-part="box" className={`grid size-[18px] shrink-0 place-items-center rounded border-2 transition-colors ${filled ? 'border-ink bg-ink text-ground' : 'border-mute'}`} aria-hidden="true">
      {state === 'on' && (
        <span data-part="checkmark" className="grid place-items-center">
          <Check />
        </span>
      )}
      {state === 'mixed' && <span data-part="indeterminate" className="h-0.5 w-2.5 rounded bg-ground" />}
    </span>
  )
}

export function CheckboxGroup({ legend, items, values, onChange }) {
  const count = items.filter((i) => values[i.key]).length
  const parent = count === 0 ? 'off' : count === items.length ? 'on' : 'mixed'
  const setAll = (on) => onChange(Object.fromEntries(items.map((i) => [i.key, on])))
  return (
    <fieldset data-board="checkbox">
      <legend className="mb-1 text-[13px] font-medium text-ink">{legend}</legend>
      <label className="flex h-9 cursor-pointer items-center gap-2.5">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={parent === 'on'}
          ref={(el) => {
            if (el) el.indeterminate = parent === 'mixed'
          }}
          onChange={() => setAll(parent !== 'on')}
        />
        <span className="rounded peer-focus-visible:ring-2 peer-focus-visible:ring-ink peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-ground">
          <Box state={parent} />
        </span>
        <span data-part="label" className="text-[15px] text-ink">
          Select all
        </span>
      </label>
      <div className="ml-[8px] border-l border-line pl-4">
        {items.map((item) => (
          <label key={item.key} className="flex h-9 cursor-pointer items-center gap-2.5">
            <input type="checkbox" className="peer sr-only" checked={!!values[item.key]} onChange={() => onChange({ ...values, [item.key]: !values[item.key] })} />
            <span className="rounded peer-focus-visible:ring-2 peer-focus-visible:ring-ink peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-ground">
              <Box state={values[item.key] ? 'on' : 'off'} />
            </span>
            <span data-part="label" className="text-[15px] text-ink-2">
              {item.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

// ── Radio buttons ────────────────────────────────────────────────────────────
export function RadioGroup({ legend, options, value, onChange }) {
  const name = useId()
  return (
    <fieldset data-board="radio-buttons">
      <legend data-part="group_label" className="mb-1 text-[13px] font-medium text-ink">
        {legend}
      </legend>
      {options.map((o) => {
        const on = o.value === value
        return (
          <label key={o.value} className="flex h-9 cursor-pointer items-center gap-2.5">
            <input type="radio" name={name} value={o.value} checked={on} onChange={() => onChange(o.value)} className="peer sr-only" />
            <span
              data-part="radio"
              className={`grid size-[18px] place-items-center rounded-full border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ink peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-ground ${on ? 'border-ink' : 'border-mute'}`}
              aria-hidden="true"
            >
              {on && <span data-part="dot" className="size-2 rounded-full bg-ink" />}
            </span>
            <span data-part="option_label" className={`text-[15px] ${on ? 'text-ink' : 'text-ink-2'}`}>
              {o.label}
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}

// ── Toggle switch ────────────────────────────────────────────────────────────
export function Toggle({ label, hint, on, onChange }) {
  const id = useId()
  return (
    <div data-board="toggle" className="flex items-center justify-between gap-3">
      <div>
        <p id={id} data-part="label" className="text-[15px] text-ink">
          {label}
        </p>
        {hint && <p className="text-[13px] text-mute">{hint}</p>}
      </div>
      <div className="flex items-center gap-2">
        <span data-part="state_text" className="w-6 text-right font-mono text-[13px] text-ink-2">
          {on ? 'On' : 'Off'}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-labelledby={id}
          onClick={() => onChange(!on)}
          data-part="track"
          className={`relative h-6 w-11 shrink-0 rounded-full outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-ground ${on ? 'bg-ink' : 'bg-line-strong'}`}
        >
          <span data-part="knob" className={`absolute top-[3px] size-[18px] rounded-full shadow transition-[left,background-color] duration-150 ease-out ${on ? 'left-[23px] bg-ground' : 'left-[3px] bg-ink'}`} />
        </button>
      </div>
    </div>
  )
}

// ── Tooltip ──────────────────────────────────────────────────────────────────
export function HelpTooltip({ text, shortcut }) {
  const id = useId()
  const [hovered, setOpen] = useState(false)
  const open = useSpot('tooltip:bubble', 'tooltip:arrow', 'tooltip:shortcut') || hovered
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])
  const show = () => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(true), 300) // 300 ms delay
  }
  const hide = () => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(false), 200) // a short grace period to reach the bubble
  }
  return (
    <span data-board="tooltip" className="relative inline-flex" onPointerEnter={show} onPointerLeave={hide} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button
        type="button"
        data-part="trigger"
        aria-label="Search help"
        aria-describedby={open ? id : undefined}
        onFocus={show}
        onBlur={hide}
        className="grid size-6 place-items-center rounded-full border border-line-strong font-mono text-[13px] text-ink-2 outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-ink"
      >
        ?
      </button>
      {open && (
        <span id={id} role="tooltip" data-layer="" className="absolute bottom-[calc(100%+10px)] left-1/2 z-20 -translate-x-1/2 after:absolute after:inset-x-0 after:top-full after:h-[10px]">
          <span data-part="bubble" className="flex items-center gap-2 whitespace-nowrap rounded-md bg-ink px-2.5 py-1.5 text-[13px] font-medium text-ground">
            {text}
            <kbd data-part="shortcut" className="rounded border border-ground/20 bg-ground/5 px-1 font-mono text-[11px]">
              {shortcut}
            </kbd>
          </span>
          <span data-part="arrow" className="absolute -bottom-1 left-1/2 size-2.5 -translate-x-1/2 rotate-45 bg-ink" aria-hidden="true" />
        </span>
      )}
    </span>
  )
}
