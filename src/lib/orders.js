// Pure order rules. No React or browser APIs here, so they are easy to test and to move to a backend.
import { itemById } from '../data/menu.js'
import { SLOTS, slotById } from '../data/slots.js'
import { STUDENTS } from '../data/accounts.js'
import { sampleOrders } from '../data/seed.js'

export const STATUSES = ['placed', 'accepted', 'preparing', 'ready', 'collected']

export const STATUS_LABEL = { placed: 'Order Placed', accepted: 'Accepted', preparing: 'Preparing', ready: 'Ready for Pickup', collected: 'Collected' }

export const NEXT_ACTION = { placed: 'Accept Order', accepted: 'Start Preparing', preparing: 'Mark as Ready', ready: 'Mark as Collected' }

export const MAX_QTY = 10

export const initialState = (now) => ({ version: 1, orders: sampleOrders(now), carts: {}, accountId: STUDENTS[0].id })

export const cartOf = (state, studentId) => state.carts[studentId] ?? { items: {}, slotId: null }

export const cartLines = (cart) =>
  Object.entries(cart.items)
    .filter(([id, qty]) => itemById(id) && qty > 0)
    .map(([id, qty]) => ({ ...itemById(id), qty }))

export const subtotalOf = (lines) => lines.reduce((sum, l) => sum + l.price * l.qty, 0)

export const spotsLeft = (orders, slotId) =>
  Math.max(0, slotById(slotId).capacity - orders.filter((o) => o.slotId === slotId && o.status !== 'collected').length)

const withCart = (state, studentId, cart) => ({ ...state, carts: { ...state.carts, [studentId]: cart } })

export const setQty = (state, studentId, itemId, qty) => {
  const cart = cartOf(state, studentId)
  const items = { ...cart.items, [itemId]: Math.min(MAX_QTY, Math.max(0, qty)) }
  if (!items[itemId]) delete items[itemId]
  return withCart(state, studentId, { ...cart, items })
}

export const setSlot = (state, studentId, slotId) => withCart(state, studentId, { ...cartOf(state, studentId), slotId })

export const newOrderId = (orders, random = Math.random) => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let id
  do {
    id = 'BB-' + Array.from({ length: 4 }, () => alphabet[Math.floor(random() * alphabet.length)]).join('')
  } while (orders.some((o) => o.id === id))
  return id
}

export const placeOrder = (state, studentId, now = Date.now()) => {
  const student = STUDENTS.find((s) => s.id === studentId)
  const cart = cartOf(state, studentId)
  const lines = cartLines(cart)
  if (!student) return { state, error: 'Switch to a student account to place an order.' }
  if (!lines.length) return { state, error: 'Your cart is empty. Add something to eat first.' }
  if (!slotById(cart.slotId)) return { state, error: 'Choose a pickup slot before placing your order.' }
  if (!spotsLeft(state.orders, cart.slotId)) return { state, error: 'That pickup slot just filled up. Choose another one.' }
  const order = {
    id: newOrderId(state.orders),
    studentId,
    studentName: student.name,
    slotId: cart.slotId,
    status: 'placed',
    items: lines.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
    total: subtotalOf(lines),
    placedAt: now,
    history: { placed: now },
  }
  const next = withCart({ ...state, orders: [order, ...state.orders] }, studentId, { items: {}, slotId: null })
  return { state: next, order }
}

// Moves an order one step forward, only if it is still in the status the caller saw.
export const advanceOrder = (state, orderId, fromStatus, now = Date.now()) => {
  const order = state.orders.find((o) => o.id === orderId)
  const next = STATUSES[STATUSES.indexOf(fromStatus) + 1]
  if (!order || order.status !== fromStatus || !next) return { state, error: 'This order was already updated.' }
  const updated = { ...order, status: next, history: { ...order.history, [next]: now } }
  return { state: { ...state, orders: state.orders.map((o) => (o.id === orderId ? updated : o)) }, order: updated }
}

export const analyticsOf = (orders) => {
  const counts = {}
  orders.forEach((o) => o.items.forEach((i) => (counts[i.name] = (counts[i.name] ?? 0) + i.qty)))
  return {
    totalOrders: orders.length,
    sales: orders.reduce((s, o) => s + o.total, 0),
    itemsSold: Object.values(counts).reduce((s, n) => s + n, 0),
    popular: Object.entries(counts).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value),
    bySlot: SLOTS.map((s) => ({ label: s.label, short: s.label.split(' – ')[0], value: orders.filter((o) => o.slotId === s.id).length })),
  }
}
