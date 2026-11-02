"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { QueryState } from "@/components/shared/query-state"
import { StatusBadge } from "@/components/shared/status-badge"
import { useApi } from "@/lib/api"
import { formatWhen, money } from "@/lib/format"

type Payment = {
  id: string
  ref: string
  method: string
  amount: number
  state: string
  createdAt: string
  kind: "order" | "invoice"
}

export function PaymentsView() {
  const { data, error, loading, reload } = useApi<Payment[]>("/api/admin/payments")
  return (
    <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-80 w-full">
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Payment</TableHead>
                <TableHead>For</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>State</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    No payments yet.
                  </TableCell>
                </TableRow>
              )}
              {data?.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-xs">{p.id}</TableCell>
                  <TableCell>
                    <span className="font-mono text-xs">{p.ref}</span>
                    <span className="ml-2 text-xs text-muted-foreground">{p.kind}</span>
                  </TableCell>
                  <TableCell className="uppercase">{p.method}</TableCell>
                  <TableCell className="text-muted-foreground">{formatWhen(p.createdAt)}</TableCell>
                  <TableCell>
                    <StatusBadge status={p.state} />
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{money(p.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </QueryState>
  )
}
