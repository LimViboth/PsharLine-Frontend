"use client"

import { useState } from "react"
import { LoaderCircle, MapPin, Phone, Truck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect } from "@/components/shared/native-select"
import { QueryState } from "@/components/shared/query-state"
import { StatusBadge } from "@/components/shared/status-badge"
import { api, useApi } from "@/lib/api"
import { formatWhen, money } from "@/lib/format"
import type { Courier, ReadyOrder } from "@/lib/types"
import { errorMessage } from "@/lib/utils"

function ArrangeDialog({
  order,
  couriers,
  onClose,
  onDone,
}: {
  order: ReadyOrder
  couriers: Courier[]
  onClose: () => void
  onDone: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const active = couriers.filter((c) => c.active)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const f = new FormData(e.currentTarget)
    try {
      await api("/api/seller/logistics/shipments", {
        method: "POST",
        body: {
          orderId: order.id,
          courierId: Number(f.get("courierId")),
          trackingCode: String(f.get("trackingCode") ?? ""),
          note: String(f.get("note") ?? ""),
        },
      })
      onDone()
      onClose()
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Arrange delivery · {order.code}</DialogTitle>
            <DialogDescription>
              {order.customer} · {order.address}
            </DialogDescription>
          </DialogHeader>
          {active.length === 0 ? (
            <p className="rounded-lg bg-muted px-3 py-4 text-center text-sm text-muted-foreground">
              Add a courier in the Couriers tab first.
            </p>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="a-courier">Courier</Label>
                <NativeSelect id="a-courier" name="courierId" required defaultValue="">
                  <option value="" disabled>
                    Choose a courier
                  </option>
                  {active.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.openShipments} open)
                    </option>
                  ))}
                </NativeSelect>
              </div>
              <div className="space-y-2">
                <Label htmlFor="a-track">Tracking code (optional)</Label>
                <Input id="a-track" name="trackingCode" maxLength={60} placeholder="We generate one if left empty" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="a-note">Note for the courier (optional)</Label>
                <Input id="a-note" name="note" maxLength={500} />
              </div>
              {order.payment === "cod" && order.paymentStatus === "unpaid" && (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
                  Courier collects <strong>{money(order.total)}</strong> in cash on delivery.
                </p>
              )}
            </>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {active.length > 0 && (
            <DialogFooter>
              <Button type="submit" disabled={busy}>
                {busy ? <LoaderCircle className="animate-spin" /> : <Truck />} Send out for delivery
              </Button>
            </DialogFooter>
          )}
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function ReadyToShip({ onShipped }: { onShipped: () => void }) {
  const ready = useApi<ReadyOrder[]>("/api/seller/logistics/ready")
  const couriers = useApi<Courier[]>("/api/seller/logistics/couriers")
  const [arranging, setArranging] = useState<ReadyOrder | null>(null)

  return (
    <QueryState
      loading={ready.loading || couriers.loading}
      error={ready.error ?? couriers.error}
      onRetry={() => (ready.reload(), couriers.reload())}
      skeletonClassName="h-48 w-full"
    >
      {arranging && (
        <ArrangeDialog
          order={arranging}
          couriers={couriers.data ?? []}
          onClose={() => setArranging(null)}
          onDone={() => {
            ready.reload()
            couriers.reload()
            onShipped()
          }}
        />
      )}
      {ready.data?.length === 0 ? (
        <p className="rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">
          Nothing waiting. Confirm an order in Orders and it will show up here.
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {ready.data?.map((o) => (
            <Card key={o.id}>
              <CardContent className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-sm font-semibold">{o.code}</p>
                    <p className="text-xs text-muted-foreground">{formatWhen(o.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={o.payment === "cod" ? "unpaid" : "paid"}>
                      {o.payment === "cod" ? "COD" : "KHQR paid"}
                    </StatusBadge>
                    <span className="font-semibold tabular-nums">{money(o.total)}</span>
                  </div>
                </div>
                <div className="space-y-1 text-sm">
                  <p className="font-medium">{o.customer}</p>
                  <p className="flex items-center gap-1.5 text-muted-foreground">
                    <Phone className="size-3.5" /> {o.phone}
                  </p>
                  <p className="flex items-start gap-1.5 text-muted-foreground">
                    <MapPin className="mt-0.5 size-3.5 shrink-0" /> {o.address}
                  </p>
                </div>
                <Button size="sm" onClick={() => setArranging(o)}>
                  <Truck /> Arrange delivery
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </QueryState>
  )
}
