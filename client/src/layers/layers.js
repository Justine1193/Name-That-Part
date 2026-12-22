// The layers of an app, as stops on one line, from how it should look
// (Design) to where it runs (Hosting). `route` is the URL (/learn/frontend); `category` is the slug in
// the database; `letter` starts every stop code (F-05); `color` is the line's
// colour and `ink` the same hue dark enough for text on white.
export const LAYERS = [
  { route: 'design', category: 'design', letter: 'V', title: 'Design', color: '#c42e7a', ink: '#a01f60', intro: 'Shopco’s website and how it moves. Point at any section or effect to learn its name and how to ask for it.' },
  { route: 'frontend', category: 'ui', letter: 'F', title: 'Frontend', color: '#e3412b', ink: '#b42a19', intro: 'A working shop app. Use it like a real one, and point at any piece to learn its name.' },
  { route: 'api', category: 'api', letter: 'A', title: 'API', color: '#1f5fd6', ink: '#1a4fb3', intro: 'How the app asks the server for data. Press Send, then point at any piece.' },
  { route: 'backend', category: 'backend', letter: 'B', title: 'Backend', color: '#118a4f', ink: '#0d6e3f', intro: 'What happens on the server. Press Run, then point at any box or arrow.' },
  { route: 'database', category: 'database', letter: 'D', title: 'Database', color: '#7a3fb0', ink: '#6a3399', intro: 'Where the data lives. Run a query, then point at any table, column or key.' },
  { route: 'hosting', category: 'hosting', letter: 'H', title: 'Hosting & Tools', short: 'Hosting', color: '#e9a21a', ink: '#8a5b00', on: '#14213d', intro: 'How the app gets online. Run the pipeline, then point at any step.' },
]

// Layers whose boards are split into tabs. `featured` is shown first, above
// the tabs, as the board to start with.
export const LAYER_GROUPS = {
  database: {
    featured: 'sql-vs-nosql',
    tabs: [
      { id: 'sql', label: 'SQL', icon: 'table', intro: 'Tables of rows and columns, linked by keys. PostgreSQL, MySQL, SQLite.', boards: ['users-table', 'relationships', 'crud', 'migration', 'seed-data'] },
      { id: 'nosql', label: 'NoSQL', icon: 'braces', intro: 'Documents and key-value pairs, with no fixed columns. MongoDB, Firestore, Redis.', boards: ['document-database', 'key-value-store'] },
    ],
  },
}

// Each layer's first stop: named on arrival, so the board is never empty.
export const START_STOP = { design: 'hero:headline', ui: 'button:label', api: 'api-request-response:status_code', backend: 'auth-flow:middleware', database: 'sql-vs-nosql:sql_database', hosting: 'deployment-pipeline:ci_cd' }

// The address of one part: /learn/frontend?at=slider.thumb
export const termLink = (layer, id) => `/learn/${layer?.route ?? 'frontend'}?at=${id.replace(':', '.')}`

// Make a line the current one: every "accent" colour follows it.
export function applyLineColors(layer) {
  if (typeof document === 'undefined' || !layer) return
  document.documentElement.style.setProperty('--layer', layer.color)
  document.documentElement.style.setProperty('--layer-ink', layer.ink)
  document.documentElement.style.setProperty('--on-layer', layer.on ?? '#ffffff')
}
