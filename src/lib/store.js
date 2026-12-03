// Shared data for the student app and the vendor dashboard, saved in this browser's localStorage.
// To move to a real backend (for example Supabase), replace read() and write() and subscribe to its changes.
import { useSyncExternalStore } from 'react'
import { initialState } from './orders.js'

const KEY = 'breakbite.demo.v1'
const listeners = new Set()
export let storageWorks = true

const isValid = (s) => s?.version === 1 && Array.isArray(s.orders) && typeof s.carts === 'object'

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return isValid(saved) ? saved : null
  } catch {
    return null
  }
}

function write(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
    storageWorks = true
  } catch {
    storageWorks = false
  }
}

// The account is chosen per tab, so one tab can stay a student while another is the vendor.
const TAB_KEY = 'breakbite.account'
const tabAccount = () => {
  try { return sessionStorage.getItem(TAB_KEY) } catch { return null }
}

let state = read()
if (!state) {
  state = initialState()
  write(state)
}
state = { ...state, accountId: tabAccount() ?? state.accountId }

const emit = () => listeners.forEach((fn) => fn())

// Applies a change on top of the latest saved data, so another tab's updates are not overwritten.
export function update(change) {
  const latest = storageWorks ? read() : null
  const result = change(latest ? { ...latest, accountId: state.accountId } : state)
  const next = result.state ?? result
  state = next
  write(next)
  emit()
  return result
}

export function setAccount(accountId) {
  try { sessionStorage.setItem(TAB_KEY, accountId) } catch { /* choice lasts until reload */ }
  update((s) => ({ ...s, accountId }))
}

export function resetDemo() {
  update((s) => ({ ...initialState(), accountId: s.accountId }))
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY) return
    const latest = read()
    if (latest) {
      state = { ...latest, accountId: state.accountId }
      emit()
    }
  })
}

export const useStore = () =>
  useSyncExternalStore(
    (fn) => (listeners.add(fn), () => listeners.delete(fn)),
    () => state,
  )
