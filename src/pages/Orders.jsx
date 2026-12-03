import { LuArrowLeft, LuPartyPopper, LuReceipt, LuSearchX } from 'react-icons/lu'
import OrderTracker from '../components/OrderTracker.jsx'
import { Empty, StatusBadge } from '../components/ui.jsx'
import { slotById } from '../data/slots.js'
import { placedLabel, rupees } from '../lib/format.js'

const Row = ({ order, onReorder }) => (
  <li className="card flex flex-wrap items-center gap-x-4 gap-y-3 p-5">
    <div className="min-w-48 flex-1">
      <p className="text-lg font-extrabold">{order.id}</p>
      <p>{order.items.map((i) => `${i.qty} × ${i.name}`).join(', ')}</p>
      <p className="text-sm text-muted">Pickup {slotById(order.slotId).label}. Placed {placedLabel(order.placedAt)}.</p>
    </div>
    <p className="text-lg font-extrabold tabular-nums">{rupees(order.total)}</p>
    <StatusBadge status={order.status} />
    <div className="flex gap-2">
      <a className="btn btn-ghost text-sm" href={`#/orders/${order.id}`}>View</a>
      {order.status === 'collected' && <button className="btn btn-primary text-sm" onClick={() => onReorder(order)}>Reorder</button>}
    </div>
  </li>
)

export default function Orders({ orderId, orders, justPlaced, onReorder }) {
  if (orderId) {
    const order = orders.find((o) => o.id === orderId)
    return (
      <div className="space-y-5">
        <a href="#/orders" className="inline-flex min-h-11 items-center gap-2 font-bold"><LuArrowLeft aria-hidden />All my orders</a>
        {!order ? (
          <Empty icon={LuSearchX} title="Order not found">This order is not on the current student account. Switch accounts or open My Orders.</Empty>
        ) : (
          <>
            {justPlaced === order.id && (
              <div className="pop-in flex items-start gap-3 rounded-3xl bg-leaf p-5 text-white" data-testid="success-banner">
                <LuPartyPopper size={28} className="shrink-0" aria-hidden />
                <div><h1 className="text-2xl font-extrabold">Order placed</h1><p>Your order ID is {order.id}. This page updates when the food court changes its status.</p></div>
              </div>
            )}
            {justPlaced !== order.id && <h1 className="text-3xl font-extrabold">Track your order</h1>}
            <OrderTracker order={order} />
          </>
        )}
      </div>
    )
  }
  const active = orders.filter((o) => o.status !== 'collected')
  const past = orders.filter((o) => o.status === 'collected')
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold sm:text-4xl">My Orders</h1>
      {!orders.length && (
        <Empty icon={LuReceipt} title="No orders yet" action={<a className="btn btn-primary" href="#/">Order Now</a>}>
          Place your first pre-order and you can track it here.
        </Empty>
      )}
      {active.length > 0 && <section className="space-y-3"><h2 className="text-xl font-bold">Active orders</h2><ul className="space-y-3">{active.map((o) => <Row key={o.id} order={o} />)}</ul></section>}
      {past.length > 0 && <section className="space-y-3"><h2 className="text-xl font-bold">Order history</h2><ul className="space-y-3">{past.map((o) => <Row key={o.id} order={o} onReorder={onReorder} />)}</ul></section>}
    </div>
  )
}
