import { useCallback, useEffect, useRef, useState } from 'react'
import { LuShoppingBag, LuX } from 'react-icons/lu'
import Cart from './components/Cart.jsx'
import Navbar from './components/Navbar.jsx'
import VendorDashboard from './components/VendorDashboard.jsx'
import { Dialog, Skeleton, Toasts } from './components/ui.jsx'
import { STUDENTS, VENDOR } from './data/accounts.js'
import { itemById } from './data/menu.js'
import { slotById } from './data/slots.js'
import { MAX_QTY, STATUS_LABEL, advanceOrder, cartLines, cartOf, placeOrder, setQty, setSlot, subtotalOf } from './lib/orders.js'
import { rupees } from './lib/format.js'
import { go, useRoute } from './lib/router.js'
import { resetDemo, setAccount, storageWorks, update, useStore } from './lib/store.js'
import Dashboard from './pages/Dashboard.jsx'
import Home, { scrollToId } from './pages/Home.jsx'
import Orders from './pages/Orders.jsx'
import Profile from './pages/Profile.jsx'

function useToasts() {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)
  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), [])
  const toast = useCallback((message, kind = 'success') => {
    const id = ++nextId.current
    setToasts((list) => [...list.slice(-1), { id, message, kind }])
    setTimeout(() => dismiss(id), 3500)
  }, [dismiss])
  return { toasts, toast, dismiss }
}

// Tells a student when one of their orders changes, including changes made in another tab.
function useStatusAlerts(orders, accountId, toast) {
  const seen = useRef(null)
  useEffect(() => {
    if (seen.current) {
      orders
        .filter((o) => o.studentId === accountId && seen.current.has(o.id) && seen.current.get(o.id) !== o.status)
        .forEach((o) => toast(`Order ${o.id} is now: ${STATUS_LABEL[o.status]}`))
    }
    seen.current = new Map(orders.map((o) => [o.id, o.status]))
  }, [orders, accountId, toast])
}

export default function App() {
  const state = useStore()
  const path = useRoute()
  const { toasts, toast, dismiss } = useToasts()
  const [loading, setLoading] = useState(true)
  const [cartOpen, setCartOpen] = useState(false)
  const [placing, setPlacing] = useState(false)
  const [justPlaced, setJustPlaced] = useState(null)
  useStatusAlerts(state.orders, state.accountId, toast)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 450)
    return () => clearTimeout(timer)
  }, [])

  const wantsVendor = path.startsWith('/vendor')
  const isVendorAccount = state.accountId === VENDOR.id
  // Opening a vendor or student address switches to the matching demo account.
  useEffect(() => {
    if (wantsVendor !== isVendorAccount) setAccount(wantsVendor ? VENDOR.id : STUDENTS[0].id)
  }, [path])

  const switchAccount = (id) => {
    setAccount(id)
    setCartOpen(false)
    setJustPlaced(null)
    const name = id === VENDOR.id ? `${VENDOR.name} (vendor)` : STUDENTS.find((s) => s.id === id).name
    if (id === VENDOR.id) go('/vendor')
    else if (isVendorAccount || path.startsWith('/orders/')) go('/')
    toast(`Switched to ${name}`)
  }

  const student = STUDENTS.find((s) => s.id === state.accountId) ?? STUDENTS[0]
  const cart = cartOf(state, student.id)
  const lines = cartLines(cart)
  const count = lines.reduce((s, l) => s + l.qty, 0)
  const myOrders = state.orders.filter((o) => o.studentId === student.id).sort((a, b) => b.placedAt - a.placedAt)

  const changeQty = (itemId, qty, announce) => {
    update((s) => setQty(s, student.id, itemId, qty))
    if (announce) toast(`${itemById(itemId).name} added to cart`)
    else if (qty <= 0) toast(`${itemById(itemId).name} removed from cart`)
  }

  const chooseSlot = (id) => {
    update((s) => setSlot(s, student.id, id))
    toast(`Pickup slot set: ${slotById(id).label}`)
  }

  const place = () => {
    if (placing) return
    setPlacing(true)
    const studentId = student.id
    setTimeout(() => {
      const { order, error } = update((s) => placeOrder(s, studentId))
      setPlacing(false)
      if (error) return toast(error, 'error')
      setCartOpen(false)
      setJustPlaced(order.id)
      toast(`Order ${order.id} placed`)
      go(`/orders/${order.id}`)
    }, 700)
  }

  const reorder = (order) => {
    update((s) => order.items.reduce((acc, i) => setQty(acc, student.id, i.id, Math.min(MAX_QTY, (cartOf(acc, student.id).items[i.id] ?? 0) + i.qty)), s))
    toast(`Items from ${order.id} added to your cart`)
    setCartOpen(true)
  }

  const advance = (order) => {
    const result = update((s) => advanceOrder(s, order.id, order.status))
    if (result.error) toast(result.error, 'error')
    else toast(`${order.id} updated to ${STATUS_LABEL[result.order.status]}`)
  }

  const jump = (id) => {
    setCartOpen(false)
    if (path !== '/') go('/')
    setTimeout(() => scrollToId(id), 80)
  }

  let page
  if (path === '/dashboard') page = <Dashboard student={student} orders={myOrders} />
  else if (path === '/profile') page = <Profile student={student} orderCount={myOrders.length} onSwitch={switchAccount} storageWorks={storageWorks} />
  else if (path.startsWith('/orders')) page = <Orders orderId={path.split('/')[2]} orders={myOrders} justPlaced={justPlaced} onReorder={reorder} />
  else page = <Home student={student} orders={state.orders} cart={cart} onSlot={chooseSlot} onQty={changeQty} />

  return (
    <div className="min-h-screen">
      <a href="#content" onClick={(e) => { e.preventDefault(); document.getElementById('content').focus() }} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <Navbar path={path} accountId={wantsVendor ? VENDOR.id : student.id} onSwitch={switchAccount} cartCount={count} onOpenCart={() => setCartOpen(true)} />
      <main id="content" tabIndex={-1} className="outline-none">
        {loading ? <Skeleton /> : wantsVendor ? (
          <VendorDashboard view={path === '/vendor/analytics' ? 'analytics' : 'orders'} orders={state.orders} onAdvance={advance} onReset={() => { resetDemo(); toast('Demo data reset') }} />
        ) : (
          <div className="mx-auto max-w-6xl px-4 py-6 pb-28 sm:px-6 sm:py-8 sm:pb-28">{page}</div>
        )}
      </main>

      {!wantsVendor && !loading && count > 0 && !cartOpen && (
        <div className="fixed inset-x-0 bottom-0 z-20 p-3 sm:p-4">
          <button data-testid="cart-bar" className="on-dark pop-in mx-auto flex min-h-14 w-full max-w-xl items-center gap-3 rounded-full bg-navy px-5 text-white shadow-lift" onClick={() => setCartOpen(true)}>
            <LuShoppingBag size={20} aria-hidden />
            <span className="font-bold">{count} {count === 1 ? 'item' : 'items'}, {rupees(subtotalOf(lines))}</span>
            <span className="ml-auto rounded-full bg-brand px-4 py-1.5 font-bold text-navy">View cart</span>
          </button>
        </div>
      )}

      {cartOpen && (
        <Dialog label="Your cart" onClose={() => setCartOpen(false)} className="my-0 mr-0 ml-auto h-dvh max-h-dvh w-full max-w-md">
          <div className="slide-in flex h-full flex-col bg-white">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="text-2xl font-extrabold">Your cart</h2>
              <button aria-label="Close cart" className="btn btn-ghost px-3!" onClick={() => setCartOpen(false)}><LuX size={20} aria-hidden /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <Cart lines={lines} slotId={cart.slotId} placing={placing} onQty={changeQty} onPlace={place} onChooseSlot={() => jump('slots')} onBrowse={() => jump('menu')} />
            </div>
          </div>
        </Dialog>
      )}
      {/* A modal dialog sits above the page, so toasts are hidden while the cart is open; the cart itself shows every change. */}
      <Toasts toasts={toasts} dismiss={dismiss} />
    </div>
  )
}
