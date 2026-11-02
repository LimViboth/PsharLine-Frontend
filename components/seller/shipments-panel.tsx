"use client"

import { useState } from "react"
import { Banknote, Check, LoaderCircle, MapPin, PackageCheck, Phone, RotateCcw, Truck, TriangleAlert } from "lucide-react"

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
import type { Courier, Shipment } from "@/lib/types"

type Filter = "open" | "problems" | "done" | "all"
const FILTERS: { value: Filter; label: string }[] = [
  { value: "open", label: "In progress" },
  { value: "problems", label: "Failed" },
  { value: "done", label: "Completed" },
  { value: "all", label: "All" },
]
const matches = (s: Shipment, f: Filter) =>
  f === "all" ||
  (f === "open" && ["assigned", "picked_up", "in_transit"].includes(s.status)) ||
  (f === "problems" && s.status === "failed") ||
  (f === "done" && ["delivered", "cancelled"].includes(s.status))

/** Collects a note (failure reason) and, when retrying, optionally a different courier. */
function NoteDialog({
  shipment,
  mode,
  couriers,
  onClose,
  onDone,
}: {
  shipment: Shipment
  mode: "fail" | "retry"
  couriers: Courier[]
  onClose: () => void
  onDone: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const f = new FormData(e.currentTarget)
    const courierId = Number(f.get("courierId")) || undefined
    try {
      await api(`/api/seller/logistics/shipments/${shipment.id}/status`, {
        method: "PATCH",
        body: {
          status: mode === "fail" ? "failed" : "assigned",
          note: String(f.get("note") ?? ""),
          ...(mode === "retry" && courierId ? { courierId } : {}),
        },
      })
      onDone()
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>
              {mode === "fail" ? "Delivery failed" : "Retry delivery"} · {shipment.orderCode}
            </DialogTitle>
            <DialogDescription>
              {mode === "fail"
                ? "Record what happened. The customer can see this note on their tracking page."
                : "The order goes back to the courier. You can reassign it."}
            </DialogDescription>
          </DialogHeader>
          {mode === "retry" && (
            <div className="space-y-2">
              <Label htmlFor="r-courier">Courier</Label>
              <NativeSelect id="r-courier" name="courierId" defaultValue={shipment.courierId ?? ""}>
                {couriers
                  .filter((c) => c.active || c.id === shipment.courierId)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </NativeSelect>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="r-note">{mode === "fail" ? "Reason" : "Note"}</Label>
            <Input
              id="r-note"
              name="note"
              maxLength={500}
              required={mode === "fail"}
              placeholder={mode === "fail" ? "e.g. Customer not home" : "e.g. Redeliver tomorrow morning"}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="submit" variant={mode === "fail" ? "destructive" : "default"} disabled={busy}>
              {busy && <LoaderCircle className="animate-spin" />}
              {mode === "fail" ? "Mark as failed" : "Retry delivery"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function ShipmentsPanel({ refreshKey }: { refreshKey: number }) {
  const shipments = useApi<Shipment[]>(`/api/seller/logistics/shipments?k=${refreshKey}`)
  const couriers = useApi<Courier[]>("/api/seller/logistics/couriers")
  const [filter, setFilter] = useState<Filter>("open")
  const [dialog, setDialog] = useState<{ shipment: Shipment; mode: "fail" | "retry" } | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  async function advance(s: Shipment, status: string) {
    setActionError(null)
    setBusyId(s.id)
    try {
      await api(`/api/seller/logistics/shipments/${s.id}/status`, { method: "PATCH", body: { status } })
      shipments.reload()
      couriers.reload()
    } catch (e) {
      setActionError((e as Error).message)
    } finally {
      setBusyId(null)
    }
  }

  const visible = shipments.data?.filter((s) => matches(s, filter)) ?? []

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <Button key={f.value} size="sm" variant={f.value === filter ? "default" : "outline"} onClick={() => setFilter(f.value)}>
            {f.label}
            {f.value !== "all" && shipments.data && (
              <span className="opacity-70">{shipments.data.filter((s) => matches(s, f.value)).length}</span>
            )}
          </Button>
        ))}
      </div>

      {dialog && (
        <NoteDialog
          {...dialog}
          couriers={couriers.data ?? []}
          onClose={() => setDialog(null)}
          onDone={() => {
            shipments.reload()
            couriers.reload()
          }}
        />
      )}
      {actionError && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {actionError}
        </p>
      )}

      <QueryState loading={shipments.loading} error={shipments.error} onRetry={shipments.reload} skeletonClassName="h-64 w-full">
        {visible.length === 0 ? (
          <p className="rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">
            No shipments in this view.
          </p>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {visible.map((s) => (
              <Card key={s.id}>
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-sm font-semibold">{s.orderCode}</p>
                      <p className="text-xs text-muted-foreground">
                        {s.trackingCode} · {s.courier ?? "No courier"}
                      </p>
                    </div>
                    <StatusBadge status={s.status} />
                  </div>

                  <div className="space-y-1 text-sm">
                    <p className="font-medium">{s.customer}</p>
                    <p className="flex items-center gap-1.5 text-muted-foreground">
                      <Phone className="size-3.5" /> {s.phone}
                    </p>
                    <p className="flex items-start gap-1.5 text-muted-foreground">
                      <MapPin className="mt-0.5 size-3.5 shrink-0" /> {s.address}
                    </p>
                    {s.codAmount > 0 && (
                      <p className="flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-300">
                        <Banknote className="size-3.5" /> Collect {money(s.codAmount)} cash
                      </p>
                    )}
                  </div>

                  <details className="text-sm">
                    <summary className="cursor-pointer text-muted-foreground">Timeline ({s.events.length})</summary>
                    <ol className="mt-2 space-y-1.5 border-l pl-3">
                      {s.events.map((e, i) => (
                        <li key={i} className="relative text-xs">
                          <span className="absolute top-1.5 -left-[0.9rem] size-1.5 rounded-full bg-primary" />
                          <span className="font-medium capitalize">{e.status.replace(/_/g, " ")}</span>
                          <span className="text-muted-foreground"> · {formatWhen(e.at)}</span>
                          {e.note && <span className="block text-muted-foreground">{e.note}</span>}
                        </li>
                      ))}
                    </ol>
                  </details>

                  <div className="flex flex-wrap gap-2">
                    {s.status === "assigned" && (
                      <Button size="sm" disabled={busyId === s.id} onClick={() => advance(s, "picked_up")}>
                        <PackageCheck /> Picked up
                      </Button>
                    )}
                    {s.status === "picked_up" && (
                      <Button size="sm" disabled={busyId === s.id} onClick={() => advance(s, "in_transit")}>
                        <Truck /> On the way
                      </Button>
                    )}
                    {s.status === "in_transit" && (
                      <Button size="sm" disabled={busyId === s.id} onClick={() => advance(s, "delivered")}>
                        <Check /> Delivered{s.codAmount > 0 ? " & cash collected" : ""}
                      </Button>
                    )}
                    {["assigned", "picked_up", "in_transit"].includes(s.status) && (
                      <Button size="sm" variant="outline" onClick={() => setDialog({ shipment: s, mode: "fail" })}>
                        <TriangleAlert /> Failed
                      </Button>
                    )}
                    {s.status === "failed" && (
                      <Button size="sm" onClick={() => setDialog({ shipment: s, mode: "retry" })}>
                        <RotateCcw /> Retry delivery
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </QueryState>
    </div>
  )
}
