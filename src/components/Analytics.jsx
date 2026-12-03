import { analyticsOf } from '../lib/orders.js'
import { rupees } from '../lib/format.js'

const Stat = ({ label, value, note }) => (
  <div className="card p-5">
    <p className="text-muted">{label}</p>
    <p className="mt-1 text-4xl font-extrabold tabular-nums" data-testid={`stat-${label}`}>{value}</p>
    <p className="mt-1 text-sm text-muted">{note}</p>
  </div>
)

export default function Analytics({ orders }) {
  const data = analyticsOf(orders)
  const topItem = Math.max(1, ...data.popular.map((p) => p.value))
  const topSlot = Math.max(1, ...data.bySlot.map((s) => s.value))
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total orders" value={data.totalOrders} note="Includes sample orders" />
        <Stat label="Total demo sales" value={rupees(data.sales)} note="Value of all demo orders, no real payments" />
        <Stat label="Items ordered" value={data.itemsSold} note="Across every order" />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-xl font-bold">Popular food items</h2>
          {data.popular.length === 0 && <p className="mt-4 text-muted">No items ordered yet.</p>}
          <ul className="mt-5 space-y-4">
            {data.popular.map((p) => (
              <li key={p.label}>
                <p className="flex justify-between gap-3 text-sm"><span className="font-bold">{p.label}</span><span className="tabular-nums">{p.value} ordered</span></p>
                <div className="mt-1.5 h-3 rounded-full bg-cream" aria-hidden><div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${(p.value / topItem) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </section>
        <section className="card flex flex-col p-6">
          <h2 className="text-xl font-bold">Orders by pickup slot</h2>
          <ul className="mt-5 grid min-h-64 flex-1 grid-cols-4 gap-3">
            {data.bySlot.map((s) => (
              <li key={s.label} className="flex flex-col items-center gap-2" title={`${s.label}: ${s.value} orders`}>
                <div className="flex w-full flex-1 flex-col justify-end">
                  <span className="pb-1 text-center font-extrabold tabular-nums">{s.value}</span>
                  <div className="relative flex-none rounded-t-xl bg-navy transition-[height] duration-500" style={{ height: `${(s.value / topSlot) * 180}px` }} aria-hidden />
                </div>
                <span className="text-center text-xs font-medium text-muted"><span aria-hidden>{s.short}</span><span className="sr-only">{s.label}: {s.value} orders</span></span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
