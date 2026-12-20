// ─────────────────────────────────────────────────────────────────────────────
// FrontendApp — a small but real shop admin app ("Shopco"). Every UI part you
// can learn lives somewhere on this one screen, and all of it works:
// filters filter, search searches, pages change, the modal adds a product,
// the toast can undo it. Hover anything to see its name.
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CATEGORIES, PRODUCTS } from './data.js'
import { CheckboxGroup, Dropdown, HelpTooltip, PlainButton, PriceSlider, PrimaryButton, RadioGroup, SearchInput, Toggle } from './controls.jsx'
import { Navbar, Pagination, Sidebar, Tabs } from './navigation.jsx'
import { Accordion, Carousel, ProductGrid } from './content.jsx'
import { AddProductModal, Toast } from './overlays.jsx'

const PER_PAGE = 6
const MAX_PRICE = 200
const START_FILTERS = { search: '', category: null, maxPrice: 150, must: { inStock: true, onSale: false, freeShipping: false }, sort: 'popular' }
const SORTS = {
  popular: (a, b) => b.popularity - a.popularity,
  price: (a, b) => a.price - b.price,
  newest: (a, b) => b.createdAt - a.createdAt,
}

export default function FrontendApp() {
  const [device, setDevice] = useState('desktop')
  const [page, setPage] = useState('Products')
  const [products, setProducts] = useState(PRODUCTS)
  const [tab, setTab] = useState('all')
  const [filters, setFilters] = useState(START_FILTERS)
  const [compact, setCompact] = useState(false)
  const [pageNo, setPageNo] = useState(1)
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [cart, setCart] = useState(0)
  const searchRef = useRef(null)
  const set = (key) => (value) => setFilters((f) => ({ ...f, [key]: value }))
  const closeModal = useCallback(() => setModalOpen(false), [])

  // Pretend to load from a server: show the skeleton loader for a moment.
  const load = useCallback((ms = 1200) => {
    setLoading(true)
    const id = setTimeout(() => setLoading(false), ms)
    return () => clearTimeout(id)
  }, [])
  useEffect(() => load(), [load])

  // Ctrl+K jumps to the search box (the shortcut shown in the tooltip).
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const byTab = (p, t) => (t === 'all' ? p.status !== 'archived' : t === 'active' ? p.status === 'active' : p.status === 'draft')
  const visible = useMemo(() => {
    const q = filters.search.trim().toLowerCase()
    return products
      .filter((p) => byTab(p, tab))
      .filter((p) => q.length < 2 || p.name.toLowerCase().includes(q))
      .filter((p) => !filters.category || filters.category === 'All categories' || p.category === filters.category)
      .filter((p) => p.price <= filters.maxPrice)
      .filter((p) => (!filters.must.inStock || p.inStock) && (!filters.must.onSale || p.onSale) && (!filters.must.freeShipping || p.freeShipping))
      .sort(SORTS[filters.sort])
  }, [products, tab, filters])

  const pages = Math.max(1, Math.ceil(visible.length / PER_PAGE))
  useEffect(() => setPageNo(1), [tab, filters])
  const shown = visible.slice((pageNo - 1) * PER_PAGE, pageNo * PER_PAGE)

  const showToast = (t) => setToast({ id: Date.now(), ...t })

  function saveProduct(data) {
    const product = { id: Date.now(), ...data, inStock: true, onSale: false, freeShipping: false, status: 'active', popularity: 100, createdAt: 999, hue: '#ffd23f' }
    setProducts((list) => [product, ...list])
    setModalOpen(false)
    setFilters(START_FILTERS)
    setTab('all')
    showToast({ kind: 'success', message: `“${data.name}” added.`, undo: () => setProducts((list) => list.filter((p) => p.id !== product.id)) })
  }

  const tabs = [
    { id: 'all', label: 'All', count: products.filter((p) => byTab(p, 'all')).length },
    { id: 'active', label: 'Active', count: products.filter((p) => byTab(p, 'active')).length },
    { id: 'drafts', label: 'Drafts', count: products.filter((p) => byTab(p, 'drafts')).length },
    { id: 'archived', label: 'Archived', disabled: true },
  ]

  return (
    <div>
      {/* Desktop / Phone: changes the width of the app window, so you can see
          responsive parts like the hamburger menu. */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-[13px] text-mute">A working shop admin app. Use it, and hover anything to see its name.</p>
        <div className="flex shrink-0 rounded-lg border border-line-strong p-0.5" role="group" aria-label="Screen size">
          {['desktop', 'phone'].map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={device === d}
              onClick={() => setDevice(d)}
              className={`rounded-md px-2.5 py-1 text-[12.5px] capitalize ${device === d ? 'bg-paper text-ink-950' : 'text-soft hover:text-paper'}`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className={`mx-auto transition-[max-width] duration-300 ${device === 'phone' ? 'max-w-[390px]' : 'max-w-[1400px]'}`}>
        <div className="@container relative overflow-clip rounded-xl border border-line-strong bg-ink-950 shadow-[0_30px_80px_rgb(0_0_0/0.5)]">
          {/* fake browser bar, just decoration */}
          <div className="flex h-9 items-center gap-2 border-b border-line bg-ink-900 px-3" aria-hidden="true">
            <span className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-line-strong" />
              <span className="size-2.5 rounded-full bg-line-strong" />
              <span className="size-2.5 rounded-full bg-line-strong" />
            </span>
            <span className="mx-auto w-full max-w-xs truncate rounded-md bg-ink-950 px-3 py-0.5 text-center font-mono text-[11px] text-mute">shopco.app/{page.toLowerCase()}</span>
          </div>

          <Navbar links={['Overview', 'Products', 'Orders', 'Customers']} current={page} onNavigate={setPage} onCta={() => showToast({ kind: 'info', message: 'Upgrade is just for show in this demo.' })} />

          <div className="flex">
            <Sidebar items={['Overview', 'Products', 'Orders', 'Customers', 'Settings']} current={page} onNavigate={setPage} badges={{ Orders: 3 + cart }} />

            <main className="min-w-0 flex-1 px-4 py-5 @3xl:px-6">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-semibold tracking-tight text-paper">{page}</h1>
                  <p className="text-[13px] text-mute">{products.length} products in your store</p>
                </div>
                <div className="flex gap-2">
                  <PlainButton onClick={() => showToast({ kind: 'info', message: `Exported ${visible.length} products to CSV.` })}>Export</PlainButton>
                  <PrimaryButton onClick={() => setModalOpen(true)}>Add product</PrimaryButton>
                </div>
              </div>

              <Carousel />

              <Tabs
                tabs={tabs}
                value={tab}
                onChange={(t) => {
                  setTab(t)
                  load(500)
                }}
              >
                <div className="grid gap-6 @4xl:grid-cols-[240px_minmax(0,1fr)]">
                  {/* Filters */}
                  <div className="grid content-start gap-5">
                    <div className="flex items-center justify-between">
                      <h2 className="text-[15px] font-semibold text-paper">Filters</h2>
                      <HelpTooltip text="Jump to search" shortcut="Ctrl K" />
                    </div>
                    <SearchInput ref={searchRef} value={filters.search} onChange={set('search')} />
                    <Dropdown label="Category" options={['All categories', ...CATEGORIES]} value={filters.category} placeholder="All categories" onChange={set('category')} />
                    <PriceSlider value={filters.maxPrice} onChange={set('maxPrice')} max={MAX_PRICE} />
                    <CheckboxGroup
                      legend="Must be"
                      items={[
                        { key: 'inStock', label: 'In stock' },
                        { key: 'onSale', label: 'On sale' },
                        { key: 'freeShipping', label: 'Free shipping' },
                      ]}
                      values={filters.must}
                      onChange={set('must')}
                    />
                    <RadioGroup
                      legend="Sort by"
                      options={[
                        { value: 'popular', label: 'Most popular' },
                        { value: 'price', label: 'Price: low to high' },
                        { value: 'newest', label: 'Newest' },
                      ]}
                      value={filters.sort}
                      onChange={set('sort')}
                    />
                    <Toggle label="Compact list" hint="One product per row" on={compact} onChange={setCompact} />
                    <PlainButton onClick={() => setFilters(START_FILTERS)} className="justify-center">
                      Reset filters
                    </PlainButton>
                  </div>

                  {/* Products */}
                  <div className="min-w-0">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="font-mono text-[12px] text-mute">{loading ? 'loading…' : `${visible.length} results`}</p>
                      <PlainButton onClick={() => load()} className="py-1 text-[12.5px]">
                        <svg viewBox="0 0 16 16" className={`size-3.5 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                          <path d="M13.5 8A5.5 5.5 0 113 5M3 2v3h3" strokeLinecap="round" />
                        </svg>
                        Refresh
                      </PlainButton>
                    </div>
                    <ProductGrid
                      products={shown}
                      loading={loading}
                      compact={compact}
                      perPage={PER_PAGE}
                      onAdd={(p) => {
                        setCart((c) => c + 1)
                        showToast({ kind: 'success', message: `${p.name} added to the cart.`, undo: () => setCart((c) => Math.max(0, c - 1)) })
                      }}
                    />
                    {!loading && <Pagination page={pageNo} pages={pages} total={visible.length} perPage={PER_PAGE} onChange={setPageNo} />}
                  </div>
                </div>
              </Tabs>

              <Accordion />
            </main>
          </div>

          <AddProductModal open={modalOpen} onClose={closeModal} onSave={saveProduct} />
          <Toast toast={toast} onDismiss={() => setToast(null)} />
        </div>
      </div>
    </div>
  )
}
