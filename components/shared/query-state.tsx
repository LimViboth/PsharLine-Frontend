import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiError } from "@/lib/api"

/** Shared loading / error placeholder for API-backed views. Renders children once data is ready. */
export function QueryState({
  loading,
  error,
  onRetry,
  skeletonClassName = "h-64 w-full",
  children,
}: {
  loading: boolean
  error?: ApiError
  onRetry?: () => void
  skeletonClassName?: string
  children: React.ReactNode
}) {
  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-8 text-center text-sm">
        <p className="text-destructive">{error.message}</p>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        )}
      </div>
    )
  }
  if (loading) return <Skeleton className={skeletonClassName} />
  return <>{children}</>
}
