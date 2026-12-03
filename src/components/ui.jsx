import { useEffect, useRef } from 'react'
import { LuCircleCheck, LuInfo, LuX } from 'react-icons/lu'
import { STATUS_LABEL } from '../lib/orders.js'

const TONE = {
  placed: 'bg-brand-soft text-brand-dark',
  accepted: 'bg-sky-soft text-sky',
  preparing: 'bg-saffron-soft text-navy',
  ready: 'bg-leaf-soft text-leaf',
  collected: 'bg-navy/8 text-muted',
}

export const StatusBadge = ({ status }) => (
  <span data-testid="status-badge" className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-bold whitespace-nowrap ${TONE[status]}`}>
    {STATUS_LABEL[status]}
  </span>
)

export const Empty = ({ icon: Icon, title, children, action }) => (
  <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-line px-6 py-10 text-center">
    <span className="grid size-14 place-items-center rounded-full bg-brand-soft text-brand-dark"><Icon size={26} aria-hidden /></span>
    <h3 className="text-lg font-bold">{title}</h3>
    <p className="max-w-sm text-muted">{children}</p>
    {action}
  </div>
)

export const Skeleton = () => (
  <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6" role="status" aria-label="Loading BreakBite">
    <div className="h-64 animate-pulse rounded-3xl bg-line" />
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => <div key={i} className="h-72 animate-pulse rounded-3xl bg-line" />)}
    </div>
  </div>
)

// Native <dialog> gives focus trapping, Escape to close and focus restore.
export function Dialog({ onClose, label, className, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    const opener = document.activeElement
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = ''
      opener?.focus?.()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`bg-transparent p-0 text-navy backdrop:bg-navy/55 ${className}`}
    >
      {children}
    </dialog>
  )
}

export const ConfirmDialog = ({ title, message, confirmLabel, onConfirm, onClose }) => (
  <Dialog label={title} onClose={onClose} className="m-auto w-[min(26rem,calc(100vw-2rem))]">
    <div className="pop-in rounded-3xl bg-white p-6">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 text-muted">{message}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button className="btn btn-ghost" onClick={onClose}>Keep data</button>
        <button className="btn btn-dark" onClick={() => { onConfirm(); onClose() }}>{confirmLabel}</button>
      </div>
    </div>
  </Dialog>
)

export const Toasts = ({ toasts, dismiss }) => (
  <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6">
    {toasts.map((t) => (
      <div key={t.id} className="on-dark pop-in pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl bg-navy py-2 pr-2 pl-4 text-white shadow-lift">
        {t.kind === 'error' ? <LuInfo className="shrink-0 text-saffron" size={20} aria-hidden /> : <LuCircleCheck className="shrink-0 text-saffron" size={20} aria-hidden />}
        <p className="flex-1 py-1 text-sm font-medium">{t.message}</p>
        <button aria-label="Dismiss message" className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-white/10" onClick={() => dismiss(t.id)}><LuX aria-hidden /></button>
      </div>
    ))}
  </div>
)
