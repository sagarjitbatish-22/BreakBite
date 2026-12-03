import { LuBadgeCheck, LuBellRing, LuCheck, LuChefHat, LuReceipt, LuThumbsUp } from 'react-icons/lu'
import { slotById } from '../data/slots.js'
import { STATUSES, STATUS_LABEL } from '../lib/orders.js'
import { clock, placedLabel, rupees } from '../lib/format.js'

const ICONS = { placed: LuReceipt, accepted: LuThumbsUp, preparing: LuChefHat, ready: LuBellRing, collected: LuBadgeCheck }
const MESSAGE = {
  placed: 'Your order is waiting for the food court to accept it.',
  accepted: 'Accepted. The kitchen has your order in its queue.',
  preparing: 'Your food is being made right now.',
  ready: 'Ready. Show your order ID at the pickup counter.',
  collected: 'Collected. Enjoy your food.',
}

export default function OrderTracker({ order }) {
  const step = STATUSES.indexOf(order.status)
  return (
    <div className="grid items-start gap-5 md:grid-cols-[minmax(0,20rem)_1fr]">
      <section aria-label="Pickup ticket" className="on-dark overflow-hidden rounded-3xl bg-navy text-white shadow-lift">
        <div className="p-6">
          <p className="text-sm text-white/70">Order ID</p>
          <p className="text-4xl font-extrabold tracking-wide" data-testid="order-id">{order.id}</p>
          <p className="mt-4 text-sm text-white/70">Pickup slot</p>
          <p className="text-lg font-bold">{slotById(order.slotId).label}</p>
          <p className="mt-1 text-sm text-white/70">Placed {placedLabel(order.placedAt)}</p>
        </div>
        <div className="ticket-tear p-6">
          <ul className="space-y-1.5">
            {order.items.map((i) => <li key={i.id} className="flex justify-between gap-3"><span>{i.qty} × {i.name}</span><span className="tabular-nums">{rupees(i.price * i.qty)}</span></li>)}
          </ul>
          <p className="mt-3 flex justify-between border-t border-white/20 pt-3 text-xl font-extrabold"><span>Total</span><span>{rupees(order.total)}</span></p>
        </div>
      </section>

      <section className="card p-6" aria-labelledby="progress-title">
        <h2 id="progress-title" className="text-xl font-bold">Order progress</h2>
        <p className={`mt-3 rounded-2xl p-4 font-medium ${order.status === 'ready' ? 'bg-leaf-soft text-leaf' : 'bg-brand-soft'}`} role="status" data-testid="tracker-message">{MESSAGE[order.status]}</p>
        <ol className="mt-6">
          {STATUSES.map((s, i) => {
            const Icon = ICONS[s]
            const done = i < step || order.status === 'collected'
            const now = i === step && order.status !== 'collected'
            return (
              <li key={s} data-testid={`step-${s}`} data-state={done ? 'done' : now ? 'current' : 'upcoming'} aria-current={now ? 'step' : undefined} className="relative flex gap-4 pb-6 last:pb-0">
                {i < STATUSES.length - 1 && <span aria-hidden className={`absolute top-11 bottom-0 left-[1.3rem] w-1 rounded-full ${i < step ? 'bg-brand' : 'bg-line'}`} />}
                <span className={`relative grid size-11 shrink-0 place-items-center rounded-full ${done ? 'bg-brand text-navy' : now ? 'pulse-ring bg-navy text-white' : 'bg-cream text-muted shadow-[inset_0_0_0_2px_#EFE4D8]'}`}>
                  {done ? <LuCheck size={20} strokeWidth={3} aria-hidden /> : <Icon size={20} aria-hidden />}
                </span>
                <div className="pt-2">
                  <p className={`font-bold ${!done && !now ? 'text-muted' : ''}`}>{STATUS_LABEL[s]}<span className="sr-only">{done ? ' (done)' : now ? ' (current)' : ' (upcoming)'}</span></p>
                  {order.history[s] && <p className="text-sm text-muted">{clock(order.history[s])}</p>}
                </div>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
