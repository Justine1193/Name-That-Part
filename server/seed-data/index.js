// ─────────────────────────────────────────────────────────────────────────────
// seed-data/index.js — the table of contents for all learning content.
//
// Each category has its own file. To add a board, open the file for its
// category and add one object to the array. See docs/ADDING_A_BOARD.md.
// ─────────────────────────────────────────────────────────────────────────────
import design from './design.js'
import motion from './motion.js'
import ui from './ui.js'
import api from './api.js'
import backend from './backend.js'
import database from './database.js'
import hosting from './hosting.js'

export const categories = [
  { slug: 'design', name: 'Design', description: 'How a page should look, be laid out and move, and the words to ask for it: hero, CTA, spacing, easing, hover effects.' },
  { slug: 'ui', name: 'Frontend', description: 'The pieces people see and touch: buttons, sliders, menus, modals.' },
  { slug: 'api', name: 'API', description: 'How the app asks the server for data: requests, responses, status codes.' },
  { slug: 'backend', name: 'Backend', description: 'What happens on the server: routes, middleware, auth, queues, caches.' },
  { slug: 'database', name: 'Database', description: 'Where data lives: tables, rows, keys, queries and migrations.' },
  { slug: 'hosting', name: 'Hosting & Tools', description: 'Getting the app online: domains, DNS, HTTPS, CDNs, Git and deploys.' },
]

// The category comes from which file a board is in.
const tag = (category, list) => list.map((board) => ({ ...board, category }))

export const boards = [
  ...tag('design', [...design, ...motion]), // motion.js: the Design line's Motion view
  ...tag('ui', ui),
  ...tag('api', api),
  ...tag('backend', backend),
  ...tag('database', database),
  ...tag('hosting', hosting),
]
