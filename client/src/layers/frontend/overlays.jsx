// Things that appear on top of the app: the modal (dialog) and the toast.
import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CATEGORIES } from './data.js'

// ── Dialog: the reusable modal frame ─────────────────────────────────────────
// overlay + dialog + title + close button + body + actions. Escape closes it,
// and focus goes to `focusRef` (or the dialog) when it opens.
export function Dialog({ open, onClose, title, children, actions, onSubmit, focusRef, width = 420 }) {
  const titleId = useId()
  const boxRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const id = setTimeout(() => (focusRef?.current ?? boxRef.current)?.focus(), 50)
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(id)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose, focusRef])

  const Box = onSubmit ? motion.form : motion.div
  return (
    <AnimatePresence>
      {open && (
        <motion.div data-board="modal" data-layer="" className="absolute inset-0 z-30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
          <div data-part="overlay" className="absolute inset-0 bg-ink/45" onClick={onClose} />
          <div className="pointer-events-none absolute inset-0">
            <Box
              ref={boxRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              data-part="dialog"
              onSubmit={onSubmit}
              className="pointer-events-auto sticky top-[18vh] mx-auto mt-24 rounded-xl border-2 border-ink bg-surface p-5 shadow-[0_18px_40px_rgb(20_33_61/0.25)] outline-none"
              style={{ width: `min(${width}px, calc(100% - 2rem))` }}
              initial={{ scale: 0.96, y: 8 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ duration: 0.16 }}
            >
              <div className="flex items-start justify-between gap-3">
                <h2 id={titleId} data-part="title" className="text-[20px] font-extrabold text-ink">
                  {title}
                </h2>
                <button type="button" data-part="close_button" aria-label="Close" onClick={onClose} className="-mr-2 -mt-1 grid size-8 place-items-center rounded-md text-mute hover:bg-ink/5 hover:text-ink">
                  <svg viewBox="0 0 16 16" className="size-4" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
                </button>
              </div>
              <div data-part="body" className="mt-3">
                {children}
              </div>
              <div data-part="actions" className="mt-5 flex justify-end gap-2">
                {actions}
              </div>
            </Box>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export const dialogButton = {
  secondary: 'rounded-md border border-line-strong px-3 py-1.5 text-[13px] font-semibold text-ink-2 hover:border-ink hover:text-ink',
  primary: 'rounded-md bg-ink px-3 py-1.5 text-[13px] font-semibold text-surface hover:bg-ink-2 disabled:opacity-40',
}

// ── Modal: "Add product" ─────────────────────────────────────────────────────
export function AddProductModal({ open, onClose, onSave }) {
  const nameRef = useRef(null)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('25')
  const [category, setCategory] = useState(CATEGORIES[0])

  useEffect(() => {
    if (open) setName('')
  }, [open])

  const valid = name.trim().length >= 2 && Number(price) > 0
  const save = (e) => {
    e.preventDefault()
    if (valid) onSave({ name: name.trim(), price: Math.round(Number(price)), category })
  }

  const field = 'h-10 w-full min-w-0 rounded-lg border border-line-strong bg-surface px-3 text-[15px] text-ink placeholder:text-mute focus:border-ink focus:outline-none'
  return (
    <Dialog
      open={open}
      onClose={onClose}
      onSubmit={save}
      focusRef={nameRef}
      title="Add product"
      actions={
        <>
          <button type="button" data-board="button" onClick={onClose} className={dialogButton.secondary}>
            Cancel
          </button>
          <button type="submit" data-board="button" disabled={!valid} className={dialogButton.primary}>
            Save product
          </button>
        </>
      }
    >
      <div className="grid gap-3">
        <label data-board="text-input" className="grid min-w-0 gap-1 text-[13px] text-ink-2">
          Name
          <input ref={nameRef} value={name} onChange={(e) => setName(e.target.value)} placeholder="Bamboo pen holder" className={field} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label data-board="text-input" className="grid min-w-0 gap-1 text-[13px] text-ink-2">
            Price ($)
            <input type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} className={`${field} font-mono`} />
          </label>
          <label data-board="dropdown" className="grid min-w-0 gap-1 text-[13px] text-ink-2">
            Category
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${field} px-2`}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </Dialog>
  )
}

// ── Toast ────────────────────────────────────────────────────────────────────
// toast = { id, kind: 'success' | 'info', message, undo?: () => void, hold? }
// hold: stay until dismissed (used when someone asked to see the toast)
const DURATION = 4000

export function Toast({ toast, onDismiss }) {
  const [paused, setPaused] = useState(false)
  const remaining = useRef(DURATION)
  const shownId = useRef(null)

  // Count down, but pause while the mouse is on the toast.
  useEffect(() => {
    if (!toast) return
    if (shownId.current !== toast.id) {
      shownId.current = toast.id // a new toast: full time again
      remaining.current = DURATION
    }
    if (paused || toast.hold) return
    const startedAt = performance.now()
    const id = setTimeout(onDismiss, remaining.current)
    return () => {
      clearTimeout(id)
      remaining.current = Math.max(0, remaining.current - (performance.now() - startedAt))
    }
  }, [toast, paused]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setPaused(false), [toast?.id])

  return (
    <div className="pointer-events-none sticky bottom-24 z-30 flex justify-end px-4 pb-4 xl:bottom-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            data-board="toast"
            data-layer=""
            className="pointer-events-auto w-[min(340px,100%)] overflow-hidden rounded-lg border border-line-strong bg-surface-3 shadow-[0_12px_30px_rgb(20_33_61/0.16)]"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
          >
            <div data-part="toast" className="flex items-center gap-3 px-3.5 py-3">
              <svg data-part="icon" viewBox="0 0 16 16" className={`size-[18px] shrink-0 ${toast.kind === 'success' ? 'text-ok' : 'text-shop'}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                {toast.kind === 'success' ? <path d="M3 8.5l3 3 7-7" /> : <><circle cx="8" cy="8" r="6.5" /><path d="M8 7v4.5M8 4.5h.01" /></>}
              </svg>
              <p data-part="message" className="flex-1 text-[15px] text-ink">
                {toast.message}
              </p>
              {toast.undo && (
                <button
                  type="button"
                  data-part="action"
                  onClick={() => {
                    toast.undo()
                    onDismiss()
                  }}
                  className="rounded px-1.5 py-0.5 text-[13px] font-extrabold text-shop underline underline-offset-2 hover:bg-shop/10"
                >
                  Undo
                </button>
              )}
              <button type="button" data-part="close" aria-label="Dismiss" onClick={onDismiss} className="grid size-6 place-items-center rounded text-mute hover:bg-ink/5 hover:text-ink">
                <svg viewBox="0 0 16 16" className="size-3.5" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
              </button>
            </div>
            <div data-part="timer" className="h-[3px] bg-line">
              <div
                key={toast.id}
                className={`h-full ${toast.kind === 'success' ? 'bg-ok' : 'bg-shop'}`}
                style={{ animation: `toast-timer ${DURATION}ms linear forwards`, animationPlayState: paused || toast.hold ? 'paused' : 'running' }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
