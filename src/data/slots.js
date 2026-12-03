export const SLOTS = [
  { id: '1230', label: '12:30 PM – 12:50 PM', start: [12, 30], capacity: 12 },
  { id: '1300', label: '1:00 PM – 1:20 PM', start: [13, 0], capacity: 15 },
  { id: '1330', label: '1:30 PM – 1:50 PM', start: [13, 30], capacity: 15 },
  { id: '1400', label: '2:00 PM – 2:20 PM', start: [14, 0], capacity: 12 },
]

export const slotById = (id) => SLOTS.find((slot) => slot.id === id)
