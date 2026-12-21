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
  // SQL and NoSQL: the same data stored two ways, then two kinds of NoSQL.
  // collections / stores are drawn by client/src/examples/renderers/Documents.jsx
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: 'sql-vs-nosql',
    title: 'SQL vs NoSQL',
    type: 'database',
    difficulty: 'beginner',
    featured: true,
    description: 'The same user and orders stored two ways: in SQL tables linked by keys, and in one NoSQL document with the orders inside it.',
    example: {
      size: [860, 620],
      runLabel: 'Run',
      tables: [
        {
          name: 'users', x: 100, y: 24, part: 'sql_database', typesPart: 'fixed_schema',
          columns: [
            { name: 'id', type: 'serial', pk: true },
            { name: 'name', type: 'text' },
            { name: 'email', type: 'text' },
          ],
          rows: [
            [1, 'Ana Cruz', 'ana@mail.com'],
            [2, 'Ben Ito', 'ben@mail.com'],
          ],
        },
        {
          name: 'orders', x: 100, y: 186,
          columns: [
            { name: 'id', type: 'serial', pk: true },
            { name: 'user_id', type: 'int', fk: true },
            { name: 'item', type: 'text' },
            { name: 'total', type: 'int' },
          ],
          rows: [
            [10, 1, 'Mug', 24],
            [11, 1, 'Lamp', 48],
          ],
        },
      ],
      relations: [{ from: 'orders.user_id', to: 'users.id', label: 'user_id', part: 'join' }],
      collections: [
        {
          name: 'users', x: 464, y: 24, w: 372, part: 'nosql_database',
          marks: { orders: 'embedding' },
          docPart: { index: 1, part: 'flexible_schema' },
          docs: [
            { _id: 1, name: 'Ana Cruz', email: 'ana@mail.com', orders: [{ item: 'Mug', total: 24 }, { item: 'Lamp', total: 48 }] },
            { _id: 2, name: 'Ben Ito', nickname: 'benny' },
          ],
        },
      ],
      code: {
        title: 'same question, two databases',
        lang: 'sql',
        text: '-- SQL: join two tables when you read\nSELECT * FROM users JOIN orders ON orders.user_id = users.id\nWHERE users.id = 1;\n\n-- NoSQL: one document already holds everything\ndb.users.findOne({ _id: 1 })',
        part: 'query',
        marks: [{ text: 'JOIN', part: 'join' }],
      },
      cases: {
        read: {
          result: 'SQL: 2 rows built from 2 tables · NoSQL: 1 document, no join', tone: 'ok',
          highlight: [{ table: 'users', rows: [0], tone: 'selected' }, { table: 'orders', rows: [0, 1], tone: 'selected' }],
          highlightDocs: [{ collection: 'users', docs: [0], tone: 'selected' }],
        },
        new_field: {
          code: '-- SQL: every row gets the new column, through a migration\nALTER TABLE users ADD COLUMN phone text;\n\n-- NoSQL: just save the new field on one document\ndb.users.updateOne({ _id: 2 }, { $set: { phone: "0917 555 0101" } })',
          result: 'SQL: schema changed for all rows (NULL until filled) · NoSQL: only Ben has a phone', tone: 'ok',
          addColumns: { users: [{ name: 'phone', type: 'text', values: [null, null] }] },
          setFields: { users: [[1, 'phone', '0917 555 0101']] },
        },
      },
    },
    parts: [
      { key: 'sql_database', term: 'SQL (relational) database', definition: 'Stores data in tables of rows and columns, and links tables with keys. Examples: PostgreSQL, MySQL, SQLite.', agent: 'Use PostgreSQL for this app: users, orders and products as separate tables linked by foreign keys.', vague: 'Use a normal database.', precise: 'Store users, orders and products in PostgreSQL tables; orders.user_id references users.id.' },
      { key: 'nosql_database', term: 'NoSQL database', definition: 'Any database that does not store data in tables: documents (MongoDB, Firestore), key-value pairs (Redis), graphs or wide columns.', agent: 'Store each user as one MongoDB document with their settings inside it.', vague: 'Use a NoSQL thing.', precise: 'Use a MongoDB "users" collection; one document per user with settings embedded.' },
      { key: 'fixed_schema', term: 'Fixed schema', definition: 'In SQL, every row must have the same columns with the same types. Changing them means a migration.', agent: 'Add a phone column to users with a migration and backfill it with NULL.', vague: 'Add phone numbers.', precise: 'Migration: ALTER TABLE users ADD COLUMN phone text; existing rows get NULL.' },
      { key: 'flexible_schema', term: 'Flexible schema (schemaless)', definition: 'In a document database, each document can have different fields. Ben has a nickname and no orders; nothing breaks.', agent: 'Allow an optional nickname field on user documents, and treat it as missing when it is not there.', vague: 'Let users have extra info.', precise: 'Optional "nickname" field on user documents; read it as user.nickname ?? null.' },
      { key: 'join', term: 'JOIN', definition: 'Combining rows from two tables at read time, by matching a key in one to a key in the other.', agent: 'Return each order with its customer name by joining orders to users on user_id.', vague: 'Get orders with the user.', precise: 'SELECT orders.*, users.name FROM orders JOIN users ON users.id = orders.user_id.' },
      { key: 'embedding', term: 'Embedding (nested data)', definition: 'Storing related data inside the document that owns it, like orders inside the user. One read gets it all, but the same data may be copied in many places.', agent: 'Embed the last 5 orders inside each user document so the profile loads in one read.', vague: 'Put the orders with the user.', precise: 'User document gets "recentOrders": an array of the last 5 { item, total } objects.' },
      { key: 'query', term: 'Query (SQL vs NoSQL)', definition: 'SQL databases are asked in SQL. Document databases have their own query language, like MongoDB\'s find().', agent: 'Write the same lookup as an SQL query and as a MongoDB find() so we can compare them.', vague: 'Get the data.', precise: 'SQL: SELECT * FROM users WHERE id = 1. MongoDB: db.users.findOne({ _id: 1 }).' },
    ],
    variants: [
      { key: 'read', name: 'Read a user with orders', description: 'SQL joins two tables; NoSQL reads one document.' },
      { key: 'new_field', name: 'Add a new field', description: 'SQL changes the whole table; NoSQL changes one document.' },
    ],
  },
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

  {
    slug: 'document-database',
    title: 'Document database (NoSQL)',
    type: 'database',
    difficulty: 'beginner',
    description: 'A MongoDB-style collection of products. Each product is a JSON document; find, insert and update them.',
    example: {
      size: [840, 760],
      runLabel: 'Run',
      collections: [
        {
          name: 'products', x: 24, y: 20, w: 792, columns: 2, part: 'collection',
          marks: { _id: 'document_id', name: 'field', tags: 'array_field', stock: 'nested_object' },
          docPart: { index: 0, part: 'document' },
          docs: [
            { _id: 'p_101', name: 'Desk lamp', price: 48, tags: ['lighting', 'sale'], stock: { warehouse: 'Manila', qty: 12 } },
            { _id: 'p_102', name: 'Clay mug', price: 18, tags: ['kitchen'], stock: { warehouse: 'Cebu', qty: 0 } },
            { _id: 'p_103', name: 'Linen throw', price: 64, color: 'sand', stock: { warehouse: 'Manila', qty: 5 } },
          ],
        },
      ],
      code: { title: 'query.js', lang: 'js', text: 'db.products.find({ price: { $lt: 30 } })', part: 'query' },
      cases: {
        cheap: {
          result: '1 document · 0.3 ms', tone: 'ok',
          highlightDocs: [{ collection: 'products', docs: [1], tone: 'selected' }],
        },
        nested: {
          code: 'db.products.find({\n  "stock.warehouse": "Manila"\n})',
          result: '2 documents · filtered on a nested field', tone: 'ok',
          highlightDocs: [{ collection: 'products', docs: [0, 2], tone: 'selected' }],
        },
        insert: {
          code: 'db.products.insertOne({\n  name: "Plant pot",\n  price: 22,\n  material: "terracotta"\n})',
          result: 'Inserted 1 document · _id: p_104', tone: 'ok',
          addDocs: { products: [{ _id: 'p_104', name: 'Plant pot', price: 22, material: 'terracotta' }] },
        },
        update: {
          code: 'db.products.updateOne(\n  { _id: "p_102" },\n  { $set: { "stock.qty": 30 } }\n)',
          result: 'Matched 1 · Modified 1', tone: 'ok',
          setFields: { products: [[1, 'stock', { warehouse: 'Cebu', qty: 30 }]] },
          highlightDocs: [{ collection: 'products', docs: [1], tone: 'changed' }],
        },
      },
    },
    parts: [
      { key: 'collection', term: 'Collection', definition: 'A group of documents, like a table in SQL but without fixed columns.', agent: 'Create a "products" collection in MongoDB and add an index on price.', vague: 'Make a products place.', precise: 'db.createCollection("products"); db.products.createIndex({ price: 1 }).' },
      { key: 'document', term: 'Document', definition: 'One record, written as JSON: a set of fields and values. Like a row, but it can hold lists and objects inside it.', agent: 'Store each product as one document with name, price, tags and stock.', vague: 'Save the product.', precise: 'Insert { name, price, tags: [], stock: { warehouse, qty } } into products.' },
      { key: 'document_id', term: 'Document ID (_id)', definition: 'The unique id every document has, like a primary key. MongoDB creates one for you if you don\'t.', agent: 'Use the document _id in product URLs: /products/:id.', vague: 'Give products an id.', precise: 'Route /products/:id looks up db.products.findOne({ _id: id }).' },
      { key: 'field', term: 'Field (key-value pair)', definition: 'One named piece of a document: a key like "name" and its value like "Desk lamp".', agent: 'Add a "description" field (text) to product documents.', vague: 'Add a description.', precise: 'Products get an optional "description": string field, max 500 characters.' },
      { key: 'nested_object', term: 'Nested object (subdocument)', definition: 'An object inside a document, like stock with its own warehouse and qty.', agent: 'Group stock info into a nested "stock" object with warehouse and qty.', vague: 'Organize the stock info.', precise: 'Replace top-level warehouse/qty with "stock": { warehouse, qty }.' },
      { key: 'array_field', term: 'Array field', definition: 'A field that holds a list, like tags. You can search inside it.', agent: 'Store product tags as an array and let the API filter by tag.', vague: 'Add tags.', precise: '"tags": string[]; GET /products?tag=sale → find({ tags: "sale" }).' },
      { key: 'query', term: 'Query filter', definition: 'An object that describes which documents you want, like { price: { $lt: 30 } } for "price less than 30".', agent: 'Return products under $30 sorted by price, cheapest first.', vague: 'Show cheap stuff.', precise: 'db.products.find({ price: { $lt: 30 } }).sort({ price: 1 }).' },
      { key: 'result', term: 'Result', definition: 'What came back: how many documents matched and how long it took.', agent: 'Log queries that return more than 1,000 documents so we can add paging.', vague: 'Watch for big results.', precise: 'Warn in logs when a find() returns > 1,000 documents; add limit/skip paging.' },
    ],
    variants: [
      { key: 'cheap', name: 'Find under $30', description: 'Filter on a normal field.' },
      { key: 'nested', name: 'Find by warehouse', description: 'Filter on a field inside a nested object.' },
      { key: 'insert', name: 'Insert a document', description: 'A new product with a field the others do not have.' },
      { key: 'update', name: 'Update a field', description: 'Change one value inside one document.' },
    ],
  },
  {
    slug: 'key-value-store',
    title: 'Key-value store (NoSQL)',
    type: 'database',
    difficulty: 'beginner',
    description: 'A Redis-style store: every value is saved under a key, often with an expiry time. Used for sessions, carts, counters and caches.',
    example: {
      size: [760, 400],
      runLabel: 'Run',
      stores: [
        {
          name: 'redis', x: 24, y: 24, w: 560, part: 'store',
          keyPart: 'key', valuePart: 'value', ttlPart: 'ttl', namespacePart: 'namespace',
          entries: [
            ['session:7f3a', '{ "userId": 1, "plan": "pro" }', '29 min'],
            ['cart:1', '["p_101", "p_102"]', null],
            ['views:p_101', '1204', null],
            ['rate:203.0.113.7', '41', '48 s'],
          ],
        },
      ],
      code: { title: 'redis-cli', lang: 'bash', text: 'GET session:7f3a', part: 'command' },
      cases: {
        get: {
          result: '"{ \\"userId\\": 1, \\"plan\\": \\"pro\\" }" · 0.1 ms', tone: 'ok',
          highlightKeys: [{ store: 'redis', keys: ['session:7f3a'], tone: 'selected' }],
        },
        set: {
          code: 'SET session:9b21 \'{ "userId": 4 }\' EX 1800',
          result: 'OK · expires in 30 min', tone: 'ok',
          setKeys: { redis: [['session:9b21', '{ "userId": 4 }', '30 min']] },
        },
        incr: {
          code: 'INCR views:p_101',
          result: '(integer) 1205', tone: 'ok',
          setKeys: { redis: [['views:p_101', '1205', null]] },
          highlightKeys: [{ store: 'redis', keys: ['views:p_101'], tone: 'changed' }],
        },
        expired: {
          code: 'GET session:old1',
          result: '(nil): that key expired and was deleted', tone: 'warn',
        },
      },
    },
    parts: [
      { key: 'store', term: 'Key-value store', definition: 'The simplest kind of NoSQL database: you save a value under a key and get it back by that key. Very fast. Example: Redis.', agent: 'Store user sessions in Redis instead of the main database.', vague: 'Make sessions faster.', precise: 'Keep sessions in Redis as session:<id> with a 30-minute expiry.' },
      { key: 'key', term: 'Key', definition: 'The unique name you save and look up a value by, like session:7f3a.', agent: 'Name session keys session:<sessionId>.', vague: 'Save the session somewhere.', precise: 'SET session:<sessionId> <json> EX 1800.' },
      { key: 'value', term: 'Value', definition: 'What is stored under the key: text, a number, or JSON written as text.', agent: 'Store the cart as a JSON array of product ids under cart:<userId>.', vague: 'Remember the cart.', precise: 'SET cart:<userId> \'["p_101","p_102"]\' (no expiry).' },
      { key: 'ttl', term: 'TTL (time to live)', definition: 'How long until the key deletes itself. Good for things that should expire, like a login session.', agent: 'Expire sessions 30 minutes after the last request.', vague: 'Log people out after a while.', precise: 'On each request: EXPIRE session:<id> 1800.', measure: '30 min' },
      { key: 'namespace', term: 'Key prefix (namespace)', definition: 'The first part of a key, like session: or cart:, that groups keys of the same kind.', agent: 'Prefix every key with its kind (session:, cart:, rate:) so they never clash.', vague: 'Organize the keys.', precise: 'Key format <kind>:<id>, e.g. session:7f3a, cart:42, rate:<ip>.' },
      { key: 'command', term: 'Command (GET, SET, INCR)', definition: 'Key-value stores are used with short commands: SET saves, GET reads, INCR adds one to a number.', agent: 'Count product views with INCR views:<productId> on each page view.', vague: 'Count views.', precise: 'INCR views:<productId> on page load; read with GET.' },
      { key: 'result', term: 'Reply', definition: 'What the store answers: the value, OK, a number, or (nil) when the key does not exist.', agent: 'When the session key returns (nil), treat the user as logged out.', vague: 'Handle missing sessions.', precise: 'GET session:<id> → (nil) means expired: clear the cookie and redirect to /login.' },
    ],
    variants: [
      { key: 'get', name: 'Read a session', description: 'GET by key.' },
      { key: 'set', name: 'Save with expiry', description: 'SET with EX (a TTL).' },
      { key: 'incr', name: 'Count a view', description: 'INCR adds one.' },
      { key: 'expired', name: 'Expired key', description: 'The key is gone after its TTL.' },
    ],
  },
]
