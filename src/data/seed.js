import { itemById } from './menu.js'

const line = (id, qty) => {
  const { name, price } = itemById(id)
  return { id, name, price, qty }
}

const SAMPLES = [
  ['BB-S101', 'aanya', 'Aanya Sharma', '1300', 'collected', 26 * 60, [['dosa', 1], ['coffee', 1]]],
  ['BB-S102', 'sample-1', 'Kabir Singh', '1230', 'collected', 95, [['burger', 2], ['coffee', 2]]],
  ['BB-S103', 'sample-2', 'Meera Nair', '1230', 'ready', 48, [['dosa', 2]]],
  ['BB-S104', 'sample-3', 'Ishaan Verma', '1300', 'preparing', 31, [['pizza', 1], ['fries', 1]]],
  ['BB-S105', 'sample-4', 'Simran Kaur', '1300', 'accepted', 18, [['wrap', 1], ['coffee', 1]]],
  ['BB-S106', 'sample-5', 'Dev Patel', '1330', 'placed', 9, [['burger', 1], ['fries', 2]]],
  ['BB-S107', 'sample-6', 'Neha Gupta', '1400', 'placed', 4, [['coffee', 3]]],
]

export const sampleOrders = (now = Date.now()) =>
  SAMPLES.map(([id, studentId, studentName, slotId, status, minutesAgo, lines]) => {
    const items = lines.map(([itemId, qty]) => line(itemId, qty))
    const placedAt = now - minutesAgo * 60000
    return { id, studentId, studentName, slotId, status, items, total: items.reduce((s, i) => s + i.price * i.qty, 0), placedAt, history: { placed: placedAt }, sample: true }
  })
