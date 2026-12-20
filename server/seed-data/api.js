// ─────────────────────────────────────────────────────────────────────────────
// API boards: a mock request/response panel, drawn from `example`.
//
// example.request  the request that is sent (method, URL pieces, headers, body)
// example.cases    one entry per variant key. Each case can change the
//                  request (shallow merge) and sets the response to show.
//
// The panel tags these parts automatically, so any of these keys can be used:
//   method, url, base_url, endpoint, path_param, query_param, header,
//   auth_token (Authorization header), rate_limit (X-RateLimit-* header),
//   retry_after, request_body, send, status_code, response_time,
//   response_body, json
// ─────────────────────────────────────────────────────────────────────────────

const TOKEN = 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0MiJ9.x7Q'

export default [
  // ═══════════════════════════════════════════════════════════════════════════
  // FULL REFERENCE BOARD: API request & response
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: 'api-request-response',
    title: 'API request & response',
    type: 'api',
    difficulty: 'beginner',
    featured: true,
    description: 'Your app asks a server for something (the request) and the server answers (the response). Press Send to try it.',
    example: {
      size: [760, 430],
      request: {
        method: 'POST',
        base: 'https://api.shopco.com',
        path: '/v1/stores/{storeId}/orders',
        params: { storeId: '42' },
        query: { notify: 'true' },
        headers: [['Authorization', TOKEN], ['Content-Type', 'application/json']],
        body: { productId: 'p_981', quantity: 2 },
      },
      cases: {
        created: {
          response: {
            status: 201, text: 'Created', ms: 280,
            headers: [['Content-Type', 'application/json'], ['X-RateLimit-Remaining', '59 / 60']],
            body: { id: 'ord_7731', status: 'pending', quantity: 2, total: 49.98 },
          },
        },
        ok: {
          request: { method: 'GET', query: { status: 'shipped', limit: '10' }, headers: [['Authorization', TOKEN]], body: null },
          response: {
            status: 200, text: 'OK', ms: 140,
            headers: [['Content-Type', 'application/json'], ['X-RateLimit-Remaining', '58 / 60']],
            body: { data: [{ id: 'ord_7012', status: 'shipped' }, { id: 'ord_6990', status: 'shipped' }], nextCursor: 'c_19' },
          },
        },
        bad_request: {
          request: { body: { productId: 'p_981', quantity: 0 } },
          response: {
            status: 400, text: 'Bad Request', ms: 35,
            headers: [['Content-Type', 'application/json']],
            body: { error: { code: 'invalid_quantity', message: 'quantity must be at least 1' } },
          },
        },
        unauthorized: {
          request: { headers: [['Content-Type', 'application/json']] },
          response: {
            status: 401, text: 'Unauthorized', ms: 12,
            headers: [['Content-Type', 'application/json'], ['WWW-Authenticate', 'Bearer']],
            body: { error: { code: 'missing_token', message: 'Log in to place an order' } },
          },
        },
        not_found: {
          request: { params: { storeId: '999' } },
          response: {
            status: 404, text: 'Not Found', ms: 40,
            headers: [['Content-Type', 'application/json']],
            body: { error: { code: 'store_not_found', message: 'No store with id 999' } },
          },
        },
        server_error: {
          response: {
            status: 500, text: 'Internal Server Error', ms: 1200,
            headers: [['Content-Type', 'application/json']],
            body: { error: { code: 'internal', message: 'Something went wrong. Request id: req_5f1c' } },
          },
        },
      },
    },
    parts: [
      { key: 'method', term: 'HTTP method', definition: 'The verb of the request: GET reads, POST creates, PUT/PATCH change, DELETE removes.', agent: 'Use POST /v1/stores/:storeId/orders to create an order, and GET on the same path to list orders.', vague: 'Make an API for orders.', precise: 'Add POST /v1/stores/:storeId/orders (create) and GET /v1/stores/:storeId/orders (list).', x: 6, y: 10 },
      { key: 'url', term: 'URL', definition: 'The full address the request is sent to.', agent: 'Read the API base URL from an environment variable (API_URL) instead of hard-coding it.', vague: 'Fix the link to the API.', precise: 'Build request URLs from process.env.API_URL + the endpoint path.', x: 20, y: 10 },
      { key: 'endpoint', term: 'Endpoint', definition: 'The path after the domain that names the thing you want, like /orders.', agent: 'Create the endpoint /v1/stores/:storeId/orders that returns that store\'s orders.', vague: 'Add an orders API.', precise: 'New endpoint: GET /v1/stores/:storeId/orders → 200 with { data, nextCursor }.', x: 40, y: 10 },
      { key: 'path_param', term: 'Path parameter', definition: 'A value inside the path that picks one specific item, like the 42 in /stores/42.', agent: 'Read storeId from the path parameter and return 404 if no store has that id.', vague: 'Get the right store.', precise: 'Use req.params.storeId; respond 404 { error: "store_not_found" } if missing.', x: 47, y: 10 },
      { key: 'query_param', term: 'Query parameter', definition: 'Optional settings after the ? in the URL, like ?status=shipped&limit=10.', agent: 'Support ?status= and ?limit= query parameters on GET /orders; limit defaults to 20, max 100.', vague: 'Let me filter orders.', precise: 'Add query params status (enum) and limit (1–100, default 20) to GET /orders.', x: 56, y: 10 },
      { key: 'auth_token', term: 'Authentication token', definition: 'A secret string that proves who is calling. Sent in the Authorization header.', agent: 'Send the user\'s token as "Authorization: Bearer <token>" on every API call; never put it in the URL.', vague: 'Add login to the API.', precise: 'Attach Authorization: Bearer <token> to each request; reject missing tokens with 401.', x: 20, y: 28 },
      { key: 'header', term: 'Header', definition: 'Extra information sent with a request or response, as name: value pairs.', agent: 'Set the header Content-Type: application/json on requests that send a body.', vague: 'Send the right format.', precise: 'Add header Content-Type: application/json to POST and PUT requests.', x: 20, y: 36 },
      { key: 'request_body', term: 'Request body', definition: 'The data you send to the server, used with POST, PUT and PATCH.', agent: 'Send { productId, quantity } as the JSON request body and validate that quantity is a whole number ≥ 1.', vague: 'Send the order data.', precise: 'POST body: { "productId": string, "quantity": integer ≥ 1 }; 400 if invalid.', x: 20, y: 58 },
      { key: 'send', term: 'Send (make the request)', definition: 'The moment the request leaves your app and travels to the server.', agent: 'Disable the Place order button while the request is in flight and show a spinner.', vague: 'Stop double orders.', precise: 'Disable the submit button from send until the response arrives.', x: 44, y: 92 },
      { key: 'status_code', term: 'Status code', definition: 'A 3-digit number that says how it went: 2xx worked, 4xx you made a mistake, 5xx the server failed.', agent: 'Return 201 Created for a new order, 400 for invalid input, 401 without a token, 404 for an unknown store.', vague: 'Return the right errors.', precise: 'Responses: 201 created, 400 invalid body, 401 no token, 404 unknown store, 500 unexpected.', x: 60, y: 10, measure: '201 Created' },
      { key: 'response_time', term: 'Response time (latency)', definition: 'How long the server took to answer, in milliseconds.', agent: 'Log the response time of each request and alert if POST /orders is slower than 500 ms.', vague: 'Make it faster.', precise: 'Measure latency per endpoint; target p95 < 300 ms for POST /orders.', x: 92, y: 10, measure: '280 ms' },
      { key: 'rate_limit', term: 'Rate limit', definition: 'A cap on how many requests one client may make in a time window. Extra requests get 429.', agent: 'Limit each API key to 60 requests per minute and return 429 with a Retry-After header when exceeded.', vague: 'Stop people spamming the API.', precise: 'Rate limit: 60 req/min per key; on excess return 429 + Retry-After seconds.', x: 80, y: 28, measure: '60 / min' },
      { key: 'response_body', term: 'Response body', definition: 'The data the server sends back.', agent: 'Return the created order in the response body: { id, status, quantity, total }.', vague: 'Send back the order.', precise: 'Respond 201 with { id, status, quantity, total } as JSON.', x: 80, y: 58 },
      { key: 'json', term: 'JSON', definition: 'The text format most APIs use: { "key": "value" } pairs inside curly braces.', agent: 'Return all responses as JSON, including errors, in the shape { error: { code, message } }.', vague: 'Use a nice format.', precise: 'All errors: JSON { "error": { "code": string, "message": string } }.', x: 92, y: 46 },
    ],
    variants: [
      { key: 'created', name: '201 Created', description: 'POST worked and a new order exists.' },
      { key: 'ok', name: '200 OK', description: 'GET worked and returned a list.' },
      { key: 'bad_request', name: '400 Bad Request', description: 'The body had a mistake (quantity 0).' },
      { key: 'unauthorized', name: '401 Unauthorized', description: 'No token, so the server does not know who you are.' },
      { key: 'not_found', name: '404 Not Found', description: 'Store 999 does not exist.' },
      { key: 'server_error', name: '500 Server Error', description: 'The server crashed. Not your fault.' },
    ],
    flows: [
      {
        title: 'One request, start to finish',
        steps: [
          { label: 'Browser', detail: 'fetch("/v1/stores/42/orders")', ms: 0 },
          { label: 'Internet', detail: 'HTTPS travels to the API.', ms: 60 },
          { label: 'API server', detail: 'Checks token and body.', ms: 20 },
          { label: 'Database', detail: 'INSERT INTO orders …', ms: 140 },
          { label: 'Response', detail: '201 Created + JSON', ms: 60 },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // Simple API boards
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: 'rest-methods',
    title: 'REST methods (GET, POST, PUT, DELETE)',
    type: 'api',
    description: 'The same endpoint does different jobs depending on the method. Switch the variants to see each one.',
    example: {
      size: [760, 400],
      request: {
        method: 'GET', base: 'https://api.notes.app', path: '/v1/notes/{noteId}', params: { noteId: '17' }, query: {},
        headers: [['Authorization', TOKEN]], body: null,
      },
      cases: {
        get: { response: { status: 200, text: 'OK', ms: 90, headers: [['Content-Type', 'application/json']], body: { id: 17, title: 'Groceries', done: false } } },
        post: {
          request: { method: 'POST', path: '/v1/notes', params: {}, headers: [['Authorization', TOKEN], ['Content-Type', 'application/json']], body: { title: 'Call mom' } },
          response: { status: 201, text: 'Created', ms: 160, headers: [['Content-Type', 'application/json'], ['Location', '/v1/notes/18']], body: { id: 18, title: 'Call mom', done: false } },
        },
        put: {
          request: { method: 'PUT', headers: [['Authorization', TOKEN], ['Content-Type', 'application/json']], body: { title: 'Groceries', done: true } },
          response: { status: 200, text: 'OK', ms: 120, headers: [['Content-Type', 'application/json']], body: { id: 17, title: 'Groceries', done: true } },
        },
        delete: {
          request: { method: 'DELETE' },
          response: { status: 204, text: 'No Content', ms: 80, headers: [], body: null },
        },
      },
    },
    parts: [
      { key: 'method', term: 'Method', definition: 'GET reads, POST creates, PUT replaces, PATCH changes part, DELETE removes.', agent: 'Use PUT /v1/notes/:id to replace a note and PATCH /v1/notes/:id to change only the fields sent.', vague: 'Let users edit notes.', precise: 'Add PATCH /v1/notes/:noteId accepting any of { title, done }.', x: 6, y: 10 },
      { key: 'endpoint', term: 'Resource endpoint', definition: 'A path named after the thing (a noun), like /notes. The method says what to do with it.', agent: 'Name endpoints with plural nouns (/notes), not verbs (/getNotes).', vague: 'Clean up the API names.', precise: 'Rename /getNotes → GET /notes and /deleteNote → DELETE /notes/:id.', x: 35, y: 10 },
      { key: 'path_param', term: 'Resource id', definition: 'The id in the path that points to one item.', agent: 'Return 404 when the note id in the path does not exist.', vague: 'Handle missing notes.', precise: 'GET/PUT/DELETE /notes/:noteId → 404 if no such note.', x: 46, y: 10 },
      { key: 'request_body', term: 'Request body', definition: 'Data sent along with POST and PUT. GET and DELETE usually have none.', agent: 'Validate the POST body: title is required, 1–120 characters.', vague: 'Check the input.', precise: 'POST /notes body schema: { title: string 1–120 }; 400 otherwise.', x: 20, y: 60 },
      { key: 'status_code', term: 'Status code', definition: '200 OK, 201 Created (new thing), 204 No Content (done, nothing to return).', agent: 'Return 201 with a Location header after creating, and 204 with no body after deleting.', vague: 'Return the right codes.', precise: 'POST → 201 + Location; DELETE → 204 empty body.', x: 60, y: 10 },
    ],
    variants: [
      { key: 'get', name: 'GET · read', description: 'Fetch one note.' },
      { key: 'post', name: 'POST · create', description: 'Make a new note.' },
      { key: 'put', name: 'PUT · update', description: 'Replace a note.' },
      { key: 'delete', name: 'DELETE · remove', description: 'Delete a note.' },
    ],
  },
  {
    slug: 'tokens-rate-limits',
    title: 'Tokens & rate limits',
    type: 'api',
    difficulty: 'intermediate',
    description: 'How an API knows who is calling, and how it stops one caller from sending too much.',
    example: {
      size: [760, 400],
      request: {
        method: 'GET', base: 'https://api.weather.dev', path: '/v2/forecast', params: {}, query: { city: 'Manila' },
        headers: [['Authorization', TOKEN]], body: null,
      },
      cases: {
        ok: { response: { status: 200, text: 'OK', ms: 110, headers: [['X-RateLimit-Limit', '100'], ['X-RateLimit-Remaining', '97']], body: { city: 'Manila', tempC: 31, sky: 'cloudy' } } },
        expired: {
          request: { headers: [['Authorization', 'Bearer eyJ…(expired 2 h ago)']] },
          response: { status: 401, text: 'Unauthorized', ms: 9, headers: [['WWW-Authenticate', 'Bearer error="invalid_token"']], body: { error: { code: 'token_expired', message: 'Token expired. Refresh it and try again.' } } },
        },
        limited: {
          response: { status: 429, text: 'Too Many Requests', ms: 4, headers: [['X-RateLimit-Remaining', '0'], ['Retry-After', '30']], body: { error: { code: 'rate_limited', message: 'Slow down: 100 requests per minute.' } } },
        },
      },
    },
    parts: [
      { key: 'auth_token', term: 'Bearer token', definition: 'A secret string in the Authorization header that proves who you are. "Bearer" means "whoever holds this".', agent: 'Store the access token in memory, send it as Authorization: Bearer <token>, and refresh it when the API returns 401 token_expired.', vague: 'Keep me logged in.', precise: 'On 401 token_expired, call POST /auth/refresh once, then retry the original request.', x: 20, y: 28 },
      { key: 'rate_limit', term: 'Rate limit headers', definition: 'Headers that tell you your limit and how many requests you have left.', agent: 'Read X-RateLimit-Remaining and slow down background syncing when it drops below 10.', vague: 'Don\'t hit the limit.', precise: 'Pause polling when X-RateLimit-Remaining < 10.', x: 80, y: 28 },
      { key: 'retry_after', term: 'Retry-After', definition: 'A header that says how many seconds to wait before trying again.', agent: 'On 429, wait the number of seconds in Retry-After, then retry once.', vague: 'Try again later.', precise: 'On 429: sleep(Retry-After × 1000 ms), retry once, then show an error.', x: 80, y: 36 },
      { key: 'status_code', term: '401 vs 429', definition: '401 means "I don\'t know who you are". 429 means "you are asking too often".', agent: 'Show "Please log in again" on 401 and "Too many requests, try again in 30 s" on 429.', vague: 'Show better errors.', precise: 'Map 401 → re-login prompt; 429 → wait message using Retry-After.', x: 60, y: 10 },
    ],
    variants: [
      { key: 'ok', name: '200 · valid token', description: 'Token is good and limit not reached.' },
      { key: 'expired', name: '401 · expired token', description: 'The token is too old.' },
      { key: 'limited', name: '429 · rate limited', description: 'Too many requests this minute.' },
    ],
  },
]
