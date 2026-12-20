// The five layers of an app, as five stops on one line, from what you see to
// where it runs. `route` is the URL (/learn/frontend); `category` is the slug in
// the database; `letter` starts every stop code (F-05); `color` is the line's
// colour and `ink` the same hue dark enough for text on white.
export const LAYERS = [
  { route: 'frontend', category: 'ui', letter: 'F', title: 'Frontend', color: '#e3412b', ink: '#b42a19', intro: 'A working shop app. Click, type, drag and switch things like you normally would, and hover any piece to see its name.' },
  { route: 'api', category: 'api', letter: 'A', title: 'API', color: '#1f5fd6', ink: '#1a4fb3', intro: 'How the app talks to the server. Press Send, try the error cases, and hover any piece of the request or response.' },
  { route: 'backend', category: 'backend', letter: 'B', title: 'Backend', color: '#118a4f', ink: '#0d6e3f', intro: 'What happens on the server. Press Run to follow a request, switch scenarios, and hover any box or arrow.' },
  { route: 'database', category: 'database', letter: 'D', title: 'Database', color: '#7a3fb0', ink: '#6a3399', intro: 'Where the data lives. Run the queries, switch between them, and hover any table, column or key.' },
  { route: 'hosting', category: 'hosting', letter: 'H', title: 'Hosting & Tools', short: 'Hosting', color: '#e9a21a', ink: '#8a5b00', on: '#14213d', intro: 'How the app gets online. Run the pipeline, try the failures, and hover any step.' },
]

// Each layer's first stop: named on arrival, so the board is never empty.
export const START_STOP = { ui: 'button:label', api: 'api-request-response:status_code', backend: 'auth-flow:middleware', database: 'users-table:primary_key', hosting: 'deployment-pipeline:ci_cd' }

// Make a line the current one: every "accent" colour follows it.
export function applyLineColors(layer) {
  if (typeof document === 'undefined' || !layer) return
  document.documentElement.style.setProperty('--layer', layer.color)
  document.documentElement.style.setProperty('--layer-ink', layer.ink)
  document.documentElement.style.setProperty('--on-layer', layer.on ?? '#ffffff')
}
