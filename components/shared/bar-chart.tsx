import { money, weekday } from "@/lib/format"
import type { DailyRevenue } from "@/lib/types"

export function BarChart({ data }: { data: DailyRevenue[] }) {
  const max = Math.max(...data.map((d) => d.value), 1)
  return (
    <div className="flex h-48 items-end gap-2 sm:gap-3" role="img" aria-label="Revenue by day">
      {data.map((d) => (
        <div key={d.date} className="flex h-full flex-1 flex-col justify-end gap-1.5">
          <span className="text-center text-xs text-muted-foreground tabular-nums">{money(d.value)}</span>
          <div
            className="rounded-t-md bg-primary/80 transition-colors hover:bg-primary"
            style={{ height: `${Math.max((d.value / max) * 100, 2)}%` }}
          />
          <span className="text-center text-xs font-medium">{weekday(d.date)}</span>
        </div>
      ))}
    </div>
  )
}
