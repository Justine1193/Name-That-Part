// ─────────────────────────────────────────────────────────────────────────────
// Stage — shows an example drawn at a fixed size (e.g. 480 × 300) scaled to
// fit the space available. Because the whole drawing is scaled as one piece,
// a hotspot at "62% from the left" is always on the same spot of the drawing.
// ─────────────────────────────────────────────────────────────────────────────
import { useLayoutEffect, useRef, useState } from 'react'

export default function Stage({ width, height, maxScale = 1.3, artboardRef, children, inert = false, className = '' }) {
  const outerRef = useRef(null)
  const [scale, setScale] = useState(null)

  useLayoutEffect(() => {
    const el = outerRef.current
    const update = () => {
      const available = el.clientWidth
      if (available > 0) setScale(Math.min(maxScale, available / width))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [width, maxScale])

  const s = scale ?? 1
  return (
    <div ref={outerRef} className={`w-full min-w-0 ${className}`}>
      <div className="relative mx-auto" style={{ width: width * s, height: height * s }}>
        <div
          ref={artboardRef}
          data-artboard=""
          inert={inert || undefined}
          className="absolute left-0 top-0 origin-top-left"
          style={{ width, height, transform: `scale(${s})`, visibility: scale === null ? 'hidden' : undefined }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
