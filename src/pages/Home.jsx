import { useState } from 'react'
import { LuArrowDown, LuSearch, LuSearchX, LuShoppingBag, LuX } from 'react-icons/lu'
import BreakSlotSelector from '../components/BreakSlotSelector.jsx'
import FoodCard from '../components/FoodCard.jsx'
import { Empty, StatusBadge } from '../components/ui.jsx'
import { CATEGORIES, MENU, itemById } from '../data/menu.js'
import { slotById } from '../data/slots.js'
import { untilSlot } from '../lib/format.js'

export const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ block: 'start' })

function Hero({ student }) {
  const slot = slotById(student.breakSlot)
  const next = untilSlot(slot.start)
  return (
    <section className="on-dark relative overflow-hidden rounded-[2rem] bg-navy text-white">
      <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <div>
          <p className="text-white/75">Hi {student.name.split(' ')[0]}, skip the canteen queue.</p>
          <h1 className="mt-3 text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">Your next break deserves something delicious.</h1>
          <p className="mt-4 text-lg font-medium text-saffron">Your Break. Your Food. Right on Time.</p>
          <button className="btn btn-primary mt-7 px-8! text-lg" onClick={() => scrollToId('slots')}>Order Now<LuArrowDown aria-hidden /></button>
        </div>
        <div className="relative">
          <img src={itemById('dosa').image} alt="" className="aspect-[10/7] w-full rounded-3xl object-cover" />
          <div className="relative -mt-12 mr-3 ml-3 rounded-3xl bg-white p-5 text-navy shadow-lift sm:mr-8 sm:-ml-6">
            <p className="text-sm text-muted">Your upcoming break, {next.day.toLowerCase()}</p>
            <p className="text-2xl font-extrabold tabular-nums">{slot.label}</p>
            <div className="mt-3 flex items-center gap-3" aria-hidden>
              <span className="size-3 rounded-full bg-navy" />
              <span className="h-1 flex-1 rounded-full bg-[repeating-linear-gradient(90deg,#172033_0_6px,transparent_6px_12px)] opacity-35" />
              <span className="h-3 w-20 rounded-full bg-brand" />
            </div>
            <p className="mt-2 flex justify-between gap-3 text-sm"><span>Starts in <strong>{next.text}</strong></span><strong>20 min break</strong></p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Home({ student, orders, cart, onSlot, onQty }) {
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const items = MENU.filter((i) => (category === 'All' || i.category === category) && `${i.name} ${i.blurb} ${i.vendor}`.toLowerCase().includes(q))
  const live = orders.find((o) => o.studentId === student.id && o.status !== 'collected')

  return (
    <div className="space-y-10">
      <Hero student={student} />

      {live && (
        <a href={`#/orders/${live.id}`} className="card flex flex-wrap items-center gap-3 p-4 transition hover:shadow-lift">
          <span className="flex-1"><span className="block font-bold">Active order {live.id}</span><span className="text-sm text-muted">Pickup {slotById(live.slotId).label}</span></span>
          <StatusBadge status={live.status} />
          <span className="text-sm font-bold underline underline-offset-4">Track order</span>
        </a>
      )}

      <section id="slots" className="scroll-mt-36 space-y-4" aria-labelledby="slots-title">
        <div>
          <h2 id="slots-title" className="text-2xl font-bold sm:text-3xl">Pick your pickup time</h2>
          <p className="mt-1 text-muted">Your food will be waiting at the food court counter in the slot you choose.</p>
        </div>
        <BreakSlotSelector orders={orders} selected={cart.slotId} breakSlot={student.breakSlot} onSelect={onSlot} />
      </section>

      <section id="menu" className="scroll-mt-36 space-y-5" aria-labelledby="menu-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="menu-title" className="text-2xl font-bold sm:text-3xl">What are you craving?</h2>
          <div className="relative w-full sm:w-72">
            <LuSearch className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" aria-hidden />
            <input type="text" aria-label="Search food items" placeholder="Search food or stall" value={query} onChange={(e) => setQuery(e.target.value)}
              className="min-h-12 w-full rounded-full bg-white pr-12 pl-11 shadow-card" />
            {query && <button aria-label="Clear search" className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full hover:bg-brand-soft" onClick={() => setQuery('')}><LuX aria-hidden /></button>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Food category">
          {CATEGORIES.map((c) => (
            <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}
              className={`min-h-11 rounded-full px-5 font-bold transition-colors ${category === c ? 'bg-navy text-white' : 'bg-white shadow-card hover:bg-brand-soft'}`}>{c}</button>
          ))}
        </div>
        {items.length ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => <FoodCard key={item.id} item={item} qty={cart.items[item.id] ?? 0} onAdd={() => onQty(item.id, 1, true)} onQty={(n) => onQty(item.id, n)} />)}
          </div>
        ) : (
          <Empty icon={LuSearchX} title="No food matches that" action={<button className="btn btn-ghost" onClick={() => { setQuery(''); setCategory('All') }}>Clear search and filters</button>}>
            Try another name, or look in a different category.
          </Empty>
        )}
      </section>

      <p className="flex items-center gap-2 text-sm text-muted"><LuShoppingBag aria-hidden />BreakBite is a student competition prototype. Vendors, people and orders shown are fictional.</p>
    </div>
  )
}
