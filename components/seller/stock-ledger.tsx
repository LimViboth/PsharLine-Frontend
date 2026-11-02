"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { QueryState } from "@/components/shared/query-state"
import { useApi } from "@/lib/api"
import { formatWhen } from "@/lib/format"
import type { StockMovement } from "@/lib/types"
import { cn } from "@/lib/utils"

const REASONS: Record<StockMovement["reason"], string> = {
  initial: "Opening stock",
  sale: "Customer order",
  cancel: "Order cancelled",
  purchase: "Purchase received",
  adjustment: "Manual adjustment",
}

export function StockLedger() {
  const { data, error, loading, reload } = useApi<StockMovement[]>("/api/seller/stock-movements")
  return (
    <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-64 w-full">
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead className="text-right">Change</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                    No stock movements yet.
                  </TableCell>
                </TableRow>
              )}
              {data?.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="text-muted-foreground">{formatWhen(m.createdAt)}</TableCell>
                  <TableCell className="font-medium">{m.product}</TableCell>
                  <TableCell>
                    {REASONS[m.reason]}
                    {m.ref && <span className="ml-2 font-mono text-xs text-muted-foreground">{m.ref}</span>}
                  </TableCell>
                  <TableCell
                    className={cn("text-right font-medium tabular-nums", m.delta > 0 ? "text-emerald-600" : "text-red-600")}
                  >
                    {m.delta > 0 ? `+${m.delta}` : m.delta}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </QueryState>
  )
}
