const OPEN_MINUTES = 11 * 60
const CLOSE_MINUTES = 23 * 60
const SLOT_STEP_MINUTES = 30

function toHHMM(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function toMinutes(hhmm) {
  const [h, m] = String(hhmm).slice(0, 5).split(':').map(Number)
  return h * 60 + m
}

export function generateSlots(durationMinutes) {
  const slots = []
  for (
    let start = OPEN_MINUTES;
    start + durationMinutes <= CLOSE_MINUTES;
    start += SLOT_STEP_MINUTES
  ) {
    slots.push({ start: toHHMM(start), end: toHHMM(start + durationMinutes) })
  }
  return slots
}

export function isSlotBusy(slotStart, durationMinutes, busy) {
  const aStart = toMinutes(slotStart)
  const aEnd = aStart + durationMinutes
  return busy.some((b) => {
    const bStart = toMinutes(b.start_time)
    const bEnd = bStart + Number(b.duration_minutes)
    return aStart < bEnd && aEnd > bStart
  })
}

export function isSlotPast(slotStart, dateISO, todayISO, nowMinutes) {
  return dateISO === todayISO && toMinutes(slotStart) <= nowMinutes
}

export function formatTime12h(hhmm) {
  const [h, m] = String(hhmm).slice(0, 5).split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 || 12
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`
}
