# Adding a new board

All learning content lives in `server/seed-data/`, one file per category:

```
server/seed-data/
  ui.js         Frontend boards  (parts of the Shopco app)
  api.js        API boards       (request/response panel, data only)
  backend.js    Backend boards   (flow diagram, data only)
  database.js   Database boards  (tables + query, data only)
  hosting.js    Hosting boards   (flow diagram, data only)
```

Each file exports an **array of board objects**. To add a board you add one
object to the right array, then run:

```powershell
npm run db:check   # finds mistakes, tells you exactly where
npm run db:seed    # puts it in the database
```

Refresh the website: API, Backend, Database and Hosting boards appear as a new
live panel on their layer screen, and every part can be hovered and is in the
quizzes. Nothing else to wire up. (Frontend terms need one attribute in the
app, see Example 3.)

---

## The fields

```js
{
  slug: 'load-balancer',          // URL: /boards/load-balancer (lowercase-with-dashes)
  title: 'Load balancer',
  type: 'backend',                // ui | api | backend | database | hosting
  difficulty: 'intermediate',     // beginner | intermediate | advanced (optional)
  featured: false,                // true = a "full" reference board (optional)
  description: 'One sentence in plain English.',
  example: { ... },               // what to draw (not needed for UI boards)
  parts: [ ... ],                 // the words to learn (at least one)
  variants: [ ... ],              // other states (optional, but recommended)
  flows: [ ... ],                 // a mini step-by-step diagram (optional)
}
```

### A part

```js
{
  key: 'health_check',            // lowercase_with_underscores, unique on this board
  term: 'Health check',           // the word to learn
  definition: 'A tiny request the balancer sends to each server to see if it is alive.',
  agent: 'Add GET /health that returns 200 when the database answers, and 503 when it does not.',
  vague: 'Make sure the servers are OK.',
  precise: 'Balancer checks GET /health every 10 s; remove a server after 3 failures.',
  measure: 'every 10 s',          // optional measurement/spec label
}
```

How the name is found: the live screen marks elements with `data-part="<key>"`
inside an element with `data-board="<board slug>"`. Hovering that element shows
this part. (Old seed files may still have `x` and `y`; they are optional and unused.)

Writing tips: one-line definitions, no jargon you have not defined, and make the
**precise** example contain a name, a place and a number.

### A variant

```js
{ key: 'server_down', name: 'One server down', description: 'Traffic skips the broken server.' }
```

Variants become the "Try:" buttons above a panel; the first one is shown first.
For data-only boards, each variant key needs a matching entry in
`example.cases` (see below).

### A flow

```js
{
  title: 'One request through the balancer',
  steps: [
    { label: 'Browser', detail: 'GET /', ms: 0 },
    { label: 'Load balancer', detail: 'Picks server 2', ms: 1 },
    { label: 'Server 2', detail: 'Builds the page', ms: 80 },
  ],
}
```

---

## Example 1: a Backend board (data only)

Backend and Hosting boards are drawn by `FlowDiagram`. Coordinates are pixels on
a drawing of `size: [width, height]`; node `x`/`y` are the **center** of the box.
Add this object to the array in `server/seed-data/backend.js`:

```js
{
  slug: 'load-balancer',
  title: 'Load balancer',
  type: 'backend',
  difficulty: 'intermediate',
  description: 'Spreads incoming requests across several servers so no single one is overloaded.',
  example: {
    size: [760, 320],
    runLabel: 'Send request',
    nodes: [
      { id: 'client', label: 'Browser', x: 100, y: 160, icon: 'browser' },
      { id: 'load_balancer', label: 'Load balancer', sub: 'round robin', x: 330, y: 160, w: 140, icon: 'gear' },
      { id: 's1', label: 'Server 1', x: 620, y: 70, icon: 'server' },
      { id: 's2', label: 'Server 2', x: 620, y: 160, icon: 'server' },
      { id: 's3', label: 'Server 3', x: 620, y: 250, icon: 'server' },
    ],
    edges: [
      { id: 'e1', from: 'client', to: 'load_balancer', label: 'GET /' },
      { id: 'to1', from: 'load_balancer', to: 's1' },
      { id: 'to2', from: 'load_balancer', to: 's2' },
      { id: 'to3', from: 'load_balancer', to: 's3' },
    ],
    notes: [{ id: 'health_check', text: 'GET /health every 10 s', x: 330, y: 260, mono: true }],
    cases: {
      normal: { path: ['e1', 'to2'], message: 'Sent to server 2 (its turn)', tone: 'ok' },
      server_down: {
        path: ['e1', 'to3'], tone: 'warn', message: 'Server 2 failed its health check, so it is skipped',
        patch: { s2: { sub: 'unhealthy' } },
      },
    },
  },
  parts: [
    { key: 'load_balancer', term: 'Load balancer', definition: 'Sits in front of your servers and hands each request to one of them.', agent: 'Put a load balancer in front of the 3 app servers using round robin.', vague: 'Handle more traffic.', precise: 'Add a load balancer (round robin) in front of app-1, app-2 and app-3.' },
    { key: 'health_check', term: 'Health check', definition: 'A tiny request the balancer sends to each server to see if it is alive.', agent: 'Add GET /health that returns 200 when the database answers, and 503 when it does not.', vague: 'Make sure the servers are OK.', precise: 'Balancer checks GET /health every 10 s; remove a server after 3 failures.', measure: 'every 10 s' },
  ],
  variants: [
    { key: 'normal', name: 'All healthy', description: 'Requests take turns.' },
    { key: 'server_down', name: 'One server down', description: 'Traffic skips the broken server.' },
  ],
},
```

Things to know:

- A shape is connected to a part by its `id`, or by `part: 'some_key'` if the ids differ.
- `path` lists the arrows the request travels, in order (the Run button animates them).
- `fail: 'node_id'` paints that node red. `tone` is `ok`, `warn` or `error`.
- `patch` changes any node, edge or note for that variant (`label`, `sub`, `text`, `hidden: false`).
- `curve: 80` bends an arrow (use a negative number to bend it the other way).
- Groups (`groups: [{ id, label, x, y, w, h }]`) draw dashed areas; their `x`/`y` are the top-left corner.
- Icons: browser, phone, server, database, key, shield, lock, clock, queue, bolt,
  gear, file, globe, cloud, mail, log, user, code, card, branch, check.

## Example 2: API and Database boards (data only)

Copy a board from `api.js` or `database.js` and change it. Their renderers tag
common parts automatically:

- **API** (`ApiPanel`): `method`, `url`, `endpoint`, `path_param`, `query_param`,
  `header`, `auth_token`, `rate_limit`, `retry_after`, `request_body`, `send`,
  `status_code`, `response_time`, `response_body`, `json`. Each variant key needs
  an entry in `example.cases` with a `response` (and optionally a changed `request`).
- **Database** (`TableQuery`): `primary_key`, `foreign_key`, `index` (from column
  flags `pk`, `fk`, `index`), `null_value`, `result`. Use `part` on tables,
  columns, `rowPart`, `typesPart`, `code` and `chips` for anything else. Cases can
  `highlight` rows/columns, `addRows`, `addColumns` and `setCells`.

## Example 3: a Frontend term (data + one attribute)

Frontend parts live inside the working Shopco app
(`client/src/layers/frontend/`). Say you want to teach "Badge" on the sidebar's
unread count. It already exists as a part of the sidebar board; for something new:

1. **Add the data** to `server/seed-data/ui.js`: either a new part on an existing
   board, or a whole new board object (same fields as above, no `example`).

   ```js
   { key: 'avatar', term: 'Avatar', definition: 'A small picture of the user.',
     agent: 'Show a 32 px round avatar with the user\'s initials when there is no photo.',
     vague: 'Add a profile thing.', precise: '32 px circle avatar, initials fallback, top-right of the navbar.' },
   ```
2. **Name the element** in the app. Put `data-part` on it, inside the element
   that has the board's `data-board` (here the navbar in `navigation.jsx`):

   ```jsx
   <header data-board="navbar">
     ...
     <span data-part="avatar" className="grid size-8 place-items-center rounded-full bg-ink-700">AC</span>
   </header>
   ```

   For a brand-new component, give its outer element `data-board="<slug>"`.
   For something that pops up over the page (like a menu), also add
   `data-layer=""` to its outer element so things underneath are ignored.
3. `npm run db:seed`, refresh, and hover it.
4. `npm run ext:build` so the browser extension uses the new words too.

## Checklist

- [ ] `npm run db:check` says the seed data looks good
- [ ] `npm run db:seed` lists your board with a ✓
- [ ] Hovering each part shows its name (try every "Try:" scenario)
- [ ] The tooltip text reads well out loud to a beginner
- [ ] For a Frontend board: `npm run ext:build`, then reload the extension

## Make sure the search can show it

The search and shared links find a new part by themselves when it is on the
screen or in one of the board's scenarios. If a Frontend part only appears
after opening something (like a menu), open it in a `useGoTo(...)` call: see
`FrontendApp.jsx` for examples. Then try `/learn/<layer>?at=<board>.<part_key>`.
