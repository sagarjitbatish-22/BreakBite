import { useState } from 'react'
import { LuBellRing, LuChefHat, LuClipboardList, LuHourglass, LuInbox, LuRotateCcw } from 'react-icons/lu'
import { SLOTS } from '../data/slots.js'
import { VENDOR } from '../data/accounts.js'
import { STATUSES } from '../lib/orders.js'
import Analytics from './Analytics.jsx'
import OrderCard from './OrderCard.jsx'
import { ConfirmDialog, Empty } from './ui.jsx'

const FILTERS = [
  ['active', 'Active', (o) => o.status !== 'collected'],
  ['pending', 'Pending', (o) => o.status === 'placed' || o.status === 'accepted'],
  ['preparing', 'Preparing', (o) => o.status === 'preparing'],
  ['ready', 'Ready', (o) => o.status === 'ready'],
  ['collected', 'Collected', (o) => o.status === 'collected'],
  ['all', 'All', () => true],
]
const test = (key) => FILTERS.find((f) => f[0] === key)[2]

export default function VendorDashboard({ view, orders, onAdvance, onReset }) {
  const [filter, setFilter] = useState('active')
  const [slot, setSlot] = useState('any')
  const [confirming, setConfirming] = useState(false)

  const shown = orders
    .filter(test(filter))
    .filter((o) => slot === 'any' || o.slotId === slot)
    .sort((a, b) => (a.status === 'collected') - (b.status === 'collected') || b.placedAt - a.placedAt)

  const overview = [
    ['all', 'Total orders', 'Every order so far', LuClipboardList, 'bg-navy text-white'],
    ['pending', 'Pending orders', 'New or accepted', LuHourglass, 'bg-brand-soft'],
    ['preparing', 'Being prepared', 'On the stove now', LuChefHat, 'bg-saffron-soft'],
    ['ready', 'Ready for pickup', 'Waiting at the counter', LuBellRing, 'bg-leaf-soft'],
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{view === 'analytics' ? 'Analytics' : 'Restaurant dashboard'}</h1>
          <p className="mt-1 text-muted">{VENDOR.name}. {VENDOR.detail}.</p>
        </div>
        <button className="btn btn-ghost text-sm" onClick={() => setConfirming(true)}><LuRotateCcw aria-hidden />Reset demo data</button>
      </div>

      {view === 'analytics' ? <Analytics orders={orders} /> : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {overview.map(([key, label, note, Icon, tone]) => (
              <button key={key} data-testid={`overview-${key}`} onClick={() => { setFilter(key); setSlot('any') }}
                className={`rounded-3xl p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-lift ${tone} ${key === 'all' ? 'on-dark' : ''}`}>
                <Icon size={22} aria-hidden />
                <span className="mt-3 block text-4xl font-extrabold tabular-nums">{orders.filter(test(key)).length}</span>
                <span className="block font-bold">{label}</span>
                <span className="block text-sm opacity-75">{note}</span>
              </button>
            ))}
          </div>

          <section aria-labelledby="incoming" className="space-y-4">
            <h2 id="incoming" className="text-2xl font-bold">Incoming orders</h2>
            <div className="flex flex-wrap items-center gap-2">
              {FILTERS.map(([key, label]) => (
                <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}
                  className={`min-h-10 rounded-full px-4 text-sm font-bold transition-colors ${filter === key ? 'bg-navy text-white' : 'bg-white shadow-card hover:bg-brand-soft'}`}>
                  {label} ({orders.filter(test(key)).length})
                </button>
              ))}
              <label className="flex items-center gap-2 text-sm font-bold sm:ml-auto">Pickup slot
                <select value={slot} onChange={(e) => setSlot(e.target.value)} className="min-h-10 rounded-full bg-white px-3 shadow-card">
                  <option value="any">All slots</option>
                  {SLOTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </label>
            </div>
            {shown.length ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {shown.map((o) => <OrderCard key={o.id} order={o} onAdvance={onAdvance} />)}
              </div>
            ) : (
              <Empty icon={LuInbox} title="No orders here" action={<button className="btn btn-ghost" onClick={() => { setFilter('all'); setSlot('any') }}>Show all orders</button>}>
                Nothing matches this status and pickup slot right now.
              </Empty>
            )}
          </section>
        </>
      )}

      {confirming && <ConfirmDialog title="Reset demo data?" message="This removes every order and cart saved in this browser and brings back the sample orders." confirmLabel="Reset data" onConfirm={onReset} onClose={() => setConfirming(false)} />}
    </div>
  )
}
