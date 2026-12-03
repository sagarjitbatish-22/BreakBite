import { LuCheck } from 'react-icons/lu'
import { SLOTS } from '../data/slots.js'
import { spotsLeft } from '../lib/orders.js'

export default function BreakSlotSelector({ orders, selected, breakSlot, onSelect }) {
  return (
    <fieldset>
      <legend className="sr-only">Pickup slot</legend>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {SLOTS.map((slot) => {
          const left = spotsLeft(orders, slot.id)
          const active = selected === slot.id
          const [from, to] = slot.label.split(' – ')
          return (
            <label key={slot.id} data-testid={`slot-${slot.id}`}
              className={`relative flex flex-col gap-2 rounded-2xl p-4 transition has-focus-visible:outline-3 has-focus-visible:outline-navy ${active ? 'bg-navy text-white shadow-lift' : 'bg-white shadow-card hover:-translate-y-0.5 hover:shadow-lift'} ${left ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}>
              <input type="radio" name="slot" className="sr-only" checked={active} disabled={!left} onChange={() => onSelect(slot.id)} aria-label={`${slot.label}, ${left ? `${left} spots left` : 'full'}`} />
              <span className="flex items-center justify-between gap-2">
                <span className="text-xl font-extrabold tabular-nums">{from}</span>
                <span className={`grid size-6 shrink-0 place-items-center rounded-full ${active ? 'bg-brand text-navy' : 'border-2 border-line'}`}>{active && <LuCheck size={15} strokeWidth={3} aria-hidden />}</span>
              </span>
              <span className={`text-sm ${active ? 'text-white/75' : 'text-muted'}`}>to {to}</span>
              <span className={`h-1.5 overflow-hidden rounded-full ${active ? 'bg-white/20' : 'bg-line'}`} aria-hidden>
                <span className="block h-full rounded-full bg-brand" style={{ width: `${(left / slot.capacity) * 100}%` }} />
              </span>
              <span className="text-sm font-bold">{left ? `${left} of ${slot.capacity} spots left` : 'Slot full'}</span>
              {slot.id === breakSlot && <span className={`text-sm font-bold ${active ? 'text-saffron' : 'text-brand-dark'}`}>Matches your break</span>}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
