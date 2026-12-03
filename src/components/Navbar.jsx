import { useState } from 'react'
import { LuChartColumn, LuChevronDown, LuClipboardList, LuHouse, LuLayoutDashboard, LuMenu, LuReceipt, LuShoppingBag, LuStore, LuUser, LuX } from 'react-icons/lu'
import { STUDENTS, VENDOR } from '../data/accounts.js'

const STUDENT_LINKS = [
  ['/', 'Home', LuHouse],
  ['/orders', 'My Orders', LuReceipt],
  ['/dashboard', 'Student Dashboard', LuLayoutDashboard],
  ['/profile', 'Profile', LuUser],
]
const VENDOR_LINKS = [
  ['/vendor', 'Orders', LuClipboardList],
  ['/vendor/analytics', 'Analytics', LuChartColumn],
]

const isActive = (path, href) => (href === '/' || href === '/vendor' ? path === href : path.startsWith(href))

export const Logo = () => (
  <span className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
    <span className="grid size-9 place-items-center rounded-xl bg-brand">
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="#172033" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" />
      </svg>
    </span>
    BreakBite
  </span>
)

export default function Navbar({ path, accountId, onSwitch, cartCount, onOpenCart }) {
  const [open, setOpen] = useState(false)
  const isVendor = accountId === VENDOR.id
  const links = isVendor ? VENDOR_LINKS : STUDENT_LINKS

  const linkList = (className) =>
    links.map(([href, label, Icon]) => (
      <a key={href} href={`#${href}`} onClick={() => setOpen(false)} aria-current={isActive(path, href) ? 'page' : undefined}
        className={`${className} flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-bold whitespace-nowrap transition-colors ${isActive(path, href) ? 'bg-navy text-white' : 'text-muted hover:bg-brand-soft hover:text-navy'}`}>
        <Icon size={17} aria-hidden />{label}
      </a>
    ))

  const switcher = (id) => (
    <label className="relative flex items-center">
      <span className="sr-only">Demo account</span>
      <select id={id} value={accountId} onChange={(e) => { setOpen(false); onSwitch(e.target.value) }}
        className="min-h-11 w-full appearance-none rounded-full bg-white py-2 pr-9 pl-4 text-sm font-bold shadow-[inset_0_0_0_1px_#E6D8C8]">
        <optgroup label="Student accounts">{STUDENTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</optgroup>
        <optgroup label="Vendor account"><option value={VENDOR.id}>Vendor: Food Court</option></optgroup>
      </select>
      <LuChevronDown className="pointer-events-none absolute right-3" aria-hidden />
    </label>
  )

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-cream/92 backdrop-blur">
      <div className="on-dark flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-navy px-4 py-1.5 text-center text-xs font-medium text-white">
        <span className="rounded-full bg-saffron px-2.5 py-0.5 font-extrabold text-navy">Prototype Demo</span>
        <span>Local demo: orders are saved in this browser only and do not sync across devices.</span>
        <button className="min-h-7 font-extrabold text-saffron underline underline-offset-4 xl:hidden" onClick={() => onSwitch(isVendor ? STUDENTS[0].id : VENDOR.id)}>
          {isVendor ? 'Open student app' : 'Open vendor dashboard'}
        </button>
      </div>
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <a href={isVendor ? '#/vendor' : '#/'} aria-label="BreakBite home" className="rounded-lg"><Logo /></a>
        <nav aria-label="Main" className="ml-3 hidden gap-1 lg:flex">{linkList('')}</nav>
        <div className="ml-auto flex items-center gap-2">
          <button className="btn btn-ghost hidden! text-sm whitespace-nowrap xl:inline-flex!" onClick={() => onSwitch(isVendor ? STUDENTS[0].id : VENDOR.id)}>
            {isVendor ? <LuUser aria-hidden /> : <LuStore aria-hidden />}{isVendor ? 'Student app' : 'Vendor dashboard'}
          </button>
          <div className="hidden w-48 lg:block">{switcher('account-desktop')}</div>
          {!isVendor && (
            <button className="btn btn-primary relative px-3.5!" onClick={onOpenCart} aria-label={`Open cart, ${cartCount} items`}>
              <LuShoppingBag size={20} aria-hidden />
              <span className="min-w-5 text-sm tabular-nums">{cartCount}</span>
            </button>
          )}
          <button className="btn btn-ghost px-3! lg:hidden!" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
            {open ? <LuX size={20} aria-hidden /> : <LuMenu size={20} aria-hidden />}
          </button>
        </div>
      </div>
      {open && (
        <div className="pop-in space-y-3 border-t border-line px-4 py-4 lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">{linkList('min-h-11')}</nav>
          {switcher('account-mobile')}
          <button className="btn btn-dark w-full" onClick={() => { setOpen(false); onSwitch(isVendor ? STUDENTS[0].id : VENDOR.id) }}>
            {isVendor ? 'Go to student app' : 'Go to vendor dashboard'}
          </button>
        </div>
      )}
    </header>
  )
}
