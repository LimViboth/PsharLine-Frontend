"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useState } from "react"
import { Bell, CheckCircle2, Clock, LoaderCircle, QrCode, Truck } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { QueryState } from "@/components/shared/query-state"
import { StatusBadge } from "@/components/shared/status-badge"
import { api, useApi } from "@/lib/api"
import { formatWhen, money } from "@/lib/format"
import type { OrderItem } from "@/lib/types"

type PublicOrder = {
  code: string
  status: string
  paymentMethod: "cod" | "khqr"
  paymentStatus: "unpaid" | "paid"
  subtotal: number
  deliveryFee: number
  total: number
  shop: string
  items: (OrderItem & { unitPrice: number })[]
  payment: { reference: string; state: string; qrPayload: string | null; expiresAt: string | null } | null
  shipment: {
    status: string
    trackingCode: string | null
    courier: string | null
    events: { status: string; note: string | null; at: string }[]
  } | null
}

/** Decorative stand-in for a real KHQR code — the backend supplies the actual payload. */
function QrPlaceholder() {
  const cells = Array.from({ length: 21 * 21 }, (_, i) => {
    const x = i % 21
    const y = Math.floor(i / 21)
    const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13)
    if (finder) {
      const lx = x > 13 ? x - 14 : x
      const ly = y > 13 ? y - 14 : y
      return lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx > 1 && lx < 5 && ly > 1 && ly < 5)
    }
    return (x * 7 + y * 13 + x * y) % 3 === 0
  })
  return (
    <div
      role="img"
      aria-label="KHQR code placeholder"
      className="grid size-44 grid-cols-[repeat(21,1fr)] gap-0 rounded-lg bg-white p-3 ring-1 ring-border"
    >
      {cells.map((on, i) => (
        <span key={i} className={on ? "bg-black" : "bg-white"} />
      ))}
    </div>
  )
}

export function OrderStatusView() {
  const { slug, code } = useParams<{ slug: string; code: string }>()
  const { data, error, loading, reload } = useApi<PublicOrder>(`/api/orders/${code}`, {
    refreshMs: 3000,
    // Keep polling while a KHQR payment is unpaid or the order is still on its way.
    keepPolling: (o) =>
      (o.paymentMethod === "khqr" && o.payment?.state === "pending") || !["delivered", "cancelled"].includes(o.status),
  })
  const [simulating, setSimulating] = useState(false)
  const [simError, setSimError] = useState<string | null>(null)

  async function simulate(reference: string) {
    setSimulating(true)
    setSimError(null)
    try {
      await api(`/api/payments/${reference}/simulate`, { method: "POST", body: {} })
      reload()
    } catch (e) {
      setSimError((e as Error).message)
    } finally {
      setSimulating(false)
    }
  }

  return (
    <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="mx-auto h-96 w-full max-w-xl">
      {data && (
        <div className="mx-auto max-w-xl space-y-6 py-4">
          <div className="space-y-3 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15">
              <CheckCircle2 className="size-7" />
            </span>
            <h1 className="text-2xl font-semibold tracking-tight">Order placed</h1>
            <p className="text-sm text-muted-foreground">
              Order ID <span className="font-mono font-medium text-foreground">{data.code}</span> ·{" "}
              <StatusBadge status={data.status} />
            </p>
          </div>

          {data.paymentMethod === "khqr" && data.payment?.state === "pending" && data.payment.qrPayload && (
            <Card>
              <CardHeader className="items-center text-center">
                <CardTitle className="flex items-center gap-2">
                  <QrCode className="size-4" /> Pay {money(data.total)} with KHQR
                </CardTitle>
                <CardDescription>Scan with any Bakong-enabled banking app.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-3">
                <QrPlaceholder />
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="size-3.5" /> Waiting for payment…
                </p>
                {data.payment.qrPayload.startsWith("KHQR-MOCK") && (
                  <div className="space-y-1 text-center">
                    <Button variant="outline" size="sm" disabled={simulating} onClick={() => simulate(data.payment!.reference)}>
                      {simulating && <LoaderCircle className="animate-spin" />}
                      Simulate payment (test mode)
                    </Button>
                    {simError && <p className="text-xs text-destructive">{simError}</p>}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {data.paymentMethod === "khqr" && data.paymentStatus === "paid" && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-center text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">
              Payment received — thank you!
            </p>
          )}
          {data.paymentMethod === "khqr" && data.payment?.state === "failed" && data.paymentStatus !== "paid" && (
            <p className="rounded-lg bg-muted px-3 py-2 text-center text-sm text-muted-foreground">
              This payment is no longer valid. Please contact the seller.
            </p>
          )}

          {data.shipment && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="size-4" /> Delivery
                  <StatusBadge status={data.shipment.status} className="ml-auto" />
                </CardTitle>
                <CardDescription>
                  {data.shipment.courier ? `${data.shipment.courier} · ` : ""}
                  Tracking {data.shipment.trackingCode}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ol className="space-y-2 border-l pl-4">
                  {[...data.shipment.events].reverse().map((e, i) => (
                    <li key={i} className="relative text-sm">
                      <span className="absolute top-1.5 -left-[1.28rem] size-2 rounded-full bg-primary" />
                      <span className="font-medium capitalize">{e.status.replace(/_/g, " ")}</span>
                      <span className="text-xs text-muted-foreground"> · {formatWhen(e.at)}</span>
                      {e.note && <span className="block text-xs text-muted-foreground">{e.note}</span>}
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="space-y-3 text-sm">
              <ul className="divide-y">
                {data.items.map((i, idx) => (
                  <li key={idx} className="flex justify-between gap-3 py-2 first:pt-0">
                    <span>
                      {i.name} × {i.quantity}
                      <span className="block text-xs text-muted-foreground">
                        {i.color} · {i.size}
                      </span>
                    </span>
                    <span className="tabular-nums">{money(i.unitPrice * i.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between border-t pt-3 font-semibold">
                <span>Total</span>
                <span>{money(data.total)}</span>
              </div>
              <p className="flex items-start gap-2 pt-1">
                <Bell className="mt-0.5 size-4 shrink-0 text-primary" />
                {data.shop} has been alerted on Telegram and will confirm your order shortly.
              </p>
              {data.paymentMethod === "cod" && (
                <p className="text-muted-foreground">Please have {money(data.total)} ready for the courier.</p>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-center">
            <Link href={`/shop/${slug}`} className={buttonVariants({ variant: "outline" })}>
              Continue shopping
            </Link>
          </div>
        </div>
      )}
    </QueryState>
  )
}
