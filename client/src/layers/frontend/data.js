// Sample products for the Shopco demo app (made up, generated the same way every time).
const NAMES = [
  ['Desk lamp', 'Lighting'], ['Floor lamp', 'Lighting'], ['Night light', 'Lighting'], ['LED strip', 'Lighting'],
  ['Notebook', 'Stationery'], ['Gel pens', 'Stationery'], ['Sticky notes', 'Stationery'], ['Planner', 'Stationery'],
  ['Coffee mug', 'Kitchen'], ['Water bottle', 'Kitchen'], ['Tea kettle', 'Kitchen'], ['Lunch box', 'Kitchen'],
  ['Monitor stand', 'Desk'], ['Cable tray', 'Desk'], ['Desk mat', 'Desk'], ['Laptop sleeve', 'Desk'],
  ['Wall clock', 'Home'], ['Plant pot', 'Home'],
]
const COLORS = ['Sand', 'Slate', 'Olive']
// Shopco's own product colours: none of them is a line colour of the app.
const HUES = ['#0e5c66', '#6b4a2f', '#3b4a66', '#7c2d4f', '#556b2f', '#3a3a3a']

export const CATEGORIES = ['Lighting', 'Stationery', 'Kitchen', 'Desk', 'Home']

export const PRODUCTS = NAMES.flatMap(([name, category], i) =>
  COLORS.map((color, j) => {
    const n = i * 3 + j
    return {
      id: n + 1,
      name: `${name}, ${color}`,
      category,
      price: 6 + ((n * 37) % 190),
      inStock: n % 5 !== 0,
      onSale: n % 4 === 1,
      freeShipping: n % 3 === 0,
      status: n % 9 === 4 ? 'draft' : n % 11 === 7 ? 'archived' : 'active',
      popularity: (n * 53) % 100,
      createdAt: n,
      hue: HUES[n % HUES.length],
    }
  }),
)

// ── Customers (made up) ──────────────────────────────────────────────────────
const PEOPLE = [
  'Ana Cruz', 'Ben Ito', 'Cara Lim', 'Dev Shah', 'Eli Park', 'Faye Santos', 'Gio Reyes', 'Hana Mori',
  'Ivan Petrov', 'Jade Okafor', 'Kai Mendoza', 'Lea Dubois', 'Mia Tan', 'Noah Garcia', 'Omar Haddad', 'Pia Navarro',
  'Quinn Lee', 'Rosa Villanueva', 'Sam Ortiz', 'Tess Aquino', 'Uma Rao', 'Vic Dela Cruz', 'Wes Chen', 'Yuri Sato',
]
const CITIES = ['Manila', 'Cebu', 'Davao', 'Singapore', 'Tokyo', 'Toronto', 'Lisbon', 'Austin']
export const PLANS = ['Free', 'Member', 'VIP']

export const CUSTOMERS = PEOPLE.map((name, i) => ({
  id: i + 1,
  name,
  initials: name.split(' ').map((w) => w[0]).slice(0, 2).join(''),
  email: `${name.toLowerCase().split(' ')[0]}.${name.toLowerCase().split(' ').slice(-1)[0]}@example.com`,
  city: CITIES[(i * 5) % CITIES.length],
  plan: PLANS[(i * 7) % 3],
  orders: 1 + ((i * 11) % 14),
  spent: 40 + ((i * 97) % 900),
  joined: `2026-${String(1 + (i % 11)).padStart(2, '0')}-${String(1 + ((i * 3) % 27)).padStart(2, '0')}`,
  hue: HUES[i % HUES.length],
}))

// ── Orders (made up) ─────────────────────────────────────────────────────────
export const ORDER_STATUSES = ['Pending', 'Paid', 'Shipped', 'Refunded']

export const ORDERS = Array.from({ length: 46 }, (_, i) => {
  const customer = CUSTOMERS[(i * 7) % CUSTOMERS.length]
  const items = [PRODUCTS[(i * 5) % PRODUCTS.length], PRODUCTS[(i * 13 + 4) % PRODUCTS.length]].slice(0, 1 + (i % 2))
  const day = 20 - Math.floor(i / 3)
  return {
    id: 1088 - i,
    customer,
    items,
    total: items.reduce((n, p) => n + p.price, 0),
    status: i < 3 ? 'Pending' : ORDER_STATUSES[(i * 3) % 4] === 'Pending' ? 'Paid' : ORDER_STATUSES[(i * 3) % 4],
    date: `Dec ${Math.max(1, day)}`,
  }
})
