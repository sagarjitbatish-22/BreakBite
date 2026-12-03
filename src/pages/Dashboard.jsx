import { LuCoffee } from 'react-icons/lu'
import OrderTracker from '../components/OrderTracker.jsx'
import { Empty } from '../components/ui.jsx'
import { slotById } from '../data/slots.js'
import { rupees, untilSlot } from '../lib/format.js'

export default function Dashboard({ student, orders }) {
  const active = orders.filter((o) => o.status !== 'collected')
  const slot = slotById(student.breakSlot)
  const next = untilSlot(slot.start)
  const favourites = {}
  orders.forEach((o) => o.items.forEach((i) => (favourites[i.name] = (favourites[i.name] ?? 0) + i.qty)))
  const favourite = Object.entries(favourites).sort((a, b) => b[1] - a[1])[0]?.[0]
  const cards = [
    ['Next break', slot.label, `${next.day}, in ${next.text}`],
    ['Active orders', active.length, `${orders.length} orders in total`],
    ['Demo spend', rupees(orders.reduce((s, o) => s + o.total, 0)), 'No real payments'],
    ['Most ordered', favourite ?? 'Nothing yet', 'Based on your orders'],
  ]
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Student Dashboard</h1>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, value, note]) => (
          <div key={label} className="card p-5"><p className="text-muted">{label}</p><p className="mt-1 text-xl font-extrabold">{value}</p><p className="mt-1 text-sm text-muted">{note}</p></div>
        ))}
      </div>
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Latest active order</h2>
        {active[0] ? <OrderTracker order={active[0]} /> : (
          <Empty icon={LuCoffee} title="Nothing cooking" action={<a className="btn btn-primary" href="#/">Order Now</a>}>You have no active order. Pre-order before your next break.</Empty>
        )}
      </section>
    </div>
  )
}
