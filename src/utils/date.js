export function getThisSaturday() {
  const now = new Date()
  const day = now.getDay()
  const diff = day === 6 ? 0 : (6 - day + 7) % 7
  const saturday = new Date(now)
  saturday.setDate(now.getDate() + diff)

  const y = saturday.getFullYear()
  const m = String(saturday.getMonth() + 1).padStart(2, '0')
  const d = String(saturday.getDate()).padStart(2, '0')

  return `${y}-${m}-${d}`
}
