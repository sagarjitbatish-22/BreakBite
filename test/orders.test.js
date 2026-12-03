import test from 'node:test'
import assert from 'node:assert/strict'
import { STATUSES, advanceOrder, analyticsOf, cartOf, initialState, newOrderId, placeOrder, setQty, setSlot, spotsLeft, MAX_QTY } from '../src/lib/orders.js'

const ready = () => setSlot(setQty(setQty(initialState(), 'aanya', 'burger', 2), 'aanya', 'coffee', 1), 'aanya', '1300')

test('placing an order totals the cart, empties it and takes a slot spot', () => {
  const before = ready()
  const { state, order, error } = placeOrder(before, 'aanya')
  assert.equal(error, undefined)
  assert.equal(order.total, 89 * 2 + 79)
  assert.match(order.id, /^BB-[A-Z2-9]{4}$/)
  assert.equal(order.status, 'placed')
  assert.deepEqual(cartOf(state, 'aanya'), { items: {}, slotId: null })
  assert.equal(spotsLeft(state.orders, '1300'), spotsLeft(before.orders, '1300') - 1)
})

test('orders need food, a slot, room in the slot and a student', () => {
  assert.match(placeOrder(initialState(), 'aanya').error, /empty/)
  assert.match(placeOrder(setQty(initialState(), 'aanya', 'fries', 1), 'aanya').error, /slot/)
  assert.match(placeOrder(ready(), 'vendor').error, /student/)
  const full = ready()
  full.orders = Array.from({ length: 15 }, (_, i) => ({ id: `x${i}`, slotId: '1300', status: 'placed', items: [] }))
  assert.match(placeOrder(full, 'aanya').error, /filled up/)
})

test('status moves one step at a time and rejects stale updates', () => {
  let { state, order } = placeOrder(ready(), 'aanya')
  for (let i = 0; i < STATUSES.length - 1; i++) {
    const result = advanceOrder(state, order.id, STATUSES[i])
    assert.equal(result.order.status, STATUSES[i + 1])
    assert.ok(advanceOrder(result.state, order.id, STATUSES[i]).error)
    state = result.state
  }
  assert.ok(advanceOrder(state, order.id, 'collected').error)
})

test('quantities are clamped and zero removes the line', () => {
  let s = setQty(initialState(), 'aanya', 'pizza', 99)
  assert.equal(cartOf(s, 'aanya').items.pizza, MAX_QTY)
  s = setQty(s, 'aanya', 'pizza', 0)
  assert.deepEqual(cartOf(s, 'aanya').items, {})
})

test('order ids never repeat', () => {
  const values = [0, 0, 0, 0, 0.5, 0.5, 0.5, 0.5]
  let i = 0
  assert.equal(newOrderId([{ id: 'BB-AAAA' }], () => values[i++]), 'BB-' + 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[16].repeat(4))
})

test('analytics add up', () => {
  const { orders } = initialState()
  const a = analyticsOf(orders)
  assert.equal(a.totalOrders, orders.length)
  assert.equal(a.sales, orders.reduce((s, o) => s + o.total, 0))
  assert.equal(a.bySlot.reduce((s, x) => s + x.value, 0), orders.length)
})
