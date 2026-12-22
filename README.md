# Name That Part

**Know the name. Give the exact instruction.**

Name That Part teaches the vocabulary of building an app, from the button on the
screen to the database behind it. Each layer of an app is **one live screen**:

- **Design**: Shopco's own landing page. Every section (hero, social proof,
  features, pricing, FAQ, final CTA) and the invisible layout (container,
  section padding, grid, gutters, the fold) has a name and a ready prompt.
  "Layout guides" shows the invisible structure.
- **Frontend**: a working shop admin app ("Shopco") that contains every UI part:
  navbar, sidebar, tabs, buttons, text input, dropdown, slider, checkboxes,
  radio buttons, toggle, tooltip, pagination, carousel, skeleton loader,
  accordion, modal and toast. You really use it: filters filter, search
  searches, the modal adds a product, the toast can undo it.
- **API, Backend, Database, Hosting & Tools**: working panels for every topic
  (press Send / Run, switch scenarios).

**Hover anything** (or Tab to it, or tap it on a phone) and an orange outline
shows its name. The panel next to it explains it in plain English, gives a
ready-to-copy **"Tell your agent"** instruction, and a **vague vs precise**
example. "Show all names" labels every part of the component you are on.

**Find a word.** Press **/** (or the button at the top) and type a name, or
describe it: "three lines menu" finds *Hamburger menu*. Choosing a result opens
its live screen, opens whatever it needs (a menu, the modal) and points at it.

**Find it.** The other way round: you get a name and click the right piece.
There is also a Quiz. Each layer's line fills up as you find its names. No
accounts: scores and found names stay in your browser.

**Browser extension.** The same hover signs work on any website: see
[extension/README.md](extension/README.md) to install it in Chrome or Edge.

---

## 1. Setup

You need **Node.js 20+** (you have 22) and **PostgreSQL**.

### Step 1: install packages

```powershell
npm install
```

This installs the client and the server at once (they are npm "workspaces"),
and generates the Prisma database client.

### Step 2: get a PostgreSQL database

Pick **one**:

**A. You already have PostgreSQL installed** (for example PostgreSQL 18 on Windows).
Create an empty database called `name_that_part`, either in pgAdmin
(right-click *Databases → Create → Database*) or in a terminal:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -U postgres name_that_part
```

**B. Use Docker** (no install needed, Docker Desktop must be running):

```powershell
npm run db:up
```

### Step 3: tell the server where the database is

Copy `server/.env.example` to `server/.env`, then edit `DATABASE_URL`:

```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/name_that_part?schema=public"
```

Use the password you chose when you installed PostgreSQL. (With Docker, the
password is `postgres`, so the example value works as it is.)

### Step 4: create the tables and fill them

```powershell
npm run setup
```

That runs the **migration** (creates the tables) and the **seed** (adds every
category, board, part, variant and flow). It is safe to run again.

### Step 5: start everything

```powershell
npm run dev
```

- Website: <http://localhost:5173>
- API: <http://localhost:4000/api/health>

Stop with `Ctrl + C`.

### All commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the API (port 4000) and the website (port 5173) together |
| `npm run setup` | Applies migrations, then seeds the database |
| `npm run db:seed` | Re-loads all boards from `server/seed-data/` |
| `npm run db:check` | Checks the seed data for mistakes without touching the database |
| `npm run db:migrate` | After you change `schema.prisma`: creates and applies a new migration |
| `npm run db:reset` | Deletes everything, re-creates the tables, re-seeds |
| `npm run db:up` | Starts PostgreSQL in Docker |
| `npm run build` | Builds the website for production into `client/dist` |
| `npm start` | Runs the API; with `NODE_ENV=production` it also serves `client/dist` |
| `npm run ext:build` | Copies the Frontend terms into the browser extension (run after changing `server/seed-data/ui.js`) |

---

## 2. How it works (the architecture, simply)

```
 ┌────────────── your browser ──────────────┐
 │  React app (client/)                     │
 │   pages → api.js → fetch('/api/boards')  │
 └───────────────────┬──────────────────────┘
                     │ HTTP GET, JSON comes back
                     ▼
 ┌────────────── API server (server/) ──────┐
 │  Express: request id → log → helmet →    │
 │  CORS → read-only check → rate limit →   │
 │  route (e.g. routes/boards.js)           │
 │        │  prisma.board.findMany(...)     │
 └────────┼─────────────────────────────────┘
          │ SQL, written for us by Prisma
          ▼
 ┌────────────── PostgreSQL ────────────────┐
 │  categories, boards, parts, variants,    │
 │  flows (filled by the seed script)       │
 └──────────────────────────────────────────┘
```

**How the frontend calls the API.** Every request goes through one file,
`client/src/api.js`. A layer page calls `api.layer('ui')`, which runs
`fetch('/api/categories/ui')` and gets back every board and part of that layer
(the "dictionary" of names). While developing, Vite's **proxy**
(`client/vite.config.js`) forwards anything starting with `/api` to the Express
server on port 4000, so the browser thinks it is one website. The small hook
`useApi()` (`client/src/lib/useApi.js`) tracks loading, errors and caching.

**How the API talks to the database.** Express matches the URL to a **route**
(`server/src/routes/*.js`). The route checks the input with **zod** (400 if
wrong), then asks **Prisma** for data, for example
`prisma.board.findUnique({ where: { slug }, include: { parts: true } })`.
Prisma turns that into SQL, PostgreSQL runs it, and the route sends the result
back as JSON: `{ "data": ... }`. Errors always look like
`{ "error": { "code", "message", "requestId" } }`.

**Where the tables come from.** `server/prisma/schema.prisma` describes the
tables. A **migration** (`server/prisma/migrations/`) is the SQL that creates
them. The **seed** script (`server/prisma/seed.js`) reads the content in
`server/seed-data/*.js` and writes it into the tables.

### The API (read-only)

| Endpoint | Returns |
| --- | --- |
| `GET /api/health` | `{ status, database, dbLatencyMs }`, 503 if the database is down |
| `GET /api/categories` | The 6 categories with board and part counts |
| `GET /api/categories/:slug` | One whole layer: the category with all its boards, parts, variants and flows |
| `GET /api/terms` | Every name and its meaning, for the search box |
| `GET /api/boards?search=&category=` | Board list (search matches titles, descriptions and part terms) |
| `GET /api/boards/:slug` | One board with its parts, variants and flows; 404 if unknown |
| `GET /api/quiz?board=slug` | Quiz questions generated from parts (also `?category=ui`, `&limit=1–30`) |

Included: **CORS** (only `CLIENT_ORIGIN` may call it from a browser),
**validation** (zod; bad input → 400 with details), **rate limiting**
(`RATE_LIMIT_PER_MINUTE`, then 429), **security headers** (helmet), a
**read-only guard** (anything but GET → 405), request ids and one log line per
request.

### The data model

```
categories 1 ──< boards 1 ──< parts      (term, definition, tell_your_agent,
                         │                 vague_example, precise_example,
                         │                 x, y, measurement_label)
                         ├──< variants   (name, state_key, description)
                         └──< flows      (title, steps_json)
```

`boards.example_json` holds the data a generic renderer draws (request/response,
diagram nodes, tables). Quiz questions are not stored: the API builds them from
the parts table every time.

---

## 3. How "hover to see the name" works

```
client/src/
  pages/LayerPage.jsx          /learn/:layer — loads the layer's terms, shows the screen + panel
  layers/layers.js             the five layers (route, database slug, intro text)
  layers/frontend/             the Shopco app: FrontendApp.jsx + controls, navigation,
                               content (carousel, products, accordion), overlays (modal, toast)
  layers/SystemScreen.jsx      API/Backend/Database/Hosting: one live panel per board
  examples/renderers/          ApiPanel, FlowDiagram, TableQuery (draw panels from data)
  components/inspector/        Inspector.jsx (the hover engine) + DetailsPanel.jsx + GamePanel.jsx ("Find it")
  components/layout/FindWord.jsx   the search box; lib/search.js finds and ranks the words
  pages/QuizPage.jsx           quizzes built by the API from the parts table
```

1. Anything on screen is named with two attributes:
   `data-board="slider"` on a whole component and `data-part="thumb"` on a part
   inside it. Together they mean "slider:thumb", which matches a row in the
   `parts` table (board `slider`, part_key `thumb`).
2. When the mouse moves, `Inspector.jsx` collects every named element under the
   pointer and picks the **smallest** one, the most specific part. It measures
   boxes instead of trusting the element you clicked, so invisible things
   (a 44 px hit area) and thin things (a 4 px track) can still be named.
3. Popups (tooltip, dropdown menu, modal, toast) carry `data-layer`. When the
   pointer is over one, only its parts count; what is hidden underneath is ignored.
4. An orange outline + name tag is drawn on top, and `DetailsPanel` shows the
   definition, the copy-ready instruction and vague vs precise. Press **P** to
   pin it. Keyboard users get the same by tabbing to a control.

5. **Links to one part**: `/learn/frontend?at=slider.thumb` opens a layer and
   points at that part ("Copy link" on the card makes one). `goTo()` in
   `Inspector.jsx` asks the screen to open the right place (`useGoTo`), waits
   until the part is visible, then scrolls to it. `?play` starts "Find it".

**A search that should have worked?** Add the plain words people use to
`ALIASES` in `client/src/lib/search.js`.

**Accessibility and motion.** Every control is a real HTML control (buttons,
inputs, role="slider", role="switch", tabs with arrow keys, dialog with Escape).
Animations only show what is happening and are switched off when the system
asks for reduced motion.

## 4. Adding a term or a board

Read **[docs/ADDING_A_BOARD.md](docs/ADDING_A_BOARD.md)**. In short: API, Backend,
Database and Hosting boards need **only data** in `server/seed-data/` and appear
as a new live panel on their layer. Frontend terms need data plus a
`data-part` attribute on the element in the Shopco app.

## 5. Production

```powershell
npm run build
$env:NODE_ENV="production"; npm start
```

The API then also serves the built website from `client/dist`, so one server
on one port does everything. Run `npm run migrate:deploy -w server` against the
production database when you deploy.

## 6. Put it online (Vercel + Supabase)

Online, Vercel serves the website (`client/dist`) as files, and every `/api/...`
request runs `api/index.js`: a **serverless function** that starts the same
Express app only when a request arrives. The database is **Supabase**
(PostgreSQL). `vercel.json` and `server/scripts/vercel-build.js` do the
wiring; on every deploy the build applies migrations and re-seeds, so the
online database always matches `seed-data/`.

**1. Code on GitHub.** Already done: <https://github.com/Justine1193/Name-That-Part>.
Every `git push` to `main` deploys again.

**2. Import it in Vercel.** Sign in at <https://vercel.com> with GitHub →
**Add New → Project** → pick **Name-That-Part** → leave the settings → **Deploy**.
Without a database the pages load but show an error. That is expected.

**3. Add Supabase.** In the Vercel project: **Storage → Create Database →
Supabase** → create it (pick a region near your visitors) and **connect it to
the project** for all environments. Vercel adds `POSTGRES_PRISMA_URL` (for the
app) and `POSTGRES_URL_NON_POOLING` (for migrations); the code reads both.

> Already connected a Neon database before? Remove it first (Storage → Neon →
> disconnect), otherwise its `DATABASE_URL` is used instead of Supabase.

**4. Deploy again.** **Deployments →** latest **→ ⋯ → Redeploy**. The build log
shows "Apply database migrations" and "Seeded 5 categories, 39 boards".

**5. Check it.** `https://YOUR-PROJECT.vercel.app/api/health` should say
`"database":"up"`. In Supabase's **Table Editor** you will see the tables.

**Security note.** Supabase puts every table on a public web API. Migration
`enable_row_level_security` turns on Row Level Security with no rules, so that
API can read and change nothing. Only our server (the table owner) can.

**Without the Vercel integration** (a project made at supabase.com): click
**Connect** in Supabase and add two variables in Vercel → Settings →
Environment Variables:

- `DATABASE_URL` = the **Transaction pooler** address (port 6543)
- `DATABASE_URL_UNPOOLED` = the **Session pooler** address (port 5432)

**Use Supabase on your computer too** (no local PostgreSQL needed): put the
Session pooler address (port 5432) as `DATABASE_URL` in `server/.env`, then
`npm run setup` and `npm run dev`.

## Troubleshooting

- **"Cannot reach the API server"** in the website: run `npm run dev` from the
  project folder (not from `client/`).
- **`/api/health` says `"database": "down"`** or the server will not start:
  check `DATABASE_URL` in `server/.env` and that PostgreSQL is running.
- **Password authentication failed**: the password in `DATABASE_URL` is wrong.
  Special characters in it must be URL-encoded (`@` → `%40`, `#` → `%23`).
- **Port 5432 already in use** with Docker: you already run PostgreSQL locally,
  so use option A instead.
- **Seed says "Seed data has N problems"**: it lists exactly which board and
  field to fix.
