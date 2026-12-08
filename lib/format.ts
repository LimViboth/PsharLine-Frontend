export const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n)

const TZ = "Asia/Phnom_Penh"
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ })

export function formatWhen(iso: string) {
  const d = new Date(iso)
  const time = d.toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" })
  const now = new Date()
  if (dayKey(d) === dayKey(now)) return `Today, ${time}`
  if (dayKey(d) === dayKey(new Date(now.getTime() - 86_400_000))) return `Yesterday, ${time}`
  return `${d.toLocaleDateString("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" })}, ${time}`
}

export const parseDateOnly = (date: string) => new Date(`${date}T00:00:00Z`)

export const weekday = (date: string) =>
  parseDateOnly(date).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short" })

export const formatDate = (date: string) =>
  parseDateOnly(date).toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" })

export const formatPeriod = (period: string) =>
  parseDateOnly(`${period}-01`).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", year: "numeric" })
