// The five layers of an app, in order from what you see to where it runs.
// `route` is the URL (/learn/frontend); `category` is the slug in the database.
export const LAYERS = [
  { route: 'frontend', category: 'ui', title: 'Frontend', intro: 'A working shop app. Click, type, drag and switch things like you normally would, and hover any piece to see its name.' },
  { route: 'api', category: 'api', title: 'API', intro: 'How the app talks to the server. Press Send, try the error cases, and hover any piece of the request or response.' },
  { route: 'backend', category: 'backend', title: 'Backend', intro: 'What happens on the server. Press Run to follow a request, switch scenarios, and hover any box or arrow.' },
  { route: 'database', category: 'database', title: 'Database', intro: 'Where the data lives. Run the queries, switch between them, and hover any table, column or key.' },
  { route: 'hosting', category: 'hosting', title: 'Hosting & Tools', intro: 'How the app gets online. Run the pipeline, try the failures, and hover any step.' },
]
