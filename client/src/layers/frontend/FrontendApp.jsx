// ─────────────────────────────────────────────────────────────────────────────
// FrontendApp — a small but real shop admin app ("Shopco"). Every UI part you
// can learn lives somewhere in it, and all of it works. The navbar and the
// sidebar switch between five pages:
//   Overview   what needs you today, latest orders, sold-out products
//   Products   the catalogue with filters, tabs, carousel, accordion
//   Orders     tabs by status, search, a table and an order dialog
//   Customers  a directory with search, a plan filter and a toggle
//   Settings   a form with validation and Save / Discard
// This file keeps the data the pages share (products, orders, the toast).
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useRef, useState } from 'react'
import { useGoTo } from '../../components/inspector/index.js'
import { CUSTOMERS, ORDERS, PRODUCTS } from './data.js'
import { Navbar, Sidebar } from './navigation.jsx'
import { AddProductModal, Toast } from './overlays.jsx'
import OverviewPage from './pages/OverviewPage.jsx'
import ProductsPage from './pages/ProductsPage.jsx'
import OrdersPage from './pages/OrdersPage.jsx'
import CustomersPage from './pages/CustomersPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'

export default function FrontendApp() {
  const [device, setDevice] = useState('desktop')
  const [page, setPage] = useState('Products')
  const [products, setProducts] = useState(PRODUCTS)
  const [orders, setOrders] = useState(ORDERS)
  const [productsKey, setProductsKey] = useState(0) // bump to reset the Products page
  const [modalOpen, setModalOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [cart, setCart] = useState(0)
  const frameRef = useRef(null)
  const closeModal = useCallback(() => setModalOpen(false), [])
  const showToast = useCallback((t) => setToast({ id: Date.now(), ...t }), [])

  // Going to another page: show it from its top, like a real app would.
  function navigate(next) {
    setPage(next)
    const top = frameRef.current?.getBoundingClientRect().top ?? 0
    if (top < 0) frameRef.current.scrollIntoView({ block: 'start' })
  }

  // Someone asked to see a part (search or link). Everything is on Products;
  // a few parts need something opened first.
  useGoTo((board, part) => {
    setPage('Products')
    setDevice(board === 'navbar' && part === 'hamburger' ? 'phone' : 'desktop')
    setModalOpen(board === 'modal')
    if (board === 'pagination') setProductsKey((k) => k + 1) // clear filters that could hide it
    if (board === 'toast') showToast({ kind: 'success', message: 'Desk lamp added.', undo: () => {}, hold: true })
  })

  function saveProduct(data) {
    const product = { id: Date.now(), ...data, inStock: true, onSale: false, freeShipping: false, status: 'active', popularity: 100, createdAt: 999, hue: '#0e5c66' }
    setProducts((list) => [product, ...list])
    setModalOpen(false)
    setPage('Products')
    setProductsKey((k) => k + 1) // fresh filters, so the new product is visible
    showToast({ kind: 'success', message: `“${data.name}” added.`, undo: () => setProducts((list) => list.filter((p) => p.id !== product.id)) })
  }

  function restock(product) {
    const setStock = (inStock) => setProducts((list) => list.map((p) => (p.id === product.id ? { ...p, inStock } : p)))
    setStock(true)
    showToast({ kind: 'success', message: `${product.name} is back in stock.`, undo: () => setStock(false) })
  }

  const setOrderStatus = (id, status) => setOrders((list) => list.map((o) => (o.id === id ? { ...o, status } : o)))

  const addToCart = (p) => {
    setCart((c) => c + 1)
    showToast({ kind: 'success', message: `${p.name} added to the cart.`, undo: () => setCart((c) => Math.max(0, c - 1)) })
  }

  const pages = {
    Overview: <OverviewPage products={products} orders={orders} onNavigate={navigate} onRestock={restock} showToast={showToast} />,
    Products: <ProductsPage key={productsKey} products={products} onAddProduct={() => setModalOpen(true)} onAddToCart={addToCart} showToast={showToast} />,
    Orders: <OrdersPage orders={orders} onSetStatus={setOrderStatus} showToast={showToast} />,
    Customers: <CustomersPage customers={CUSTOMERS} showToast={showToast} />,
    Settings: <SettingsPage showToast={showToast} />,
  }
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length

  return (
    <div>
      {/* Desktop / Phone: changes the width of the app window, so you can see
          responsive parts like the hamburger menu. */}
      <div className="mb-3 flex items-center justify-end gap-3">
        <div className="flex shrink-0 rounded-lg border border-line-strong p-0.5" role="group" aria-label="Screen size">
          {['desktop', 'phone'].map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={device === d}
              onClick={() => setDevice(d)}
              className={`rounded-md px-2.5 py-1 text-[13px] capitalize ${device === d ? 'bg-ink text-ground' : 'text-ink-2 hover:text-ink'}`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className={`mx-auto transition-[max-width] duration-300 ${device === 'phone' ? 'max-w-[390px]' : 'max-w-[1400px]'}`}>
        <div ref={frameRef} className="@container relative flex h-[min(860px,calc(100dvh-170px))] min-h-[520px] scroll-mt-28 flex-col overflow-clip rounded-xl border-2 border-ink bg-surface">
          {/* fake browser bar, just decoration */}
          <div className="flex h-9 items-center gap-2 border-b border-line bg-surface px-3" aria-hidden="true">
            <span className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-line-strong" />
              <span className="size-2.5 rounded-full bg-line-strong" />
              <span className="size-2.5 rounded-full bg-line-strong" />
            </span>
            <span className="mx-auto w-full max-w-xs truncate rounded-md bg-ground px-3 py-0.5 text-center font-mono text-[11px] text-mute">shopco.app/{page.toLowerCase()}</span>
          </div>

          <Navbar links={['Overview', 'Products', 'Orders', 'Customers']} current={page} onNavigate={navigate} onCta={() => showToast({ kind: 'info', message: 'Upgrade is just for show in this demo.' })} />

          {/* the app scrolls inside its window, like a real browser tab */}
          <div className="flex min-h-0 flex-1">
            <Sidebar items={['Overview', 'Products', 'Orders', 'Customers', 'Settings']} current={page} onNavigate={navigate} badges={{ Orders: pendingOrders + cart }} />
            <main key={page} className="min-w-0 flex-1 overflow-y-auto px-4 py-5 @3xl:px-6">
              {pages[page]}
            </main>
          </div>

          <AddProductModal open={modalOpen} onClose={closeModal} onSave={saveProduct} />
          <Toast toast={toast} onDismiss={() => setToast(null)} />
        </div>
      </div>
    </div>
  )
}
