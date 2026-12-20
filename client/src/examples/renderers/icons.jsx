// Small line icons for diagram nodes. 16 × 16, drawn with the text colour.
const P = {
  browser: <><rect x="1.5" y="2.5" width="13" height="11" rx="1.5" /><path d="M1.5 5.5h13M4 4h.01M6 4h.01" /></>,
  phone: <><rect x="4" y="1.5" width="8" height="13" rx="1.5" /><path d="M7 12.5h2" /></>,
  server: <><rect x="2" y="2" width="12" height="5" rx="1" /><rect x="2" y="9" width="12" height="5" rx="1" /><path d="M4.5 4.5h.01M4.5 11.5h.01" /></>,
  database: <><ellipse cx="8" cy="3.5" rx="5.5" ry="2" /><path d="M2.5 3.5v9c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2v-9M2.5 8c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2" /></>,
  key: <><circle cx="5" cy="10.5" r="3" /><path d="M7.2 8.3L13.5 2M11 4.5l2 2M9.5 6l1.5 1.5" /></>,
  shield: <><path d="M8 1.5l5.5 2v4.2c0 3.2-2.3 5.6-5.5 6.8-3.2-1.2-5.5-3.6-5.5-6.8V3.5z" /><path d="M5.5 8l1.8 1.8L10.8 6" /></>,
  lock: <><rect x="3" y="7" width="10" height="7.5" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 015 0v2" /></>,
  clock: <><circle cx="8" cy="8" r="6.5" /><path d="M8 4.5V8l2.5 1.5" /></>,
  queue: <><rect x="1.5" y="4.5" width="3.5" height="7" rx=".8" /><rect x="6.25" y="4.5" width="3.5" height="7" rx=".8" /><rect x="11" y="4.5" width="3.5" height="7" rx=".8" /></>,
  bolt: <path d="M9 1.5L3.5 9H8l-1 5.5L12.5 7H8z" />,
  gear: <><circle cx="8" cy="8" r="2.2" /><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4" /></>,
  file: <><path d="M3.5 1.5h6l3 3v10h-9z" /><path d="M9.5 1.5v3h3M5.5 8h5M5.5 10.5h5" /></>,
  globe: <><circle cx="8" cy="8" r="6.5" /><path d="M1.5 8h13M8 1.5c2 2 2.8 4.2 2.8 6.5S10 12.5 8 14.5C6 12.5 5.2 10.3 5.2 8S6 3.5 8 1.5z" /></>,
  cloud: <path d="M4.5 12.5h7a3 3 0 00.4-6A4 4 0 004.3 6a3.3 3.3 0 00.2 6.5z" />,
  mail: <><rect x="1.5" y="3.5" width="13" height="9" rx="1.2" /><path d="M2 4l6 4.5L14 4" /></>,
  log: <path d="M2.5 3.5h11M2.5 6.5h8M2.5 9.5h11M2.5 12.5h6" />,
  user: <><circle cx="8" cy="5" r="2.8" /><path d="M2.5 14c.6-2.8 2.8-4.2 5.5-4.2s4.9 1.4 5.5 4.2" /></>,
  code: <path d="M5.5 4L1.5 8l4 4M10.5 4l4 4-4 4" />,
  card: <><rect x="1.5" y="3.5" width="13" height="9" rx="1.2" /><path d="M1.5 6.5h13M4 10h3" /></>,
  branch: <><circle cx="4.5" cy="3.5" r="1.6" /><circle cx="4.5" cy="12.5" r="1.6" /><circle cx="11.5" cy="5.5" r="1.6" /><path d="M4.5 5.1v5.8M11.5 7.1c0 2.5-3 3-6.4 4.3" /></>,
  check: <><circle cx="8" cy="8" r="6.5" /><path d="M5 8.2l2 2 4-4.4" /></>,
}

export default function Icon({ name, className = 'size-4' }) {
  const path = P[name]
  if (!path) return null
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {path}
    </svg>
  )
}
