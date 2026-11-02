"use client"

import { useState } from "react"
import { Ban, Check, LoaderCircle, PackageCheck, Plus, Send, Trash2, X } from "lucide-react"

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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { NativeSelect } from "@/components/shared/native-select"
import { QueryState } from "@/components/shared/query-state"
import { StatusBadge } from "@/components/shared/status-badge"
import { api, useApi } from "@/lib/api"
import { formatDate, money } from "@/lib/format"
import type { PurchaseOrder, SellerProductFull, Supplier } from "@/lib/types"

type Line = { productId: string; quantity: string; unitCost: string }
const emptyLine: Line = { productId: "", quantity: "1", unitCost: "" }

function NewPurchaseOrderDialog({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const suppliers = useApi<Supplier[]>("/api/seller/procurement/suppliers")
  const products = useApi<SellerProductFull[]>("/api/seller/products")
  const [lines, setLines] = useState<Line[]>([emptyLine])
  const [shipping, setShipping] = useState("0")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const activeSuppliers = suppliers.data?.filter((s) => s.active) ?? []
  const subtotal = lines.reduce((sum, l) => sum + (Number(l.quantity) || 0) * (Number(l.unitCost) || 0), 0)

  const setLine = (i: number, patch: Partial<Line>) =>
    setLines((ls) => ls.map((l, idx) => (idx === i ? { ...l, ...patch } : l)))

  function pickProduct(i: number, productId: string) {
    const cost = products.data?.find((p) => String(p.id) === productId)?.cost
    // Pre-fill with the last price paid, unless the user already typed one.
    setLine(i, { productId, ...(lines[i].unitCost === "" && cost != null ? { unitCost: String(cost) } : {}) })
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    // Two submit buttons: "Save as draft" and "Place order" carry their intent in `value`.
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
    const status = submitter?.value === "ordered" ? "ordered" : "draft"
    setError(null)
    const f = new FormData(e.currentTarget)
    setBusy(true)
    try {
      await api("/api/seller/procurement/orders", {
        method: "POST",
        body: {
          supplierId: Number(f.get("supplierId")),
          status,
          expectedDate: String(f.get("expectedDate") ?? "") || undefined,
          shippingCost: Number(shipping) || 0,
          notes: String(f.get("notes") ?? ""),
          items: lines.map((l) => ({
            productId: Number(l.productId),
            quantity: Number(l.quantity),
            unitCost: Number(l.unitCost),
          })),
        },
      })
      onSaved()
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <form onSubmit={save} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>New purchase order</DialogTitle>
            <DialogDescription>Stock is added only when you mark the order as received.</DialogDescription>
          </DialogHeader>

          <QueryState loading={suppliers.loading || products.loading} error={suppliers.error ?? products.error} skeletonClassName="h-48">
            {activeSuppliers.length === 0 ? (
              <p className="rounded-lg bg-muted px-3 py-4 text-center text-sm text-muted-foreground">
                Add a supplier first (Suppliers tab), then raise a purchase order.
              </p>
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="po-supplier">Supplier</Label>
                    <NativeSelect id="po-supplier" name="supplierId" required defaultValue="">
                      <option value="" disabled>
                        Choose a supplier
                      </option>
                      {activeSuppliers.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </NativeSelect>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="po-date">Expected delivery</Label>
                    <Input id="po-date" name="expectedDate" type="date" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Items</Label>
                  <div className="space-y-2">
                    {lines.map((l, i) => (
                      <div key={i} className="grid grid-cols-[1fr_4.5rem_5.5rem_2rem] items-center gap-2">
                        <NativeSelect
                          aria-label={`Item ${i + 1} product`}
                          required
                          value={l.productId}
                          onChange={(e) => pickProduct(i, e.target.value)}
                        >
                          <option value="" disabled>
                            Choose a product
                          </option>
                          {products.data?.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} (stock {p.stock})
                            </option>
                          ))}
                        </NativeSelect>
                        <Input
                          aria-label={`Item ${i + 1} quantity`}
                          type="number"
                          min="1"
                          step="1"
                          required
                          value={l.quantity}
                          onChange={(e) => setLine(i, { quantity: e.target.value })}
                        />
                        <Input
                          aria-label={`Item ${i + 1} unit cost`}
                          type="number"
                          min="0"
                          step="0.01"
                          required
                          placeholder="Unit $"
                          value={l.unitCost}
                          onChange={(e) => setLine(i, { unitCost: e.target.value })}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Remove item ${i + 1}`}
                          disabled={lines.length === 1}
                          onClick={() => setLines((ls) => ls.filter((_, idx) => idx !== i))}
                        >
                          <X />
                        </Button>
                      </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" onClick={() => setLines((ls) => [...ls, emptyLine])}>
                      <Plus /> Add item
                    </Button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="po-ship">Shipping cost (USD)</Label>
                    <Input
                      id="po-ship"
                      type="number"
                      min="0"
                      step="0.01"
                      value={shipping}
                      onChange={(e) => setShipping(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="po-notes">Notes</Label>
                    <Input id="po-notes" name="notes" maxLength={1000} />
                  </div>
                </div>

                <p className="text-right text-sm">
                  Total <span className="font-semibold">{money(subtotal + (Number(shipping) || 0))}</span>
                </p>
              </>
            )}
          </QueryState>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {activeSuppliers.length > 0 && (
            <DialogFooter>
              <Button type="submit" value="draft" variant="outline" disabled={busy}>
                Save as draft
              </Button>
              <Button type="submit" value="ordered" disabled={busy}>
                {busy ? <LoaderCircle className="animate-spin" /> : <Send />} Place order
              </Button>
            </DialogFooter>
          )}
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function PurchaseOrders() {
  const { data, error, loading, reload } = useApi<PurchaseOrder[]>("/api/seller/procurement/orders")
  const [creating, setCreating] = useState(false)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  async function act(id: number, run: () => Promise<unknown>) {
    setActionError(null)
    setBusyId(id)
    try {
      await run()
      reload()
    } catch (e) {
      setActionError((e as Error).message)
    } finally {
      setBusyId(null)
    }
  }
  const setStatus = (id: number, status: "ordered" | "received" | "cancelled") =>
    act(id, () => api(`/api/seller/procurement/orders/${id}/status`, { method: "PATCH", body: { status } }))

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setCreating(true)}>
          <Plus /> New purchase order
        </Button>
      </div>
      {creating && <NewPurchaseOrderDialog onClose={() => setCreating(false)} onSaved={reload} />}
      {actionError && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {actionError}
        </p>
      )}
      <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-64 w-full">
        <Card>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead className="hidden md:table-cell">Items</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      No purchase orders yet.
                    </TableCell>
                  </TableRow>
                )}
                {data?.map((po) => (
                  <TableRow key={po.id}>
                    <TableCell>
                      <p className="font-mono text-xs font-medium">{po.code}</p>
                      <p className="text-xs text-muted-foreground">
                        {po.expectedDate ? `Due ${formatDate(po.expectedDate)}` : "No date set"}
                      </p>
                    </TableCell>
                    <TableCell>{po.supplier}</TableCell>
                    <TableCell className="hidden max-w-64 truncate text-muted-foreground md:table-cell">
                      {po.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={po.status} />
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{money(po.total)}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        {po.status === "draft" && (
                          <Button size="xs" variant="outline" disabled={busyId === po.id} onClick={() => setStatus(po.id, "ordered")}>
                            <Send /> Place
                          </Button>
                        )}
                        {po.status === "ordered" && (
                          <Button size="xs" disabled={busyId === po.id} onClick={() => setStatus(po.id, "received")}>
                            <PackageCheck /> Receive
                          </Button>
                        )}
                        {(po.status === "draft" || po.status === "ordered") && (
                          <Button
                            size="icon-xs"
                            variant="ghost"
                            aria-label={`Cancel ${po.code}`}
                            disabled={busyId === po.id}
                            onClick={() => setStatus(po.id, "cancelled")}
                          >
                            <Ban />
                          </Button>
                        )}
                        {po.status === "draft" && (
                          <Button
                            size="icon-xs"
                            variant="ghost"
                            aria-label={`Delete ${po.code}`}
                            disabled={busyId === po.id}
                            onClick={() =>
                              act(po.id, () => api(`/api/seller/procurement/orders/${po.id}`, { method: "DELETE" }))
                            }
                          >
                            <Trash2 />
                          </Button>
                        )}
                        {po.status === "received" && <Check className="size-4 text-emerald-600" aria-label="Received" />}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </QueryState>
    </div>
  )
}
