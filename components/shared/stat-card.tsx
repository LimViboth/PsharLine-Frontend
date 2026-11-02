import type { LucideIcon } from "lucide-react"
import { TrendingDown, TrendingUp } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export function StatCard({
  label,
  value,
  delta,
  icon: Icon,
  deltaLabel = "vs last week",
}: {
  label: string
  value: string
  delta?: number
  icon: LucideIcon
  deltaLabel?: string
}) {
  const up = (delta ?? 0) >= 0
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tracking-tight">{value}</p>
          {delta !== undefined && (
            <p
              className={cn(
                "flex items-center gap-1 text-xs font-medium",
                up ? "text-emerald-600" : "text-red-600"
              )}
            >
              {up ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
              {Math.abs(delta)}% {deltaLabel}
            </p>
          )}
        </div>
        <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4.5" />
        </span>
      </CardContent>
    </Card>
  )
}
