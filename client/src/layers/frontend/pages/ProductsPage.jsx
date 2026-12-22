// Products: the catalogue, with filters, tabs, a skeleton while loading,
// pagination, a featured carousel and the help accordion.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useGoTo, useSpot } from '../../../components/inspector/index.js'
import { CATEGORIES } from '../data.js'
import { CheckboxGroup, Dropdown, HelpTooltip, PlainButton, PriceSlider, PrimaryButton, RadioGroup, SearchInput, Toggle } from '../controls.jsx'
import { Pagination, Tabs } from '../navigation.jsx'
import { Accordion, Carousel, ProductGrid } from '../content.jsx'
import { PageHeader } from './shared.jsx'

const PER_PAGE = 6
const MAX_PRICE = 200
const START_FILTERS = { search: '', category: null, maxPrice: 150, must: { inStock: true, onSale: false, freeShipping: false }, sort: 'popular' }
const SORTS = {
  popular: (a, b) => b.popularity - a.popularity,
  price: (a, b) => a.price - b.price,
  newest: (a, b) => b.createdAt - a.createdAt,
}
const byTab = (p, t) => (t === 'all' ? p.status !== 'archived' : t === 'active' ? p.status === 'active' : p.status === 'draft')

export default function ProductsPage({ products, onAddProduct, onAddToCart, showToast }) {
  const [tab, setTab] = useState('all')
  const [filters, setFilters] = useState(START_FILTERS)
  const [compact, setCompact] = useState(false)
  const [pageNo, setPageNo] = useState(1)
  const [fetching, setLoading] = useState(true)
  // keep the skeleton on screen while someone looks up one of its parts
  const showSkeleton = useSpot('skeleton-loader', 'skeleton-loader:skeleton', 'skeleton-loader:avatar_placeholder', 'skeleton-loader:text_lines', 'skeleton-loader:shimmer')
  const loading = fetching || showSkeleton
  const searchRef = useRef(null)
  const set = (key) => (value) => setFilters((f) => ({ ...f, [key]: value }))

  // The "selected option" only exists once something is chosen.
  useGoTo((board, part) => {
    if (board === 'dropdown' && part === 'selected') set('category')('All categories')
  })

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

  const tabs = [
    { id: 'all', label: 'All', count: products.filter((p) => byTab(p, 'all')).length },
    { id: 'active', label: 'Active', count: products.filter((p) => byTab(p, 'active')).length },
    { id: 'drafts', label: 'Drafts', count: products.filter((p) => byTab(p, 'drafts')).length },
    { id: 'archived', label: 'Archived', disabled: true },
  ]

  return (
    <>
      <PageHeader
        title="Products"
        sub={`${products.length} products in your store`}
        actions={
          <>
            <PlainButton onClick={() => showToast({ kind: 'info', message: `Exported ${visible.length} products to CSV.` })}>Export</PlainButton>
            <PrimaryButton onClick={onAddProduct}>Add product</PrimaryButton>
          </>
        }
      />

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
          <div className="grid content-start gap-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-extrabold text-ink">Filters</h2>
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

          <div className="min-w-0">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="font-mono text-[13px] text-mute">{loading ? 'loading…' : `${visible.length} results`}</p>
              <PlainButton onClick={() => load()} className="py-1 text-[13px]">
                <svg viewBox="0 0 16 16" className={`size-3.5 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path d="M13.5 8A5.5 5.5 0 113 5M3 2v3h3" strokeLinecap="round" />
                </svg>
                Refresh
              </PlainButton>
            </div>
            <ProductGrid products={shown} loading={loading} compact={compact} perPage={PER_PAGE} onAdd={onAddToCart} />
            {!loading && <Pagination page={pageNo} pages={pages} total={visible.length} perPage={PER_PAGE} onChange={setPageNo} />}
          </div>
        </div>
      </Tabs>

      <Accordion />
    </>
  )
}
