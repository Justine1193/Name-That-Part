// Sample products for the Shopco demo app (made up, generated the same way every time).
const NAMES = [
  ['Desk lamp', 'Lighting'], ['Floor lamp', 'Lighting'], ['Night light', 'Lighting'], ['LED strip', 'Lighting'],
  ['Notebook', 'Stationery'], ['Gel pens', 'Stationery'], ['Sticky notes', 'Stationery'], ['Planner', 'Stationery'],
  ['Coffee mug', 'Kitchen'], ['Water bottle', 'Kitchen'], ['Tea kettle', 'Kitchen'], ['Lunch box', 'Kitchen'],
  ['Monitor stand', 'Desk'], ['Cable tray', 'Desk'], ['Desk mat', 'Desk'], ['Laptop sleeve', 'Desk'],
  ['Wall clock', 'Home'], ['Plant pot', 'Home'],
]
const COLORS = ['Sand', 'Slate', 'Olive']
const HUES = ['#8ab4ff', '#3ddc97', '#ffb547', '#ff8a8a', '#c4a7ff', '#7fd1d8']

export const CATEGORIES = ['Lighting', 'Stationery', 'Kitchen', 'Desk', 'Home']

export const PRODUCTS = NAMES.flatMap(([name, category], i) =>
  COLORS.map((color, j) => {
    const n = i * 3 + j
    return {
      id: n + 1,
      name: `${name} · ${color}`,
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
