import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const tones: Record<string, string> = {
  // order
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  confirmed: "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300",
  shipping: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300",
  delivered: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  cancelled: "bg-zinc-200 text-zinc-700 dark:bg-zinc-500/20 dark:text-zinc-300",
  // seller / billing / payment
  active: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  suspended: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300",
  paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  due: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  overdue: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300",
  trial: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
  settled: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  unpaid: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  draft: "bg-zinc-200 text-zinc-700 dark:bg-zinc-500/20 dark:text-zinc-300",
  ordered: "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300",
  received: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  assigned: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  picked_up: "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300",
  in_transit: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300",
  failed: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300",
}

export function StatusBadge({
  status,
  className,
  children,
}: {
  status: string
  className?: string
  children?: React.ReactNode
}) {
  return (
    <Badge variant="secondary" className={cn("capitalize", tones[status], className)}>
      {children ?? status.replace(/_/g, " ")}
    </Badge>
  )
}
