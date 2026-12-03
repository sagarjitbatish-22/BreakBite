import { LuBadgeCheck, LuBellRing, LuChefHat, LuClock, LuThumbsUp } from 'react-icons/lu'
import { slotById } from '../data/slots.js'
import { NEXT_ACTION } from '../lib/orders.js'
import { placedLabel, rupees } from '../lib/format.js'
import { StatusBadge } from './ui.jsx'

const ICON = { placed: LuThumbsUp, accepted: LuChefHat, preparing: LuBellRing, ready: LuBadgeCheck }

export default function OrderCard({ order, onAdvance }) {
  const Icon = ICON[order.status]
  return (
    <article data-testid={`order-${order.id}`} className="card flex flex-col gap-4 p-5">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-xl font-extrabold tracking-wide">{order.id}</h3>
          <p className="font-medium">{order.studentName}{order.sample && <span className="ml-2 rounded-full bg-cream px-2 py-0.5 text-xs text-muted">Sample order</span>}</p>
        </div>
        <StatusBadge status={order.status} />
      </header>
      <ul className="space-y-1 border-y border-line py-3">
        {order.items.map((i) => (
          <li key={i.id} className="flex gap-3"><span className="w-8 shrink-0 font-extrabold tabular-nums">{i.qty}×</span><span>{i.name}</span></li>
        ))}
      </ul>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-muted">Pickup time</dt>
        <dd className="flex items-center justify-end gap-1.5 font-bold"><LuClock aria-hidden />{slotById(order.slotId).label}</dd>
        <dt className="text-muted">Placed</dt>
        <dd className="text-right">{placedLabel(order.placedAt)}</dd>
        <dt className="self-center text-muted">Total amount</dt>
        <dd className="text-right text-lg font-extrabold tabular-nums">{rupees(order.total)}</dd>
      </dl>
      <div className="mt-auto">
        {NEXT_ACTION[order.status] ? (
          <button key={order.status} className={`btn w-full ${order.status === 'placed' ? 'btn-primary' : 'btn-dark'}`} onClick={() => onAdvance(order)}>
            <Icon aria-hidden />{NEXT_ACTION[order.status]}
          </button>
        ) : (
          <p className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-cream font-bold text-muted"><LuBadgeCheck aria-hidden />Order complete</p>
        )}
      </div>
    </article>
  )
}
