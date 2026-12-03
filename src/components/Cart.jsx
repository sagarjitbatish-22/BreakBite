import { LuClock, LuLoaderCircle, LuMinus, LuPlus, LuShoppingBag, LuTrash2 } from 'react-icons/lu'
import { slotById } from '../data/slots.js'
import { MAX_QTY, subtotalOf } from '../lib/orders.js'
import { rupees } from '../lib/format.js'
import { Empty } from './ui.jsx'

export default function Cart({ lines, slotId, placing, onQty, onPlace, onChooseSlot, onBrowse }) {
  if (!lines.length) {
    return (
      <Empty icon={LuShoppingBag} title="Your cart is empty" action={<button className="btn btn-ghost" onClick={onBrowse}>Browse the menu</button>}>
        Add something from the menu and it will show up here.
      </Empty>
    )
  }
  const subtotal = subtotalOf(lines)
  const slot = slotById(slotId)
  return (
    <div className="space-y-4">
      <ul className="divide-y divide-line">
        {lines.map((l) => (
          <li key={l.id} data-testid={`cart-line-${l.id}`} className="flex items-center gap-3 py-3">
            <img src={l.image} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="leading-snug font-bold">{l.name}</p>
              <p className="text-sm text-muted tabular-nums">{rupees(l.price)} × {l.qty} = {rupees(l.price * l.qty)}</p>
              <div className="mt-1.5 flex items-center gap-1">
                <button aria-label={`Decrease ${l.name}`} className="grid size-8 place-items-center rounded-full bg-cream hover:bg-brand-soft" onClick={() => onQty(l.id, l.qty - 1)}><LuMinus size={15} aria-hidden /></button>
                <span className="w-7 text-center font-bold tabular-nums">{l.qty}</span>
                <button aria-label={`Increase ${l.name}`} disabled={l.qty >= MAX_QTY} className="grid size-8 place-items-center rounded-full bg-cream hover:bg-brand-soft disabled:opacity-40" onClick={() => onQty(l.id, l.qty + 1)}><LuPlus size={15} aria-hidden /></button>
                <button aria-label={`Remove ${l.name} from cart`} className="ml-auto grid size-8 place-items-center rounded-full text-muted hover:bg-brand-soft hover:text-brand-dark" onClick={() => onQty(l.id, 0)}><LuTrash2 size={16} aria-hidden /></button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className={`flex items-center gap-3 rounded-2xl p-3 ${slot ? 'bg-leaf-soft' : 'bg-saffron-soft'}`}>
        <LuClock className="shrink-0" size={20} aria-hidden />
        <p className="flex-1 text-sm" data-testid="cart-slot">
          <span className="block text-muted">Pickup slot</span>
          <span className="font-bold">{slot ? slot.label : 'Not chosen yet'}</span>
        </p>
        <button className="min-h-9 rounded-full px-3 text-sm font-bold underline underline-offset-4" onClick={onChooseSlot}>{slot ? 'Change' : 'Choose'}</button>
      </div>

      <dl className="space-y-1 tabular-nums">
        <div className="flex justify-between text-muted"><dt>Subtotal</dt><dd>{rupees(subtotal)}</dd></div>
        <div className="flex justify-between text-muted"><dt>Pre-order fee</dt><dd>Free</dd></div>
        <div className="flex justify-between border-t border-line pt-2 text-xl font-extrabold"><dt>Total</dt><dd data-testid="cart-total">{rupees(subtotal)}</dd></div>
      </dl>

      <button className="btn btn-primary w-full text-lg" disabled={placing || !slot} onClick={onPlace}>
        {placing && <LuLoaderCircle className="animate-spin" aria-hidden />}
        {placing ? 'Placing order…' : 'Place Order'}
      </button>
      <p className="text-center text-sm text-muted">{slot ? 'Demo order. No payment is taken.' : 'Choose a pickup slot to place your order.'}</p>
    </div>
  )
}
