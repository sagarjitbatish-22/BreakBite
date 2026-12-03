export const rupees = (n) => '₹' + n.toLocaleString('en-IN')

export const clock = (ms) => new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase()

export const placedLabel = (ms) => {
  const date = new Date(ms)
  const today = date.toDateString() === new Date().toDateString()
  return today ? `Today, ${clock(ms)}` : `${date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${clock(ms)}`
}

export const untilSlot = ([hour, minute], now = new Date()) => {
  const start = new Date(now)
  start.setHours(hour, minute, 0, 0)
  const tomorrow = start <= now
  if (tomorrow) start.setDate(start.getDate() + 1)
  const mins = Math.ceil((start - now) / 60000)
  const text = mins >= 60 ? `${Math.floor(mins / 60)} hr ${mins % 60} min` : `${mins} min`
  return { day: tomorrow ? 'Tomorrow' : 'Today', text }
}
