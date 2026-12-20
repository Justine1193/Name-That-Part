// ─────────────────────────────────────────────────────────────────────────────
// Database boards: mock tables + a query panel, drawn by TableQuery.
//
// example.tables    [{ name, x, y, part, typesPart, rowPart: { index, part },
//                      columns: [{ name, type, pk, fk, index, part }], rows: [[...]] }]
//                   Badges are tagged automatically: PK → primary_key,
//                   FK → foreign_key, IDX → index; a null cell → null_value.
// example.relations [{ from: 'orders.user_id', to: 'users.id', label, part }]
// example.code      { title, lang: 'sql' | 'js' | 'bash', text, part, marks: [{ text, part }] }
// example.chips     [{ part, label, code }]  small labelled buttons under the code
// example.cases     one per variant key:
//   { code, result, tone, activeChip,
//     highlight: [{ table, rows: [i], cols: ['name'], tone: 'selected'|'new'|'changed'|'deleted' }],
//     addRows: { table: [[...]] }, addColumns: { table: [{ name, type, part, values }] },
//     setCells: { table: [[rowIndex, 'column', newValue]] } }
// ─────────────────────────────────────────────────────────────────────────────

export default [
  // ═══════════════════════════════════════════════════════════════════════════
  // FULL REFERENCE BOARD: Users table
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: 'users-table',
    title: 'Users table',
    type: 'database',
    difficulty: 'beginner',
    featured: true,
    description: 'A real-looking table of users and the query that reads it. Switch variants to see why an index makes one query 300× faster.',
    example: {
      size: [760, 430],
      runLabel: 'Run query',
      tables: [
        {
          name: 'users', x: 30, y: 28, part: 'table', typesPart: 'schema', rowPart: { index: 2, part: 'row' },
          columns: [
            { name: 'id', type: 'serial', pk: true },
            { name: 'email', type: 'text', index: true, part: 'column' },
            { name: 'name', type: 'text' },
            { name: 'plan', type: 'text' },
            { name: 'created_at', type: 'timestamptz' },
          ],
          rows: [
            [1, 'ana@mail.com', 'Ana Cruz', 'pro', '2026-01-04'],
            [2, 'ben@mail.com', 'Ben Ito', 'free', '2026-02-11'],
            [3, 'cara@mail.com', null, 'free', '2026-03-22'],
            [4, 'dev@mail.com', 'Dev Shah', 'pro', '2026-05-30'],
          ],
        },
      ],
      code: { title: 'query.sql', lang: 'sql', text: "SELECT id, name\nFROM users\nWHERE email = 'ben@mail.com';", part: 'query' },
      cases: {
        by_email: {
          result: '1 row · 0.4 ms · Index Scan on users_email_idx', tone: 'ok',
          highlight: [{ table: 'users', rows: [1], cols: ['email'], tone: 'selected' }],
        },
        all: {
          code: 'SELECT *\nFROM users\nORDER BY created_at DESC\nLIMIT 20;',
          result: '4 rows · 0.3 ms', tone: 'ok',
          highlight: [{ table: 'users', rows: [0, 1, 2, 3], tone: 'selected' }],
        },
        by_name: {
          code: "SELECT *\nFROM users\nWHERE name = 'Dev Shah';",
          result: '1 row · 120 ms · Seq Scan (no index on name: every row was read)', tone: 'warn',
          highlight: [{ table: 'users', rows: [3], cols: ['name'], tone: 'selected' }],
        },
        insert: {
          code: "INSERT INTO users (email, name, plan)\nVALUES ('eli@mail.com', 'Eli Park', 'free');",
          result: 'INSERT 0 1 · 1.1 ms', tone: 'ok',
          addRows: { users: [[5, 'eli@mail.com', 'Eli Park', 'free', '2026-12-20']] },
          highlight: [{ table: 'users', rows: [4], tone: 'new' }],
        },
      },
    },
    parts: [
      { key: 'table', term: 'Table', definition: 'A named collection of rows that all have the same columns, like one sheet in a spreadsheet.', agent: 'Create a users table with columns id, email, name, plan and created_at.', vague: 'Make a place to store users.', precise: 'CREATE TABLE users (id serial PRIMARY KEY, email text UNIQUE NOT NULL, name text, plan text NOT NULL DEFAULT \'free\', created_at timestamptz DEFAULT now()).', x: 7, y: 8 },
      { key: 'column', term: 'Column (field)', definition: 'One kind of information every row has, like email.', agent: 'Add a NOT NULL email column with a unique constraint to the users table.', vague: 'Users need an email.', precise: 'ALTER TABLE users ADD COLUMN email text NOT NULL UNIQUE.', x: 30, y: 14 },
      { key: 'row', term: 'Row (record)', definition: 'One item in the table: here, one user.', agent: 'Return each user row as an object with id, email, name and plan only (never the password hash).', vague: 'Get the user data.', precise: 'SELECT id, email, name, plan FROM users WHERE id = $1.', x: 7, y: 40 },
      { key: 'primary_key', term: 'Primary key', definition: 'A column whose value is unique for every row, used to point at exactly one row. Usually id.', agent: 'Use an auto-increment integer id as the primary key of every table.', vague: 'Give users an id.', precise: 'id serial PRIMARY KEY on users; reference it as users.id elsewhere.', x: 9, y: 14 },
      { key: 'schema', term: 'Schema (data types)', definition: 'The plan of the table: its columns, their types (text, number, date) and rules.', agent: 'Store created_at as timestamptz (with time zone) and plan as an enum of free, pro and team.', vague: 'Fix the date format.', precise: 'created_at timestamptz NOT NULL DEFAULT now(); plan enum (free, pro, team).', x: 48, y: 20 },
      { key: 'index', term: 'Index', definition: 'A sorted lookup list for one column, like the index at the back of a book. Makes searches fast.', agent: 'Add an index on users.email because we look users up by email at every login.', vague: 'Make login faster.', precise: 'CREATE UNIQUE INDEX users_email_idx ON users (email).', x: 34, y: 14, measure: '0.4 ms vs 120 ms' },
      { key: 'null_value', term: 'NULL', definition: 'An empty cell: the value is unknown or missing. Not the same as 0 or "".', agent: 'Allow name to be NULL, and show "No name yet" in the UI when it is.', vague: 'Handle empty names.', precise: 'name text NULL; UI: user.name ?? "No name yet".', x: 46, y: 40 },
      { key: 'query', term: 'Query (SQL)', definition: 'A question you ask the database, written in SQL.', agent: 'Write a query that returns the 20 newest users, newest first.', vague: 'Show recent users.', precise: 'SELECT * FROM users ORDER BY created_at DESC LIMIT 20.', x: 10, y: 75 },
      { key: 'result', term: 'Result & query time', definition: 'What came back (how many rows) and how long it took.', agent: 'Log any query slower than 100 ms with its SQL so we can add an index.', vague: 'Find slow stuff.', precise: 'Enable slow-query logging at 100 ms (log_min_duration_statement = 100).', x: 70, y: 93, measure: '0.4 ms' },
    ],
    variants: [
      { key: 'by_email', name: 'Find by email (indexed)', description: 'Uses the index, so it is instant.' },
      { key: 'all', name: 'List all', description: 'Read every row, newest first.' },
      { key: 'by_name', name: 'Find by name (no index)', description: 'Must read every row, so it is slow on big tables.' },
      { key: 'insert', name: 'Insert a row', description: 'Add a new user.' },
    ],
    flows: [
      {
        title: 'How a query reaches the table',
        steps: [
          { label: 'Server code', detail: 'prisma.user.findUnique(...)', ms: 0 },
          { label: 'ORM', detail: 'Turns it into SQL', ms: 1 },
          { label: 'Database', detail: 'Plans the query', ms: 0.1 },
          { label: 'Index lookup', detail: 'users_email_idx', ms: 0.3 },
          { label: 'Rows back', detail: 'As JavaScript objects', ms: 1 },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // Simple database boards
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: 'relationships',
    title: 'Foreign keys & relationships',
    type: 'database',
    difficulty: 'intermediate',
    description: 'How two tables point at each other. One user has many orders.',
    example: {
      size: [760, 420],
      runLabel: 'Run query',
      tables: [
        {
          name: 'users', x: 30, y: 40,
          columns: [{ name: 'id', type: 'serial', pk: true }, { name: 'name', type: 'text' }],
          rows: [[1, 'Ana'], [2, 'Ben']],
        },
        {
          name: 'orders', x: 400, y: 40,
          columns: [{ name: 'id', type: 'serial', pk: true }, { name: 'user_id', type: 'int', fk: true }, { name: 'total', type: 'numeric' }],
          rows: [[101, 1, 24.5], [102, 1, 8], [103, 2, 61], [104, 1, 13.2], [105, 2, 5]],
        },
      ],
      relations: [{ from: 'orders.user_id', to: 'users.id', label: '1 → many', part: 'relationship' }],
      code: { title: 'query.sql', lang: 'sql', text: 'SELECT *\nFROM orders\nWHERE user_id = 1;', part: 'query', marks: [{ text: 'JOIN', part: 'join' }] },
      cases: {
        one_to_many: {
          result: '3 rows · Ana has 3 orders', tone: 'ok',
          highlight: [{ table: 'users', rows: [0], tone: 'selected' }, { table: 'orders', rows: [0, 1, 3], cols: ['user_id'], tone: 'selected' }],
        },
        join: {
          code: 'SELECT users.name, orders.total\nFROM orders\nJOIN users ON users.id = orders.user_id;',
          result: '5 rows · each order with its user name', tone: 'ok',
          highlight: [{ table: 'users', rows: [0, 1], tone: 'selected' }, { table: 'orders', rows: [0, 1, 2, 3, 4], tone: 'selected' }],
        },
      },
    },
    parts: [
      { key: 'foreign_key', term: 'Foreign key', definition: 'A column that stores the primary key of a row in another table, linking the two.', agent: 'Add orders.user_id as a foreign key to users.id with ON DELETE CASCADE.', vague: 'Connect orders to users.', precise: 'orders.user_id int NOT NULL REFERENCES users(id) ON DELETE CASCADE.', x: 64, y: 16 },
      { key: 'relationship', term: 'One-to-many relationship', definition: 'One row here matches many rows there: one user, many orders.', agent: 'Model a one-to-many relationship: a user has many orders, each order belongs to one user.', vague: 'Users have orders.', precise: 'Prisma: User { orders Order[] }, Order { user User @relation(fields: [userId], references: [id]) }.', x: 50, y: 14 },
      { key: 'join', term: 'JOIN', definition: 'A query that combines rows from two tables using the foreign key.', agent: 'Return each order with its user\'s name using a JOIN, not one query per order.', vague: 'Show names on orders.', precise: 'One query: SELECT o.*, u.name FROM orders o JOIN users u ON u.id = o.user_id (avoid N+1).', x: 20, y: 80 },
      { key: 'query', term: 'Filter by foreign key', definition: 'Finding all child rows for one parent: all orders of user 1.', agent: 'Add an index on orders.user_id so "orders for this user" stays fast.', vague: 'Make order history faster.', precise: 'CREATE INDEX orders_user_id_idx ON orders (user_id).', x: 10, y: 72 },
    ],
    variants: [
      { key: 'one_to_many', name: 'One-to-many', description: 'All orders for user 1.' },
      { key: 'join', name: 'JOIN', description: 'Orders combined with user names.' },
    ],
  },
  {
    slug: 'crud',
    title: 'CRUD: create, read, update, delete',
    type: 'database',
    description: 'The four basic things you do with data, and the SQL word for each.',
    example: {
      size: [760, 420],
      runLabel: 'Run query',
      tables: [
        {
          name: 'users', x: 190, y: 30,
          columns: [{ name: 'id', type: 'serial', pk: true }, { name: 'name', type: 'text' }, { name: 'plan', type: 'text' }],
          rows: [[1, 'Ana', 'pro'], [2, 'Ben', 'free'], [3, 'Cara', 'free']],
        },
      ],
      code: { title: 'query.sql', lang: 'sql', text: "INSERT INTO users (name, plan)\nVALUES ('Dee', 'free');", part: 'query' },
      chips: [
        { part: 'create', label: 'Create', code: 'INSERT' },
        { part: 'read', label: 'Read', code: 'SELECT' },
        { part: 'update', label: 'Update', code: 'UPDATE' },
        { part: 'delete', label: 'Delete', code: 'DELETE' },
      ],
      cases: {
        create: { activeChip: 'create', result: 'INSERT 0 1', tone: 'ok', addRows: { users: [[4, 'Dee', 'free']] }, highlight: [{ table: 'users', rows: [3], tone: 'new' }] },
        read: { activeChip: 'read', code: "SELECT *\nFROM users\nWHERE plan = 'free';", result: '2 rows', tone: 'ok', highlight: [{ table: 'users', rows: [1, 2], tone: 'selected' }] },
        update: { activeChip: 'update', code: "UPDATE users\nSET plan = 'pro'\nWHERE id = 2;", result: 'UPDATE 1', tone: 'ok', setCells: { users: [[1, 'plan', 'pro']] }, highlight: [{ table: 'users', rows: [1], cols: ['plan'], tone: 'changed' }] },
        delete: { activeChip: 'delete', code: 'DELETE FROM users\nWHERE id = 3;', result: 'DELETE 1', tone: 'error', highlight: [{ table: 'users', rows: [2], tone: 'deleted' }] },
      },
    },
    parts: [
      { key: 'create', term: 'Create (INSERT)', definition: 'Add a new row.', agent: 'Add a "New user" form that creates a row with POST /users and returns 201 with the new id.', vague: 'Let me add users.', precise: 'POST /users → INSERT INTO users … RETURNING id → 201 { id }.', x: 30, y: 92 },
      { key: 'read', term: 'Read (SELECT)', definition: 'Get rows without changing them.', agent: 'Show the users list from GET /users, 20 per page.', vague: 'Show the users.', precise: 'GET /users?page=1 → SELECT … LIMIT 20 OFFSET 0.', x: 43, y: 92 },
      { key: 'update', term: 'Update (UPDATE)', definition: 'Change values in rows that already exist.', agent: 'Let admins change a user\'s plan with PATCH /users/:id { plan }.', vague: 'Let me edit users.', precise: 'PATCH /users/:id → UPDATE users SET plan = $1 WHERE id = $2.', x: 56, y: 92 },
      { key: 'delete', term: 'Delete (DELETE)', definition: 'Remove rows. Usually needs a confirmation in the UI.', agent: 'Add a soft delete: set deleted_at instead of removing the row, and hide deleted users from lists.', vague: 'Let me remove users.', precise: 'DELETE /users/:id → UPDATE users SET deleted_at = now(); filter deleted_at IS NULL.', x: 69, y: 92 },
      { key: 'query', term: 'WHERE clause', definition: 'The part of a query that picks which rows it affects. Without it, UPDATE and DELETE change every row!', agent: 'Every UPDATE and DELETE must include a WHERE clause on the primary key.', vague: 'Be careful with deletes.', precise: 'Reject UPDATE/DELETE without WHERE id = $1 in code review.', x: 10, y: 72 },
    ],
    variants: [
      { key: 'create', name: 'Create', description: 'INSERT a row.' },
      { key: 'read', name: 'Read', description: 'SELECT rows.' },
      { key: 'update', name: 'Update', description: 'UPDATE a value.' },
      { key: 'delete', name: 'Delete', description: 'DELETE a row.' },
    ],
  },
  {
    slug: 'migration',
    title: 'Migration',
    type: 'database',
    difficulty: 'intermediate',
    description: 'A saved, step-by-step change to the database structure, so every computer ends up with the same tables.',
    example: {
      size: [760, 400],
      runLabel: 'Apply migration',
      tables: [
        {
          name: 'users', x: 200, y: 30,
          columns: [{ name: 'id', type: 'serial', pk: true }, { name: 'email', type: 'text' }],
          rows: [[1, 'ana@mail.com'], [2, 'ben@mail.com']],
        },
      ],
      code: { title: 'migrations/20261220_add_avatar_url/migration.sql', lang: 'sql', text: 'ALTER TABLE users\nADD COLUMN avatar_url TEXT;', part: 'migration' },
      chips: [{ part: 'migrate_command', label: 'Run', code: 'npx prisma migrate dev' }],
      cases: {
        before: { result: 'Pending: 1 migration not applied yet', tone: 'warn' },
        after: {
          activeChip: 'migrate_command', result: 'Applied 1 migration · 18 ms', tone: 'ok',
          addColumns: { users: [{ name: 'avatar_url', type: 'text', part: 'new_column', values: [null, null] }] },
        },
      },
    },
    parts: [
      { key: 'migration', term: 'Migration file', definition: 'A file with the SQL that changes the structure. It is saved in Git and runs once on each database.', agent: 'Create a migration that adds a nullable avatar_url text column to users. Do not edit old migrations.', vague: 'Add avatars to the database.', precise: 'New migration add_avatar_url: ALTER TABLE users ADD COLUMN avatar_url text NULL.', x: 10, y: 70 },
      { key: 'new_column', term: 'Schema change', definition: 'The new or changed column the migration creates.', agent: 'Add the column as nullable first, backfill values, then make it NOT NULL in a second migration.', vague: 'Add a required column.', precise: 'Migration 1: add nullable; script: backfill; Migration 2: SET NOT NULL.', x: 62, y: 14 },
      { key: 'migrate_command', term: 'Migrate command', definition: 'The command that runs pending migrations against a database.', agent: 'Run prisma migrate deploy in the production deploy step, before the new code starts.', vague: 'Update the production database.', precise: 'Deploy script: npx prisma migrate deploy && node src/index.js.', x: 30, y: 92 },
    ],
    variants: [
      { key: 'before', name: 'Before', description: 'The migration exists but has not run.' },
      { key: 'after', name: 'After', description: 'The column now exists.' },
    ],
  },
  {
    slug: 'seed-data',
    title: 'Seed data',
    type: 'database',
    description: 'Starter rows put into an empty database so the app has something to show while you build it.',
    example: {
      size: [760, 330],
      runLabel: 'Run seed',
      tables: [
        {
          name: 'products', x: 470, y: 40, rowPart: { index: 0, part: 'seed_rows' },
          columns: [{ name: 'id', type: 'serial', pk: true }, { name: 'name', type: 'text' }, { name: 'price', type: 'numeric' }],
          rows: [],
        },
      ],
      code: {
        title: 'prisma/seed.js', lang: 'js', part: 'seed_file', x: 30, y: 30, w: 410,
        text: "await prisma.product.createMany({\n  data: [\n    { name: 'Desk lamp', price: 39 },\n    { name: 'Notebook', price: 6 },\n    { name: 'Mug', price: 12 },\n  ],\n})",
      },
      chips: [{ part: 'seed_command', label: 'Run', code: 'npm run db:seed' }],
      cases: {
        empty: { result: 'products: 0 rows', tone: 'warn' },
        seeded: {
          activeChip: 'seed_command', result: 'Seeded 3 products', tone: 'ok',
          addRows: { products: [[1, 'Desk lamp', 39], [2, 'Notebook', 6], [3, 'Mug', 12]] },
          highlight: [{ table: 'products', rows: [0, 1, 2], tone: 'new' }],
        },
      },
    },
    parts: [
      { key: 'seed_file', term: 'Seed file', definition: 'A script that inserts starter data.', agent: 'Write prisma/seed.js that creates 3 sample products and is safe to run twice (upsert by name).', vague: 'Add some test data.', precise: 'seed.js: upsert 3 products by unique name so re-running does not duplicate.', x: 6, y: 18 },
      { key: 'seed_rows', term: 'Seed rows', definition: 'The rows the seed script created.', agent: 'Use realistic seed rows (real-looking names and prices) so layouts are tested with real lengths.', vague: 'Make test data better.', precise: 'Seed 3–20 products with realistic names (8–40 chars) and prices 1–500.', x: 64, y: 45 },
      { key: 'seed_command', term: 'Seed command', definition: 'The command that runs the seed script.', agent: 'Add an npm script "db:seed" that runs the seed file, and document it in the README.', vague: 'Make seeding easy.', precise: 'package.json: "db:seed": "node prisma/seed.js"; README setup step 4.', x: 20, y: 80 },
    ],
    variants: [
      { key: 'empty', name: 'Empty database', description: 'Tables exist but have no rows.' },
      { key: 'seeded', name: 'Seeded', description: 'Starter rows were added.' },
    ],
  },
]
