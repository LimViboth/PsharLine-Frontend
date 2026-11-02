export const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n)

const TZ = "Asia/Phnom_Penh"
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ })

/** "Today, 09:42" / "Yesterday, 18:27" / "Mon 3 Nov, 11:52" in Cambodia time. */
export function formatWhen(iso: string) {
  const d = new Date(iso)
  const time = d.toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" })
  const now = new Date()
  if (dayKey(d) === dayKey(now)) return `Today, ${time}`
  if (dayKey(d) === dayKey(new Date(now.getTime() - 86_400_000))) return `Yesterday, ${time}`
  return `${d.toLocaleDateString("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" })}, ${time}`
}

/** "YYYY-MM-DD" -> "Mon" (date-only strings are parsed as UTC to avoid off-by-one shifts). */
export const weekday = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short" })

export const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" })

export const formatPeriod = (period: string) =>
  new Date(`${period}-01T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", year: "numeric" })
