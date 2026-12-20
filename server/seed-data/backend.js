// ─────────────────────────────────────────────────────────────────────────────
// Backend boards: flow diagrams, drawn from `example` by FlowDiagram.
//
// example.size    [width, height] of the drawing in px
// example.nodes   boxes: { id, label, sub, x, y (center), w, h, icon, part, hidden }
// example.groups  dashed areas: { id, label, x, y (top-left), w, h, part }
// example.edges   arrows: { id, from, to, label, part, curve, dashed }
// example.notes   chips: { id, text, x, y (center), part, mono, segments, hidden }
// example.cases   one per variant key:
//                 { path: [edge ids in order], fail: node id, message, tone,
//                   patch: { anyId: { label, sub, text, hidden, ... } } }
//
// `part` connects a shape to a part key (if left out, the id is used).
// Icons: browser, phone, server, database, key, shield, lock, clock, queue,
// bolt, gear, file, globe, cloud, mail, log, user, code, card, branch, check
// ─────────────────────────────────────────────────────────────────────────────

export default [
  // ═══════════════════════════════════════════════════════════════════════════
  // FULL REFERENCE BOARD: Auth flow
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: 'auth-flow',
    title: 'Auth flow: from request to response',
    type: 'backend',
    difficulty: 'intermediate',
    featured: true,
    description: 'Follow one request through the server: the route is matched, middleware checks who you are and what you may do, then the controller does the work.',
    example: {
      size: [800, 380],
      runLabel: 'Send request',
      groups: [
        { id: 'server', label: 'Server (Express)', x: 135, y: 56, w: 530, h: 280 },
        { id: 'middleware', label: 'Middleware', x: 268, y: 144, w: 264, h: 112 },
      ],
      nodes: [
        { id: 'client', label: 'Browser', sub: 'React app', x: 60, y: 200, w: 100, icon: 'browser' },
        { id: 'route', label: 'Route', sub: 'GET /orders', x: 200, y: 200, w: 100, icon: 'code' },
        { id: 'authentication', label: 'Authenticate', sub: 'Who are you?', x: 340, y: 200, w: 104, icon: 'key' },
        { id: 'authorization', label: 'Authorize', sub: 'Allowed?', x: 460, y: 200, w: 104, icon: 'shield' },
        { id: 'controller', label: 'Controller', sub: 'listOrders()', x: 600, y: 200, w: 100, icon: 'gear' },
        { id: 'database', label: 'Database', sub: 'orders', x: 738, y: 200, w: 96, icon: 'database' },
        { id: 'store', label: 'Session store', sub: 'sid → user 42', x: 340, y: 300, w: 120, icon: 'database', hidden: true },
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'route' },
        { id: 'e2', from: 'route', to: 'authentication' },
        { id: 'e3', from: 'authentication', to: 'authorization' },
        { id: 'e4', from: 'authorization', to: 'controller' },
        { id: 'e5', from: 'controller', to: 'database' },
        { id: 'res', from: 'controller', to: 'client', curve: -150, label: '200 OK · JSON', part: 'response' },
        { id: 'sess', from: 'authentication', to: 'store', dashed: true, hidden: true },
      ],
      notes: [
        { id: 'token', text: 'Authorization: Bearer eyJhbG…', x: 120, y: 112, mono: true },
        { id: 'env_var', text: 'JWT_SECRET  ← .env', x: 420, y: 102, mono: true },
      ],
      cases: {
        success: { path: ['e1', 'e2', 'e3', 'e4', 'e5', 'res'], message: '200 OK · 48 ms total', tone: 'ok' },
        no_token: {
          path: ['e1', 'e2'], fail: 'authentication', tone: 'error',
          message: '401 Unauthorized: no valid token, so the server does not know who you are',
          patch: { token: { text: '(no Authorization header)' }, res: { label: '401 Unauthorized' } },
        },
        forbidden: {
          path: ['e1', 'e2', 'e3'], fail: 'authorization', tone: 'error',
          message: '403 Forbidden: we know who you are, but you are not allowed',
          patch: { authorization: { sub: 'admin only' }, res: { label: '403 Forbidden' } },
        },
        session: {
          path: ['e1', 'e2', 'sess', 'e3', 'e4', 'e5', 'res'], tone: 'ok',
          message: '200 OK · session found in the session store',
          patch: {
            token: { text: 'Cookie: sid=8f2c91…' },
            authentication: { sub: 'Find session' },
            store: { hidden: false }, sess: { hidden: false },
            env_var: { text: 'SESSION_SECRET  ← .env' },
          },
        },
      },
    },
    parts: [
      { key: 'client', term: 'Client', definition: 'The app that sends the request: a browser, a phone app, or another server.', agent: 'On the client, call GET /orders with fetch and show a loading state until the response arrives.', vague: 'Load the orders.', precise: 'Client: fetch("/orders") on page load; show skeleton rows while pending.', x: 8, y: 52 },
      { key: 'server', term: 'Server', definition: 'The computer program that receives requests and sends back responses.', agent: 'Create an Express server that listens on PORT from the environment and serves JSON under /api.', vague: 'Make a backend.', precise: 'Express server on process.env.PORT, JSON routes under /api, error handler last.', x: 22, y: 16 },
      { key: 'route', term: 'Route', definition: 'A rule that matches a method + path (GET /orders) to the code that handles it.', agent: 'Add a route GET /orders that runs requireAuth, then requireRole("admin"), then ordersController.list.', vague: 'Add an orders page to the API.', precise: 'router.get("/orders", requireAuth, requireRole("admin"), ordersController.list)', x: 25, y: 52 },
      { key: 'middleware', term: 'Middleware', definition: 'Code that runs in the middle, between the request arriving and the controller, like a security guard.', agent: 'Write a requireAuth middleware that reads the Bearer token, verifies it, puts the user on req.user, and calls next() or returns 401.', vague: 'Protect the routes.', precise: 'Middleware requireAuth: verify JWT → set req.user → next(); else 401 JSON.', x: 34, y: 38 },
      { key: 'authentication', term: 'Authentication', definition: 'Checking WHO you are (logging in). Fails with 401.', agent: 'Authenticate requests by verifying the JWT signature with JWT_SECRET and rejecting expired tokens with 401.', vague: 'Add login checking.', precise: 'jwt.verify(token, process.env.JWT_SECRET); on failure respond 401 { error: "invalid_token" }.', x: 42, y: 52, measure: '3 ms' },
      { key: 'authorization', term: 'Authorization', definition: 'Checking WHAT you are allowed to do. Fails with 403.', agent: 'After authentication, allow GET /orders only for users whose role is "admin"; others get 403.', vague: 'Only admins should see this.', precise: 'requireRole("admin"): if req.user.role !== "admin" respond 403 Forbidden.', x: 58, y: 52 },
      { key: 'controller', term: 'Controller', definition: 'The function that does the real work for a route and builds the response.', agent: 'Put the orders logic in ordersController.list: read query params, fetch from the database, return JSON.', vague: 'Write the orders code.', precise: 'ordersController.list(req, res): parse ?limit, query orders, res.json({ data }).', x: 75, y: 52 },
      { key: 'database', term: 'Database', definition: 'Where the data is stored permanently.', agent: 'Fetch only the current user\'s orders from the orders table, newest first, limit 20.', vague: 'Get the orders.', precise: 'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20.', x: 92, y: 52, measure: '12 ms' },
      { key: 'token', term: 'Token vs session', definition: 'A token travels with every request and proves who you are by itself. A session is an id in a cookie that the server looks up.', agent: 'Use short-lived JWT access tokens (15 min) sent in the Authorization header, with a refresh token in an httpOnly cookie.', vague: 'Make login secure.', precise: 'Access JWT 15 min in Authorization header; refresh token 7 days in httpOnly Secure cookie.', x: 15, y: 30 },
      { key: 'env_var', term: 'Environment variable', definition: 'A setting kept outside the code, like the secret used to sign tokens.', agent: 'Read JWT_SECRET from the environment and refuse to start the server if it is missing.', vague: 'Hide the secret.', precise: 'On boot: if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET missing").', x: 52, y: 27 },
    ],
    variants: [
      { key: 'success', name: 'Allowed', description: 'Valid token and the right role.' },
      { key: 'no_token', name: '401 · not logged in', description: 'Authentication fails.' },
      { key: 'forbidden', name: '403 · not allowed', description: 'Authorization fails.' },
      { key: 'session', name: 'Session instead of token', description: 'A cookie id is looked up in a session store.' },
    ],
    flows: [
      {
        title: 'Logging in, then using the token',
        steps: [
          { label: 'POST /login', detail: 'Email + password', ms: 0 },
          { label: 'Check password', detail: 'Compare with the stored hash', ms: 90 },
          { label: 'Sign token', detail: 'JWT with JWT_SECRET', ms: 2 },
          { label: 'Browser keeps it', detail: 'In memory or a cookie', ms: 0 },
          { label: 'GET /orders', detail: 'Token in Authorization header', ms: 48 },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // Simple backend boards
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: 'client-server',
    title: 'Client & server',
    type: 'backend',
    description: 'The client asks, the server answers. Almost every app works this way.',
    example: {
      size: [760, 300],
      nodes: [
        { id: 'client', label: 'Browser', sub: 'the client', x: 110, y: 140, icon: 'browser' },
        { id: 'internet', label: 'Internet', x: 380, y: 140, w: 110, icon: 'globe' },
        { id: 'server', label: 'Server', sub: 'api.shopco.com', x: 650, y: 140, w: 130, icon: 'server' },
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'internet', label: 'request', part: 'request' },
        { id: 'e2', from: 'internet', to: 'server' },
        { id: 'r1', from: 'server', to: 'client', curve: -110, label: 'response', part: 'response' },
      ],
      cases: {
        web: { path: ['e1', 'e2', 'r1'], message: 'GET /products → 200 OK · 120 ms', tone: 'ok' },
        mobile: { path: ['e1', 'e2', 'r1'], message: 'Same server, different client', tone: 'ok', patch: { client: { label: 'Phone app', icon: 'phone' } } },
      },
    },
    parts: [
      { key: 'client', term: 'Client', definition: 'The program that asks for data: a website in a browser, a phone app, or a script.', agent: 'Keep all API calls in one client file (api.js) so the base URL and error handling live in one place.', vague: 'Clean up the fetch calls.', precise: 'Move every fetch() into src/api.js with one shared request() helper.', x: 14, y: 46 },
      { key: 'server', term: 'Server', definition: 'The program that waits for requests and answers them.', agent: 'Run the server on port 4000 locally and read the port from PORT in production.', vague: 'Start the backend.', precise: 'app.listen(process.env.PORT ?? 4000).', x: 85, y: 46 },
      { key: 'request', term: 'Request', definition: 'The message the client sends: a method, a URL, headers and maybe a body.', agent: 'Send the search text as a query parameter: GET /products?search=lamp.', vague: 'Search products.', precise: 'GET /products?search=<text>, URL-encoded.', x: 32, y: 40 },
      { key: 'response', term: 'Response', definition: 'The message the server sends back: a status code, headers and usually JSON.', agent: 'Always respond with JSON and a correct status code, even for errors.', vague: 'Send back data.', precise: 'res.status(code).json(body) for every response.', x: 50, y: 80 },
    ],
    variants: [
      { key: 'web', name: 'Web client', description: 'A browser is the client.' },
      { key: 'mobile', name: 'Mobile client', description: 'A phone app talks to the same server.' },
    ],
  },
  {
    slug: 'session-vs-token',
    title: 'Session vs token',
    type: 'backend',
    difficulty: 'intermediate',
    description: 'Two ways a server remembers that you logged in.',
    example: {
      size: [760, 330],
      groups: [
        { id: 'session_lane', label: 'Session-based', x: 20, y: 24, w: 720, h: 124 },
        { id: 'token_lane', label: 'Token-based (JWT)', x: 20, y: 180, w: 720, h: 124 },
      ],
      nodes: [
        { id: 'b1', label: 'Browser', x: 110, y: 92, icon: 'browser' },
        { id: 's1', label: 'Server', sub: 'looks up id', x: 390, y: 92, icon: 'server' },
        { id: 'session', label: 'Session store', sub: 'sid → user 42', x: 640, y: 92, w: 130, icon: 'database' },
        { id: 'b2', label: 'Browser', x: 110, y: 248, icon: 'browser' },
        { id: 'signature', label: 'Server', sub: 'checks signature', x: 390, y: 248, w: 130, icon: 'key' },
      ],
      edges: [
        { id: 's_e1', from: 'b1', to: 's1', label: 'Cookie: sid=8f2c', part: 'cookie' },
        { id: 's_e2', from: 's1', to: 'session' },
        { id: 't_e1', from: 'b2', to: 'signature', label: 'Bearer eyJhbG…', part: 'token' },
      ],
      notes: [{ id: 'no_lookup', text: 'no database lookup needed', x: 640, y: 248 }],
      cases: {
        session: { path: ['s_e1', 's_e2'], message: 'Session: the server keeps the login state', tone: 'ok' },
        token: { path: ['t_e1'], message: 'Token: the login state travels inside the token', tone: 'ok' },
      },
    },
    parts: [
      { key: 'cookie', term: 'Session cookie', definition: 'A small value the browser sends back automatically on every request. Here it holds the session id.', agent: 'Store the session id in an httpOnly, Secure, SameSite=Lax cookie so JavaScript cannot read it.', vague: 'Use cookies safely.', precise: 'Set-Cookie: sid=…; HttpOnly; Secure; SameSite=Lax; Max-Age=604800.', x: 33, y: 24 },
      { key: 'session', term: 'Session', definition: 'Login info stored on the server, found by an id. Easy to cancel: delete it and the user is logged out.', agent: 'Keep sessions in Redis with a 7-day expiry and delete the session on logout.', vague: 'Make logout work.', precise: 'On POST /logout: delete session from Redis and clear the sid cookie.', x: 84, y: 28 },
      { key: 'token', term: 'Token (JWT)', definition: 'A signed string that contains who you are. The server checks the signature instead of looking anything up.', agent: 'Issue a JWT containing { sub: userId, role } that expires in 15 minutes.', vague: 'Use JWT.', precise: 'jwt.sign({ sub, role }, JWT_SECRET, { expiresIn: "15m" }).', x: 33, y: 72 },
      { key: 'signature', term: 'Signature check', definition: 'Math that proves the token was made by your server and not changed.', agent: 'Reject any token whose signature does not match JWT_SECRET or whose exp is in the past.', vague: 'Check tokens.', precise: 'jwt.verify with algorithms: ["HS256"]; 401 on failure.', x: 51, y: 75 },
    ],
    variants: [
      { key: 'session', name: 'Session', description: 'Server remembers you.' },
      { key: 'token', name: 'Token', description: 'You carry proof with you.' },
    ],
  },
  {
    slug: 'webhook',
    title: 'Webhook',
    type: 'backend',
    difficulty: 'intermediate',
    description: 'Another service calls YOUR server when something happens, instead of you asking it again and again.',
    example: {
      size: [760, 300],
      runLabel: 'Fire event',
      nodes: [
        { id: 'provider', label: 'Stripe', sub: 'payment service', x: 110, y: 160, icon: 'card' },
        { id: 'endpoint', label: 'Webhook endpoint', sub: 'POST /webhooks/stripe', x: 390, y: 160, w: 170, icon: 'code' },
        { id: 'handler', label: 'Your database', sub: 'order → paid', x: 650, y: 160, w: 130, icon: 'database' },
      ],
      edges: [
        { id: 'e1', from: 'provider', to: 'endpoint', label: 'payment.succeeded', part: 'webhook' },
        { id: 'e2', from: 'endpoint', to: 'handler' },
        { id: 'r1', from: 'endpoint', to: 'provider', curve: -90, label: '200 OK' },
      ],
      notes: [
        { id: 'signature', text: 'Stripe-Signature: t=1734…,v1=5257a…', x: 390, y: 64, mono: true },
        { id: 'retry', text: 'retry in 5 min (1 of 8)', x: 110, y: 262, hidden: true },
      ],
      cases: {
        delivered: { path: ['e1', 'e2', 'r1'], message: 'Delivered · order marked paid', tone: 'ok' },
        failed: {
          path: ['e1'], fail: 'endpoint', tone: 'error',
          message: '500 from your server, so Stripe will retry later',
          patch: { retry: { hidden: false }, r1: { label: '500 error' } },
        },
      },
    },
    parts: [
      { key: 'webhook', term: 'Webhook', definition: 'An HTTP request another service sends to you when an event happens.', agent: 'Listen for Stripe\'s payment.succeeded webhook and mark the matching order as paid.', vague: 'Know when people pay.', precise: 'Handle event type payment.succeeded → UPDATE orders SET status = "paid" WHERE stripe_id = …', x: 33, y: 46 },
      { key: 'endpoint', term: 'Webhook endpoint', definition: 'The URL on your server that receives the webhook.', agent: 'Add POST /webhooks/stripe that reads the raw body, verifies the signature, handles the event and returns 200 within 5 seconds.', vague: 'Add the Stripe URL.', precise: 'POST /webhooks/stripe: raw body, verify signature, respond 200 fast, do slow work in a queue.', x: 51, y: 46 },
      { key: 'signature', term: 'Webhook signature', definition: 'A header that proves the request really came from the service and not an attacker.', agent: 'Verify the Stripe-Signature header with STRIPE_WEBHOOK_SECRET before trusting the event; return 400 if it fails.', vague: 'Make webhooks secure.', precise: 'stripe.webhooks.constructEvent(rawBody, sigHeader, STRIPE_WEBHOOK_SECRET); 400 on error.', x: 51, y: 21 },
      { key: 'retry', term: 'Retry', definition: 'If you do not answer 2xx, the service sends the same event again later.', agent: 'Make the webhook handler idempotent: store each event id and skip events already processed.', vague: 'Don\'t process payments twice.', precise: 'Save event.id in processed_events; if it already exists, return 200 and do nothing.', x: 14, y: 87 },
    ],
    variants: [
      { key: 'delivered', name: 'Delivered', description: 'Your server answered 200.' },
      { key: 'failed', name: 'Failed → retry', description: 'Your server errored, so it will be sent again.' },
    ],
  },
  {
    slug: 'cron-job',
    title: 'Cron job',
    type: 'backend',
    description: 'A task the server runs by itself on a schedule, like every night at 3 AM.',
    example: {
      size: [760, 300],
      runLabel: 'Run now',
      nodes: [
        { id: 'schedule', label: 'Scheduler', sub: '0 3 * * *', x: 110, y: 150, icon: 'clock' },
        { id: 'cron_job', label: 'Cleanup job', sub: 'delete old sessions', x: 390, y: 150, w: 150, icon: 'gear' },
        { id: 'db', label: 'Database', x: 650, y: 150, icon: 'database' },
      ],
      edges: [
        { id: 'e1', from: 'schedule', to: 'cron_job', label: 'every day 03:00' },
        { id: 'e2', from: 'cron_job', to: 'db', label: 'DELETE …' },
      ],
      notes: [{ id: 'job_log', text: '03:00:02  deleted 1,204 rows in 2.1 s', x: 390, y: 252, mono: true }],
      cases: {
        success: { path: ['e1', 'e2'], message: 'Finished · 2.1 s', tone: 'ok' },
        failed: { path: ['e1', 'e2'], fail: 'db', tone: 'error', message: 'Failed: database timeout → alert sent to #ops', patch: { job_log: { text: '03:00:30  ERROR timeout after 30 s' } } },
      },
    },
    parts: [
      { key: 'cron_job', term: 'Cron job', definition: 'A scheduled task that runs automatically without anyone clicking anything.', agent: 'Add a cron job that deletes sessions older than 30 days, every day at 03:00 UTC.', vague: 'Clean up the database sometimes.', precise: 'Cron "0 3 * * *": DELETE FROM sessions WHERE created_at < now() - interval \'30 days\'.', x: 51, y: 50 },
      { key: 'schedule', term: 'Cron expression', definition: 'Five fields that say when to run: minute, hour, day of month, month, day of week. "0 3 * * *" = 03:00 daily.', agent: 'Run the report job at 08:00 on weekdays: cron "0 8 * * 1-5", in UTC.', vague: 'Run it every morning.', precise: 'Schedule "0 8 * * 1-5" (UTC) for the daily report.', x: 14, y: 50, measure: '0 3 * * *' },
      { key: 'job_log', term: 'Job log', definition: 'A record of each run: when it started, what it did, and whether it failed.', agent: 'Log the start, end, duration and row count of every cron run, and alert on failure.', vague: 'Tell me if it breaks.', precise: 'Log { job, startedAt, ms, rows }; send a Slack alert when a run throws.', x: 51, y: 84 },
    ],
    variants: [
      { key: 'success', name: 'Success', description: 'The nightly run worked.' },
      { key: 'failed', name: 'Failed', description: 'It timed out and sent an alert.' },
    ],
  },
  {
    slug: 'queue',
    title: 'Queue & worker',
    type: 'backend',
    difficulty: 'intermediate',
    description: 'Slow tasks go into a line (the queue) and a separate worker does them one by one, so the user does not wait.',
    example: {
      size: [800, 300],
      nodes: [
        { id: 'producer', label: 'API server', sub: 'POST /signup', x: 90, y: 150, w: 120, icon: 'server' },
        { id: 'queue', label: 'Queue', sub: '3 jobs waiting', x: 310, y: 150, w: 130, icon: 'queue' },
        { id: 'worker', label: 'Worker', sub: 'runs jobs', x: 520, y: 150, icon: 'gear' },
        { id: 'email', label: 'Email service', x: 715, y: 150, w: 130, icon: 'mail' },
      ],
      edges: [
        { id: 'e1', from: 'producer', to: 'queue', label: 'job', part: 'job' },
        { id: 'e2', from: 'queue', to: 'worker' },
        { id: 'e3', from: 'worker', to: 'email' },
      ],
      notes: [{ id: 'fast', text: 'user gets 201 in 40 ms, not 2 s', x: 90, y: 250 }],
      cases: {
        normal: { path: ['e1', 'e2', 'e3'], message: 'Welcome email sent in the background', tone: 'ok' },
        worker_down: { path: ['e1'], fail: 'worker', tone: 'warn', message: 'Worker offline: jobs pile up but nothing is lost', patch: { queue: { sub: '1,530 jobs waiting' } } },
      },
    },
    parts: [
      { key: 'producer', term: 'Producer', definition: 'The code that adds a job to the queue.', agent: 'After a user signs up, add a send_welcome_email job to the queue instead of sending the email inside the request.', vague: 'Make signup faster.', precise: 'In POST /signup: queue.add("send_welcome_email", { userId }) then respond 201.', x: 11, y: 50 },
      { key: 'queue', term: 'Queue', definition: 'A waiting line of jobs, first in, first out.', agent: 'Use a Redis-backed queue (BullMQ) named "emails".', vague: 'Add a queue.', precise: 'BullMQ queue "emails" on REDIS_URL.', x: 39, y: 50 },
      { key: 'job', term: 'Job', definition: 'One task in the queue, with the data it needs.', agent: 'Keep job data small: pass { userId } and load the user inside the worker.', vague: 'Send data to the job.', precise: 'Job payload { userId: number } only; worker fetches the rest.', x: 25, y: 40 },
      { key: 'worker', term: 'Worker', definition: 'A separate process that takes jobs from the queue and does them.', agent: 'Run a worker process that handles "emails" jobs with 5 at a time and retries failures 3 times with backoff.', vague: 'Process the jobs.', precise: 'Worker concurrency 5; attempts 3; exponential backoff starting at 10 s.', x: 65, y: 50 },
    ],
    variants: [
      { key: 'normal', name: 'Normal', description: 'Worker keeps up.' },
      { key: 'worker_down', name: 'Worker down', description: 'Jobs wait safely in the queue.' },
    ],
  },
  {
    slug: 'cache',
    title: 'Cache',
    type: 'backend',
    description: 'A fast short-term memory that keeps answers you will need again, so you skip the slow database.',
    example: {
      size: [760, 300],
      runLabel: 'Fetch product',
      nodes: [
        { id: 'server', label: 'Server', x: 110, y: 130, icon: 'server' },
        { id: 'cache', label: 'Cache', sub: 'Redis', x: 390, y: 130, icon: 'bolt' },
        { id: 'db', label: 'Database', x: 650, y: 130, icon: 'database' },
      ],
      edges: [
        { id: 'e1', from: 'server', to: 'cache', label: 'GET product:42' },
        { id: 'e2', from: 'cache', to: 'db', label: 'miss → query', part: 'cache_miss' },
        { id: 'e3', from: 'db', to: 'cache', curve: -70, label: 'save copy' },
        { id: 'r1', from: 'cache', to: 'server', curve: -70, label: 'hit · 2 ms', part: 'cache_hit' },
      ],
      notes: [{ id: 'ttl', text: 'TTL 300 s', x: 390, y: 250, mono: true }],
      cases: {
        hit: { path: ['e1', 'r1'], message: 'Cache hit · 2 ms', tone: 'ok' },
        miss: { path: ['e1', 'e2', 'e3', 'r1'], message: 'Cache miss · 45 ms (next time it is a hit)', tone: 'warn', patch: { r1: { label: 'result · 45 ms' } } },
      },
    },
    parts: [
      { key: 'cache', term: 'Cache', definition: 'A fast store that keeps copies of data you read often.', agent: 'Cache GET /products/:id responses in Redis under the key product:<id>.', vague: 'Make product pages faster.', precise: 'Cache product JSON in Redis key product:<id>; read cache first.', x: 51, y: 43 },
      { key: 'cache_hit', term: 'Cache hit', definition: 'The answer was already in the cache. Very fast.', agent: 'Log cache hit rate and aim for at least 90% on product reads.', vague: 'Check the cache works.', precise: 'Track hits / (hits + misses) per key prefix; alert under 80%.', x: 34, y: 30, measure: '2 ms' },
      { key: 'cache_miss', term: 'Cache miss', definition: 'The answer was not in the cache, so it is fetched from the database and saved for next time.', agent: 'On a cache miss, read from the database, then save the result in the cache.', vague: 'Fill the cache.', precise: 'Miss → SELECT → SET product:<id> with EX 300 → return.', x: 66, y: 43, measure: '45 ms' },
      { key: 'ttl', term: 'TTL (time to live)', definition: 'How long a cached copy is kept before it expires.', agent: 'Expire cached products after 300 seconds and delete the key whenever the product is edited.', vague: 'Don\'t show old prices.', precise: 'TTL 300 s; on PUT /products/:id also DEL product:<id>.', x: 51, y: 83 },
    ],
    variants: [
      { key: 'hit', name: 'Cache hit', description: 'Found in cache.' },
      { key: 'miss', name: 'Cache miss', description: 'Went to the database.' },
    ],
  },
  {
    slug: 'environment-variables',
    title: 'Environment variables',
    type: 'backend',
    description: 'Settings and secrets that live outside the code, with different values on your laptop and in production.',
    example: {
      size: [760, 320],
      nodes: [
        { id: 'env_file', label: '.env file', sub: 'your laptop', x: 120, y: 90, w: 130, icon: 'file' },
        { id: 'hosting', label: 'Hosting settings', sub: 'production', x: 120, y: 230, w: 150, icon: 'cloud' },
        { id: 'process_env', label: 'Server process', sub: 'process.env', x: 420, y: 160, w: 150, icon: 'server' },
      ],
      edges: [
        { id: 'dev', from: 'env_file', to: 'process_env' },
        { id: 'prod', from: 'hosting', to: 'process_env' },
      ],
      notes: [
        { id: 'env_var', text: 'STRIPE_KEY=sk_test_51H…', x: 420, y: 262, mono: true },
        { id: 'secret', text: '.env is in .gitignore', x: 640, y: 90 },
      ],
      cases: {
        development: { path: ['dev'], message: 'Development: test keys from .env', tone: 'ok' },
        production: { path: ['prod'], message: 'Production: live keys from the hosting dashboard', tone: 'ok', patch: { env_var: { text: 'STRIPE_KEY=sk_live_9xQ…' } } },
      },
    },
    parts: [
      { key: 'env_var', term: 'Environment variable', definition: 'A named setting (NAME=value) that the program reads when it starts.', agent: 'Move the Stripe key out of the code into an environment variable STRIPE_KEY.', vague: 'Hide the API key.', precise: 'Replace the hard-coded key with process.env.STRIPE_KEY and add it to .env.example.', x: 55, y: 82 },
      { key: 'env_file', term: '.env file', definition: 'A local file that holds environment variables for development.', agent: 'Create .env.example listing every variable with fake values, and load .env with dotenv in development.', vague: 'Document the settings.', precise: 'Add .env.example (no real secrets) and import "dotenv/config" at startup.', x: 16, y: 28 },
      { key: 'process_env', term: 'process.env', definition: 'Where a Node.js program reads environment variables from.', agent: 'Read all settings from process.env in one config.js file and fail fast if a required one is missing.', vague: 'Organize the config.', precise: 'config.js exports validated values from process.env; throws on missing keys.', x: 55, y: 50 },
      { key: 'secret', term: 'Secret', definition: 'A value that must never be public: API keys, passwords, signing keys.', agent: 'Make sure .env is in .gitignore and rotate any key that was ever committed.', vague: 'Keep secrets safe.', precise: 'Add .env to .gitignore; rotate STRIPE_KEY since it appeared in git history.', x: 84, y: 28 },
    ],
    variants: [
      { key: 'development', name: 'Development', description: 'Values from your .env file.' },
      { key: 'production', name: 'Production', description: 'Values from the hosting provider.' },
    ],
  },
  {
    slug: 'logging',
    title: 'Logging',
    type: 'backend',
    description: 'The server writes a line about everything it does, so you can find out what happened later.',
    example: {
      size: [760, 300],
      nodes: [
        { id: 'server', label: 'Server', x: 110, y: 110, icon: 'server' },
        { id: 'log_stream', label: 'Log stream', sub: 'stdout', x: 390, y: 110, icon: 'log' },
        { id: 'viewer', label: 'Log viewer', sub: 'search & alerts', x: 650, y: 110, w: 130, icon: 'globe' },
      ],
      edges: [
        { id: 'e1', from: 'server', to: 'log_stream' },
        { id: 'e2', from: 'log_stream', to: 'viewer' },
      ],
      notes: [
        {
          id: 'log_line', x: 380, y: 225, mono: true,
          segments: [
            { text: '2026-12-20T03:14:07Z', part: 'timestamp' },
            { text: 'INFO', part: 'log_level' },
            { text: 'req_5f1c', part: 'request_id' },
            { text: 'GET /orders 200 48ms' },
          ],
        },
      ],
      cases: {
        info: { path: ['e1', 'e2'], message: 'Normal request logged', tone: 'ok' },
        error: {
          path: ['e1', 'e2'], tone: 'error', message: 'Error logged and an alert fired',
          patch: {
            log_line: {
              segments: [
                { text: '2026-12-20T03:15:22Z', part: 'timestamp' },
                { text: 'ERROR', part: 'log_level' },
                { text: 'req_9a02', part: 'request_id' },
                { text: 'POST /orders 500 total is undefined' },
              ],
            },
          },
        },
      },
    },
    parts: [
      { key: 'log_line', term: 'Log line', definition: 'One record of something that happened, written as a line of text or JSON.', agent: 'Log one JSON line per request with time, level, requestId, method, path, status and duration.', vague: 'Add logging.', precise: 'Per request: {"time","level","requestId","method","path","status","ms"} as JSON.', x: 15, y: 75 },
      { key: 'timestamp', term: 'Timestamp', definition: 'When it happened, in UTC.', agent: 'Write timestamps in ISO 8601 UTC, like 2026-12-20T03:14:07Z.', vague: 'Add the time.', precise: 'time: new Date().toISOString().', x: 25, y: 75 },
      { key: 'log_level', term: 'Log level', definition: 'How serious the line is: DEBUG, INFO, WARN, ERROR.', agent: 'Use ERROR only for failures that need a human, WARN for odd but handled cases, INFO for normal events.', vague: 'Make the logs useful.', precise: 'Levels: ERROR (page someone), WARN (review weekly), INFO (normal), DEBUG (off in production).', x: 43, y: 75 },
      { key: 'request_id', term: 'Request id', definition: 'A unique id for one request, so you can find all its log lines together.', agent: 'Give every request an id (X-Request-Id), include it in every log line and in error responses.', vague: 'Make bugs easier to trace.', precise: 'Middleware sets req.id = crypto.randomUUID(); add it to logs and to error JSON.', x: 53, y: 75 },
    ],
    variants: [
      { key: 'info', name: 'INFO', description: 'A normal request.' },
      { key: 'error', name: 'ERROR', description: 'A failure that needs attention.' },
    ],
  },
]
