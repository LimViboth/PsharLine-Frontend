"use client"

import { useState } from "react"
import { CalendarClock, LoaderCircle, QrCode } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { QueryState } from "@/components/shared/query-state"
import { StatusBadge } from "@/components/shared/status-badge"
import { api, useApi } from "@/lib/api"
import { formatDate, formatPeriod, money } from "@/lib/format"
import { errorMessage } from "@/lib/utils"

type Invoice = {
  id: number
  code: string
  period: string
  amount: number
  status: "due" | "paid"
  dueDate: string
  paidAt: string | null
}
type Charge = { reference: string; amount: number; qrPayload: string; expiresAt: string }

export function BillingView() {
  const { data, error, loading, reload } = useApi<Invoice[]>("/api/seller/invoices")
  const [charge, setCharge] = useState<Charge | null>(null)
  const [busy, setBusy] = useState<number | null>(null)
  const [simulating, setSimulating] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const open = data?.find((i) => i.status === "due")

  async function startPayment(invoiceId: number) {
    setActionError(null)
    setBusy(invoiceId)
    try {
      setCharge(await api<Charge>(`/api/seller/invoices/${invoiceId}/pay`, { method: "POST", body: {} }))
    } catch (e) {
      setActionError(errorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  async function simulate() {
    if (!charge) return
    setSimulating(true)
    setActionError(null)
    try {
      await api(`/api/payments/${charge.reference}/simulate`, { method: "POST", body: {} })
      setCharge(null)
      reload()
    } catch (e) {
      setActionError(errorMessage(e))
    } finally {
      setSimulating(false)
    }
  }

  return (
    <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-96 w-full">
      {data && (
        <>
          {actionError && (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {actionError}
            </p>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarClock className="size-4" />
                {open ? `${formatPeriod(open.period)} invoice` : "Billing"}
              </CardTitle>
              <CardDescription>Monthly Phsaline platform charge</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center justify-between gap-4">
              {open ? (
                <>
                  <div>
                    <p className="text-3xl font-semibold tracking-tight">{money(open.amount)}</p>
                    <p className="text-sm text-muted-foreground">Due {formatDate(open.dueDate)}</p>
                  </div>
                  <Button size="lg" className="h-10" disabled={busy === open.id} onClick={() => startPayment(open.id)}>
                    {busy === open.id ? <LoaderCircle className="animate-spin" /> : <QrCode />} Pay with KHQR
                  </Button>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">You&apos;re all paid up. Nothing is due.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Invoice history</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                        No invoices yet.
                      </TableCell>
                    </TableRow>
                  )}
                  {data.map((i) => (
                    <TableRow key={i.id}>
                      <TableCell className="font-mono text-xs">{i.code}</TableCell>
                      <TableCell>{formatPeriod(i.period)}</TableCell>
                      <TableCell className="space-x-2">
                        <StatusBadge status={i.status} />
                        <span className="text-xs text-muted-foreground">
                          {i.status === "paid" && i.paidAt
                            ? `Paid ${formatDate(i.paidAt.slice(0, 10))}`
                            : `Due ${formatDate(i.dueDate)}`}
                        </span>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{money(i.amount)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Dialog open={charge !== null} onOpenChange={(o) => !o && (setCharge(null), reload())}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Pay {charge ? money(charge.amount) : ""} with KHQR</DialogTitle>
                <DialogDescription>Scan with any Bakong-enabled banking app. This code expires in 10 minutes.</DialogDescription>
              </DialogHeader>
              {charge && (
                <div className="flex flex-col items-center gap-3">
                  <p className="rounded-lg bg-muted px-3 py-6 text-center font-mono text-xs break-all">{charge.qrPayload}</p>
                  {charge.qrPayload.startsWith("KHQR-MOCK") && (
                    <Button variant="outline" size="sm" disabled={simulating} onClick={simulate}>
                      {simulating && <LoaderCircle className="animate-spin" />}
                      Simulate payment (test mode)
                    </Button>
                  )}
                </div>
              )}
            </DialogContent>
          </Dialog>
        </>
      )}
    </QueryState>
  )
}
