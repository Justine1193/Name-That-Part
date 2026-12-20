// ─────────────────────────────────────────────────────────────────────────────
// Hosting & tools boards: diagrams drawn by FlowDiagram (same format as
// backend.js). Nodes can also be shape: 'dot' (for Git commits).
// ─────────────────────────────────────────────────────────────────────────────

export default [
  // ═══════════════════════════════════════════════════════════════════════════
  // FULL REFERENCE BOARD: Deployment pipeline
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: 'deployment-pipeline',
    title: 'Deployment pipeline (CI/CD)',
    type: 'hosting',
    difficulty: 'intermediate',
    featured: true,
    description: 'How a code change travels from your laptop to real users: pushed, tested, built, tried on staging, then released to production.',
    example: {
      size: [820, 360],
      runLabel: 'Push commit',
      groups: [{ id: 'ci_cd', label: 'CI (runs on every push)', x: 262, y: 108, w: 250, h: 124 }],
      nodes: [
        { id: 'commit', label: 'Commit', sub: 'git push', x: 66, y: 170, w: 100, icon: 'code' },
        { id: 'repository', label: 'Repository', sub: 'GitHub · main', x: 192, y: 170, w: 108, icon: 'branch' },
        { id: 'tests', label: 'Tests', sub: '142 passed', x: 330, y: 170, w: 100, icon: 'check' },
        { id: 'build', label: 'Build', sub: 'vite build', x: 448, y: 170, w: 100, icon: 'gear' },
        { id: 'staging', label: 'Staging', sub: 'staging.shopco.com', x: 600, y: 170, w: 130, icon: 'server' },
        { id: 'production', label: 'Production', sub: 'shopco.com', x: 748, y: 170, w: 120, icon: 'globe' },
      ],
      edges: [
        { id: 'push', from: 'commit', to: 'repository' },
        { id: 'e2', from: 'repository', to: 'tests' },
        { id: 'e3', from: 'tests', to: 'build' },
        { id: 'deploy', from: 'build', to: 'staging', curve: 60, label: 'deploy', part: 'deployment' },
        { id: 'promote', from: 'staging', to: 'production', curve: 60, label: 'promote' },
      ],
      notes: [
        { id: 'version', text: 'v42 · a1b2c3d', x: 66, y: 250, mono: true },
        { id: 'rollback', text: '↩ rolled back to v41', x: 748, y: 260, hidden: true },
      ],
      cases: {
        passing: { path: ['push', 'e2', 'e3', 'deploy', 'promote'], message: 'Live on production · 4 min 10 s from push', tone: 'ok' },
        failing_tests: {
          path: ['push', 'e2'], fail: 'tests', tone: 'error',
          message: '3 tests failed: the pipeline stops, production is safe',
          patch: { tests: { sub: '3 failed' } },
        },
        awaiting_approval: {
          path: ['push', 'e2', 'e3', 'deploy'], tone: 'warn',
          message: 'On staging. Waiting for someone to approve production',
        },
        rollback: {
          path: ['push', 'e2', 'e3', 'deploy', 'promote'], fail: 'production', tone: 'error',
          message: 'Errors spiked after release, so production was rolled back in 30 s',
          patch: { rollback: { hidden: false } },
        },
      },
    },
    parts: [
      { key: 'commit', term: 'Commit', definition: 'A saved snapshot of your code changes with a message, like "Add login page".', agent: 'Commit the change with the message "fix(cart): keep quantity when page reloads".', vague: 'Save my work.', precise: 'git commit -m "fix(cart): keep quantity when page reloads".', x: 8, y: 47 },
      { key: 'repository', term: 'Repository (repo)', definition: 'The project folder with its full history of commits, usually hosted on GitHub.', agent: 'Push the branch to the shopco/web repository on GitHub.', vague: 'Put the code online.', precise: 'git push -u origin feature/cart-fix (repo: github.com/shopco/web).', x: 23, y: 47 },
      { key: 'ci_cd', term: 'CI/CD', definition: 'Continuous Integration (automatically test every change) and Continuous Delivery (automatically ship it).', agent: 'Add a GitHub Actions workflow that runs npm test and npm run build on every push and pull request.', vague: 'Set up automatic stuff.', precise: '.github/workflows/ci.yml: on [push, pull_request] → npm ci, npm test, npm run build.', x: 40, y: 30 },
      { key: 'tests', term: 'Automated tests', definition: 'Code that checks your code. If any test fails, the pipeline stops.', agent: 'Block deploys when any test fails, and show which test failed in the pull request.', vague: 'Don\'t ship broken code.', precise: 'Make the "test" job a required status check on main.', x: 40, y: 47, measure: '2 min 10 s' },
      { key: 'build', term: 'Build', definition: 'Turning source code into the optimized files that actually run.', agent: 'Build the client with vite build and upload dist/ as the deploy artifact.', vague: 'Make it production ready.', precise: 'npm run build → dist/; cache node_modules between runs.', x: 55, y: 47, measure: '40 s' },
      { key: 'deployment', term: 'Deployment (deploy)', definition: 'Putting a new version of the app on a server so people can use it.', agent: 'Deploy main automatically to staging after the build passes.', vague: 'Put it live.', precise: 'On green build of main → deploy to staging; production needs manual approval.', x: 64, y: 62 },
      { key: 'staging', term: 'Staging', definition: 'A private copy of production for a final check with real-like settings.', agent: 'Run the new version on staging.shopco.com with test payment keys before production.', vague: 'Test it somewhere first.', precise: 'Staging = production config + test keys + seed data, at staging.shopco.com.', x: 73, y: 47 },
      { key: 'production', term: 'Production', definition: 'The real live app that customers use.', agent: 'Promote the staging build to production only after approval, and keep the last 5 releases for rollback.', vague: 'Release it.', precise: 'Manual approval gate → promote same artifact to production; keep 5 previous releases.', x: 91, y: 47 },
      { key: 'rollback', term: 'Rollback', definition: 'Going back to the previous working version when a release goes wrong.', agent: 'Add a one-click rollback that redeploys the previous release if the error rate goes above 2% after a deploy.', vague: 'Undo bad releases.', precise: 'Auto-rollback to previous release when 5xx rate > 2% for 5 minutes after deploy.', x: 91, y: 72 },
    ],
    variants: [
      { key: 'passing', name: 'All green', description: 'Every step passed.' },
      { key: 'failing_tests', name: 'Tests fail', description: 'The pipeline stops at tests.' },
      { key: 'awaiting_approval', name: 'Waiting for approval', description: 'Live on staging only.' },
      { key: 'rollback', name: 'Rollback', description: 'Production went back to the last version.' },
    ],
    flows: [
      {
        title: 'From your commit to customers',
        steps: [
          { label: 'git push', detail: 'Code reaches GitHub', ms: 2000 },
          { label: 'Tests', detail: '142 tests', ms: 130000 },
          { label: 'Build', detail: 'vite build', ms: 40000 },
          { label: 'Staging', detail: 'Check it there', ms: 60000 },
          { label: 'Production', detail: 'After approval', ms: 60000 },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // Simple hosting & tools boards
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: 'domain-dns',
    title: 'Domain & DNS',
    type: 'hosting',
    description: 'How typing a name like shopco.com finds the right server: DNS turns the name into an IP address.',
    example: {
      size: [760, 330],
      runLabel: 'Visit site',
      nodes: [
        { id: 'browser', label: 'Browser', sub: 'you type a name', x: 100, y: 150, icon: 'browser' },
        { id: 'dns', label: 'DNS resolver', sub: 'phone book', x: 380, y: 150, w: 130, icon: 'globe' },
        { id: 'server', label: 'Server', sub: '203.0.113.10', x: 660, y: 150, icon: 'server' },
      ],
      edges: [
        { id: 'e1', from: 'browser', to: 'dns', label: 'where is shopco.com?' },
        { id: 'r1', from: 'dns', to: 'browser', curve: 60, label: '203.0.113.10', part: 'ip_address' },
        { id: 'e2', from: 'browser', to: 'server', curve: 130, label: 'connect' },
      ],
      notes: [
        { id: 'domain', text: 'shopco.com', x: 100, y: 64, mono: true },
        { id: 'dns_record', text: 'A   shopco.com → 203.0.113.10   TTL 3600', x: 380, y: 300, mono: true },
      ],
      cases: {
        first_visit: { path: ['e1', 'r1', 'e2'], message: 'DNS lookup 40 ms, then connect', tone: 'ok' },
        cached: { path: ['e2'], message: 'Answer cached (TTL 3600 s): no lookup needed', tone: 'ok' },
      },
    },
    parts: [
      { key: 'domain', term: 'Domain name', definition: 'The human-friendly name of a website, like shopco.com. You rent it from a registrar.', agent: 'Point the domain shopco.com and www.shopco.com to the production app, and redirect www to the bare domain.', vague: 'Connect my domain.', precise: 'A record shopco.com → 203.0.113.10; CNAME www → shopco.com; 301 www → apex.', x: 13, y: 19 },
      { key: 'dns', term: 'DNS', definition: 'The internet\'s phone book: it turns names into IP addresses.', agent: 'Manage DNS for shopco.com in Cloudflare and lower the TTL to 300 s before moving servers.', vague: 'Fix the DNS.', precise: 'Set TTL 300 on the A record 24 h before migration; switch IP; raise TTL back to 3600.', x: 50, y: 45 },
      { key: 'dns_record', term: 'DNS record', definition: 'One rule in DNS. An A record points a name to an IP; a CNAME points a name to another name.', agent: 'Add a CNAME record app.shopco.com → shopco-app.hosting.com.', vague: 'Add the subdomain.', precise: 'CNAME app → shopco-app.hosting.com, TTL 3600.', x: 50, y: 91 },
      { key: 'ip_address', term: 'IP address', definition: 'The number address of a computer on the internet, like 203.0.113.10.', agent: 'Give the production server a static IP so the DNS record never needs to change.', vague: 'Keep the address the same.', precise: 'Reserve a static IPv4 for the production server and use it in the A record.', x: 32, y: 26 },
    ],
    variants: [
      { key: 'first_visit', name: 'First visit', description: 'DNS lookup needed.' },
      { key: 'cached', name: 'Cached', description: 'The answer was remembered.' },
    ],
  },
  {
    slug: 'https-ssl',
    title: 'HTTPS & SSL certificates',
    type: 'hosting',
    description: 'The padlock: an encrypted connection, proven by a certificate, so nobody in between can read or change the data.',
    example: {
      size: [760, 320],
      runLabel: 'Connect',
      nodes: [
        { id: 'browser', label: 'Browser', sub: 'shows padlock', x: 110, y: 140, icon: 'lock' },
        { id: 'server', label: 'Server', sub: 'shopco.com', x: 650, y: 140, icon: 'server' },
      ],
      edges: [
        { id: 'e1', from: 'browser', to: 'server', label: 'TLS handshake', part: 'handshake' },
        { id: 'e2', from: 'browser', to: 'server', curve: 90, label: 'encrypted data', part: 'encryption' },
      ],
      notes: [
        { id: 'https', text: 'https://shopco.com', x: 110, y: 58, mono: true },
        { id: 'ssl_certificate', text: 'Certificate · shopco.com · valid until 2027-03-01', x: 560, y: 270 },
      ],
      cases: {
        valid: { path: ['e1', 'e2'], message: 'Secure connection · TLS 1.3', tone: 'ok' },
        expired: {
          path: ['e1'], fail: 'server', tone: 'error',
          message: 'Certificate expired, so the browser shows a full-page warning',
          patch: { ssl_certificate: { text: 'Certificate · EXPIRED 2026-11-30' }, browser: { sub: 'Not secure' } },
        },
      },
    },
    parts: [
      { key: 'https', term: 'HTTPS', definition: 'HTTP with encryption. The "s" means secure.', agent: 'Serve the whole site over HTTPS and redirect every http:// request to https:// with a 301.', vague: 'Make the site secure.', precise: 'Force HTTPS: 301 http → https; add HSTS header max-age=31536000.', x: 14, y: 18 },
      { key: 'ssl_certificate', term: 'SSL/TLS certificate', definition: 'A file that proves the server really is shopco.com. It expires and must be renewed.', agent: 'Use a Let\'s Encrypt certificate that renews automatically 30 days before it expires.', vague: 'Fix the certificate.', precise: 'Auto-renew TLS cert via ACME every 60 days; alert if < 14 days left.', x: 74, y: 84 },
      { key: 'handshake', term: 'TLS handshake', definition: 'The quick greeting where the browser checks the certificate and both sides agree on a secret key.', agent: 'Enable TLS 1.3 only and HTTP/2 to make the handshake faster.', vague: 'Make it load faster.', precise: 'Disable TLS < 1.2; prefer TLS 1.3; enable HTTP/2.', x: 50, y: 37 },
      { key: 'encryption', term: 'Encryption', definition: 'Scrambling data so only the browser and server can read it.', agent: 'Never send passwords or tokens over plain http, even in development tools.', vague: 'Protect passwords.', precise: 'All auth endpoints HTTPS only; set cookies with Secure flag.', x: 50, y: 72 },
    ],
    variants: [
      { key: 'valid', name: 'Valid certificate', description: 'The padlock shows.' },
      { key: 'expired', name: 'Expired certificate', description: 'Browsers block the site.' },
    ],
  },
  {
    slug: 'cdn',
    title: 'CDN (content delivery network)',
    type: 'hosting',
    description: 'Copies of your files kept on servers all over the world, so each visitor downloads from one near them.',
    example: {
      size: [760, 320],
      runLabel: 'Load image',
      groups: [{ id: 'cdn', label: 'CDN · 300+ cities', x: 245, y: 46, w: 170, h: 200 }],
      nodes: [
        { id: 'user', label: 'Visitor', sub: 'Manila', x: 95, y: 146, icon: 'user' },
        { id: 'edge_server', label: 'Edge server', sub: 'Singapore', x: 330, y: 146, w: 130, icon: 'cloud' },
        { id: 'origin', label: 'Origin server', sub: 'Virginia, USA', x: 640, y: 146, w: 140, icon: 'server' },
      ],
      edges: [
        { id: 'e1', from: 'user', to: 'edge_server', label: 'GET /logo.png' },
        { id: 'e2', from: 'edge_server', to: 'origin', label: 'not cached yet' },
        { id: 'e3', from: 'origin', to: 'edge_server', curve: 70, label: 'file + Cache-Control' },
        { id: 'r1', from: 'edge_server', to: 'user', curve: 70, label: '20 ms', part: 'latency' },
      ],
      cases: {
        hit: { path: ['e1', 'r1'], message: 'Cache hit at the edge · 20 ms', tone: 'ok' },
        miss: { path: ['e1', 'e2', 'e3', 'r1'], message: 'Cache miss: fetched from the origin once · 240 ms', tone: 'warn', patch: { r1: { label: '240 ms' } } },
      },
    },
    parts: [
      { key: 'cdn', term: 'CDN', definition: 'A network of servers around the world that keep copies of your files.', agent: 'Serve all static files (JS, CSS, images) through the CDN with long cache headers.', vague: 'Make images load faster abroad.', precise: 'Static assets via CDN; Cache-Control: public, max-age=31536000, immutable (hashed filenames).', x: 34, y: 16 },
      { key: 'edge_server', term: 'Edge server', definition: 'The CDN server closest to the visitor.', agent: 'Cache HTML at the edge for 60 seconds so popular pages load fast worldwide.', vague: 'Speed up pages.', precise: 'Edge cache HTML: s-maxage=60, stale-while-revalidate=300.', x: 43, y: 45 },
      { key: 'origin', term: 'Origin server', definition: 'Your real server, where the original files live.', agent: 'Only allow the CDN to reach the origin server, and purge the CDN cache after each deploy.', vague: 'Protect the server.', precise: 'Firewall origin to CDN IP ranges; purge cache in the deploy step.', x: 84, y: 45 },
      { key: 'latency', term: 'Latency', definition: 'The waiting time for data to travel. Shorter distance means lower latency.', agent: 'Measure time to first byte from Asia, Europe and the US, and keep it under 200 ms.', vague: 'Make it fast everywhere.', precise: 'Monitor TTFB from 3 regions; alert if p75 > 200 ms.', x: 28, y: 62, measure: '20 ms vs 240 ms' },
    ],
    variants: [
      { key: 'hit', name: 'Cache hit', description: 'The edge already had the file.' },
      { key: 'miss', name: 'Cache miss', description: 'The edge had to ask the origin.' },
    ],
  },
  {
    slug: 'git-workflow',
    title: 'Git: branch, commit, pull request',
    type: 'hosting',
    description: 'How teams change code safely: work on a branch, save commits, open a pull request, review, then merge into main.',
    example: {
      size: [760, 340],
      runLabel: 'Play history',
      groups: [{ id: 'repository', label: 'Repository · shopco/web', x: 20, y: 26, w: 720, h: 288 }],
      nodes: [
        { id: 'm1', label: '9c1e', x: 150, y: 110, shape: 'dot' },
        { id: 'm2', label: '4b7a', x: 270, y: 110, shape: 'dot' },
        { id: 'm3', label: 'merge', x: 640, y: 110, shape: 'dot' },
        { id: 'f1', label: 'e02d', x: 350, y: 230, shape: 'dot' },
        { id: 'commit', label: '3f9e', x: 450, y: 230, shape: 'dot' },
        { id: 'f3', label: '7aa1', x: 550, y: 230, shape: 'dot' },
      ],
      edges: [
        { id: 'a', from: 'm1', to: 'm2' },
        { id: 'b', from: 'm2', to: 'f1' },
        { id: 'c', from: 'f1', to: 'commit' },
        { id: 'd', from: 'commit', to: 'f3' },
        { id: 'merge', from: 'f3', to: 'm3', label: 'merge', part: 'merge' },
        { id: 'm', from: 'm2', to: 'm3', dashed: true },
      ],
      notes: [
        { id: 'main_branch', text: 'main', x: 72, y: 110, mono: true },
        { id: 'branch', text: 'feature/login', x: 230, y: 230, mono: true },
        { id: 'pull_request', text: 'Pull request #12 · Add login page · 2 approvals', x: 455, y: 286 },
      ],
      cases: {
        open_pr: {
          path: ['a', 'b', 'c', 'd'], tone: 'warn', message: 'Pull request open: waiting for review',
          patch: { merge: { hidden: true }, m3: { hidden: true }, m: { hidden: true }, pull_request: { text: 'Pull request #12 · Add login page · review requested' } },
        },
        merged: { path: ['a', 'b', 'c', 'd', 'merge'], tone: 'ok', message: 'Merged into main, ready to deploy' },
      },
    },
    parts: [
      { key: 'repository', term: 'Repository', definition: 'The project with its full history. Everyone on the team has a copy.', agent: 'Create a new private repository shopco/web with a README, .gitignore for Node and the MIT license.', vague: 'Set up git.', precise: 'gh repo create shopco/web --private --add-readme --gitignore Node.', x: 6, y: 8 },
      { key: 'main_branch', term: 'Main branch', definition: 'The official version of the code. What gets deployed.', agent: 'Protect main: no direct pushes, require 1 approved review and passing CI before merging.', vague: 'Stop people breaking main.', precise: 'Branch protection on main: PR required, 1 approval, required status check "test".', x: 9, y: 32 },
      { key: 'branch', term: 'Branch', definition: 'A separate line of work, so you can change code without touching main.', agent: 'Create a branch feature/login from the latest main for this change.', vague: 'Work on the login thing separately.', precise: 'git switch main && git pull && git switch -c feature/login.', x: 30, y: 68 },
      { key: 'commit', term: 'Commit', definition: 'One saved step of changes with a message.', agent: 'Make small commits, each doing one thing, with messages like "add login form validation".', vague: 'Commit stuff.', precise: 'One commit per logical change; message in imperative mood, ≤ 72 chars.', x: 59, y: 68 },
      { key: 'pull_request', term: 'Pull request (PR)', definition: 'A request to merge your branch into main, where others review the changes first.', agent: 'Open a pull request from feature/login to main with a summary, screenshots and testing steps.', vague: 'Send my changes.', precise: 'gh pr create --base main --title "Add login page" with summary + test plan.', x: 60, y: 84 },
      { key: 'merge', term: 'Merge', definition: 'Combining the branch\'s commits into main once the PR is approved.', agent: 'Squash-merge the PR into main and delete the branch afterwards.', vague: 'Put it in main.', precise: 'Squash and merge PR #12; delete feature/login after merge.', x: 79, y: 50 },
    ],
    variants: [
      { key: 'open_pr', name: 'PR open', description: 'Waiting for review.' },
      { key: 'merged', name: 'Merged', description: 'The branch is part of main.' },
    ],
  },
]
