import { STUDENTS } from '../data/accounts.js'
import { slotById } from '../data/slots.js'

export default function Profile({ student, orderCount, onSwitch, storageWorks }) {
  const rows = [['Course', student.course], ['Demo roll number', student.rollNo], ['Usual break', slotById(student.breakSlot).label], ['Orders', orderCount]]
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Profile</h1>
      <section className="card p-6">
        <div className="flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-brand text-2xl font-extrabold">{student.name.split(' ').map((p) => p[0]).join('')}</span>
          <div><h2 className="text-2xl font-bold">{student.name}</h2><p className="text-muted">Demo student account</p></div>
        </div>
        <dl className="mt-5 divide-y divide-line">
          {rows.map(([k, v]) => <div key={k} className="flex flex-wrap justify-between gap-2 py-3"><dt className="text-muted">{k}</dt><dd className="font-bold">{v}</dd></div>)}
        </dl>
      </section>
      <section className="card space-y-3 p-6">
        <h2 className="text-xl font-bold">Switch demo account</h2>
        <div className="flex flex-wrap gap-3">
          {STUDENTS.filter((s) => s.id !== student.id).map((s) => <button key={s.id} className="btn btn-ghost" onClick={() => onSwitch(s.id)}>Switch to {s.name}</button>)}
          <button className="btn btn-dark" onClick={() => onSwitch('vendor')}>Open vendor dashboard</button>
        </div>
        <p className="text-sm text-muted">{storageWorks ? 'Data is stored in this browser with localStorage. It stays after a refresh, but is not shared with other devices or browsers.' : 'This browser is blocking storage, so orders will be lost when you refresh.'}</p>
      </section>
    </div>
  )
}
