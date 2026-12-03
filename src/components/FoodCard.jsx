import { LuMinus, LuPlus } from 'react-icons/lu'
import { MAX_QTY } from '../lib/orders.js'
import { rupees } from '../lib/format.js'

export default function FoodCard({ item, qty, onAdd, onQty }) {
  return (
    <article data-testid={`food-${item.id}`} className="card group flex flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-lift">
      <div className="aspect-[10/7] overflow-hidden">
        <img src={item.image} alt={`Illustration of ${item.name}`} className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg leading-snug font-bold">{item.name}</h3>
          <p className="text-lg font-extrabold tabular-nums">{rupees(item.price)}</p>
        </div>
        <p className="text-sm leading-relaxed text-muted">{item.blurb}</p>
        <p className="text-sm font-bold text-brand-dark">{item.vendor}</p>
        <div className="mt-auto pt-3">
          {qty === 0 ? (
            <button className="btn btn-primary w-full" onClick={onAdd}><LuPlus aria-hidden />Add to Cart</button>
          ) : (
            <div className="on-dark flex min-h-11 items-center justify-between rounded-full bg-navy p-1 text-white">
              <button aria-label={`Remove one ${item.name}`} className="grid size-9 place-items-center rounded-full hover:bg-white/15" onClick={() => onQty(qty - 1)}><LuMinus aria-hidden /></button>
              <span className="font-bold tabular-nums">{qty} in cart</span>
              <button aria-label={`Add one more ${item.name}`} disabled={qty >= MAX_QTY} className="grid size-9 place-items-center rounded-full hover:bg-white/15 disabled:opacity-40" onClick={() => onQty(qty + 1)}><LuPlus aria-hidden /></button>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
