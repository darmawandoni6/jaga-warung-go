function pad(value: number) {
  return String(value).padStart(2, '0')
}

export function toDateInputValue(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function parseDateInput(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, (month ?? 1) - 1, day ?? 1)
}

export function getCurrentMonthRange(now = new Date()) {
  const from = new Date(now.getFullYear(), now.getMonth(), 1)
  return {
    from: toDateInputValue(from),
    to: toDateInputValue(now),
  }
}

export function addDays(value: string, days: number) {
  const date = parseDateInput(value)
  date.setDate(date.getDate() + days)
  return toDateInputValue(date)
}

export function eachDateInRange(from: string, to: string) {
  if (from > to) return []
  const dates: string[] = []
  let current = from
  while (current <= to) {
    dates.push(current)
    current = addDays(current, 1)
  }
  return dates
}
