import { cn } from "@/lib/utils"

export type HBarItem = { label: string; value: number; display?: string; sub?: string; muted?: boolean }

/** Ranked horizontal bars, one hue, every bar directly labeled with its value. */
export function HBarList({ items, empty = "No data yet." }: { items: HBarItem[]; empty?: string }) {
  const max = Math.max(...items.map((i) => i.value), 1)
  if (items.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>
  return (
    <ul className="space-y-3">
      {items.map((i) => (
        <li key={i.label} className="space-y-1.5" title={`${i.label}: ${i.display ?? i.value}${i.sub ? ` · ${i.sub}` : ""}`}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate font-medium">{i.label}</span>
            <span className="shrink-0 tabular-nums">
              {i.display ?? i.value}
              {i.sub && <span className="ml-2 text-xs text-muted-foreground">{i.sub}</span>}
            </span>
          </div>
          <div className="h-2 rounded-full bg-muted">
            <div
              className={cn("h-full rounded-full", i.muted ? "bg-muted-foreground/50" : "bg-primary/80")}
              style={{ width: `${Math.max((i.value / max) * 100, i.value > 0 ? 2 : 0)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
