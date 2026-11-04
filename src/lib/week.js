const WEEKDAY_LABELS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo']

export function toISODate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function startOfWeek(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d
}

export function addDays(date, days) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function shiftWeek(weekStart, deltaWeeks) {
  return toISODate(addDays(parseISODate(weekStart), deltaWeeks * 7))
}

export function currentWeekStart() {
  return toISODate(startOfWeek(new Date()))
}

export function weekRangeLabel(weekStart) {
  const start = parseISODate(weekStart)
  const end = addDays(start, 6)
  const startLabel = start.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: start.getMonth() === end.getMonth() ? undefined : 'short',
  })
  const endLabel = end.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })
  return `${startLabel} – ${endLabel}`
}

export function weekTitle(weekStart, current = currentWeekStart()) {
  if (weekStart === current) return 'Esta semana'
  if (weekStart === shiftWeek(current, -1)) return 'Semana passada'
  return weekRangeLabel(weekStart)
}

export function weekDays(weekStart) {
  const start = parseISODate(weekStart)
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(start, index)
    return {
      iso: toISODate(date),
      short: WEEKDAY_LABELS[index].slice(0, 3),
      label: WEEKDAY_LABELS[index],
      dayNumber: date.getDate(),
    }
  })
}

export function dueDateLabel(iso, today = toISODate(new Date())) {
  if (!iso) return null
  if (iso === today) return 'hoje'
  const date = parseISODate(iso)
  const weekday = WEEKDAY_LABELS[(date.getDay() + 6) % 7].slice(0, 3)
  return `${weekday} ${date.getDate()}/${date.getMonth() + 1}`
}

export { WEEKDAY_LABELS }
