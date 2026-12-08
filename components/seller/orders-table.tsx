"use client"

import Link from "next/link"
import { useState } from "react"
import { Banknote, Check, Eye, MapPin, MoreHorizontal, Phone, QrCode, Truck, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { StatusBadge } from "@/components/shared/status-badge"
import { api } from "@/lib/api"
import { formatWhen, money } from "@/lib/format"
import type { OrderStatus, SellerOrder } from "@/lib/types"
import { errorMessage } from "@/lib/utils"

const summary = (o: SellerOrder) =>
  o.items.map((i) => `${i.name} × ${i.quantity} (${i.size}, ${i.color})`).join(", ")

export function OrdersTable({
  orders,
  compact = false,
  onChanged,
}: {
  orders: SellerOrder[]
  compact?: boolean
  onChanged?: () => void
}) {
  const [selected, setSelected] = useState<SellerOrder | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function setStatus(id: number, status: Extract<OrderStatus, "confirmed" | "cancelled">) {
    setError(null)
    try {
      await api(`/api/seller/orders/${id}/status`, { method: "PATCH", body: { status } })
      onChanged?.()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <>
      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Customer</TableHead>
            {!compact && <TableHead className="hidden lg:table-cell">Items</TableHead>}
            <TableHead>Payment</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                No orders here.
              </TableCell>
            </TableRow>
          )}
          {orders.map((o) => (
            <TableRow key={o.id}>
              <TableCell>
                <p className="font-mono text-xs font-medium">{o.code}</p>
                <p className="text-xs text-muted-foreground">{formatWhen(o.createdAt)}</p>
              </TableCell>
              <TableCell>
                <p className="font-medium">{o.customer}</p>
                <p className="text-xs text-muted-foreground">{o.telegram ?? o.phone}</p>
              </TableCell>
              {!compact && (
                <TableCell className="hidden max-w-64 truncate text-muted-foreground lg:table-cell">
                  {summary(o)}
                </TableCell>
              )}
              <TableCell>
                <span className="flex items-center gap-1.5 text-sm uppercase">
                  {o.payment === "khqr" ? <QrCode className="size-3.5" /> : <Banknote className="size-3.5" />}
                  {o.payment}
                  {o.paymentStatus === "paid" && <Check className="size-3.5 text-emerald-600" aria-label="Paid" />}
                </span>
              </TableCell>
              <TableCell>
                <StatusBadge status={o.status} />
              </TableCell>
              <TableCell className="text-right font-medium tabular-nums">{money(o.total)}</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${o.code}`} />}
                  >
                    <MoreHorizontal />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuItem onClick={() => setSelected(o)}>
                      <Eye /> View details
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem disabled={o.status !== "pending"} onClick={() => setStatus(o.id, "confirmed")}>
                      <Check /> Confirm order
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={o.status !== "confirmed" || o.shipment !== null}
                      render={<Link href="/seller/logistics" />}
                    >
                      <Truck /> Arrange delivery
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={o.status === "delivered" || o.status === "cancelled"}
                      onClick={() => setStatus(o.id, "cancelled")}
                    >
                      <X /> Cancel order
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="font-mono">{selected.code}</DialogTitle>
                <DialogDescription>Placed {formatWhen(selected.createdAt)}</DialogDescription>
              </DialogHeader>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Customer</dt>
                  <dd>
                    {selected.customer}
                    {selected.telegram ? ` · ${selected.telegram}` : ""}
                  </dd>
                  <dd className="flex items-center gap-1.5 text-muted-foreground">
                    <Phone className="size-3.5" /> {selected.phone}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Items</dt>
                  {selected.items.map((i, idx) => (
                    <dd key={idx}>
                      {i.name} × {i.quantity}{" "}
                      <span className="text-muted-foreground">
                        ({i.size}, {i.color})
                      </span>
                    </dd>
                  ))}
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Delivery address</dt>
                  <dd className="flex items-start gap-1.5">
                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                    {selected.address}
                  </dd>
                </div>
                {selected.shipment && (
                  <div>
                    <dt className="text-xs text-muted-foreground">Delivery</dt>
                    <dd className="flex items-center gap-2">
                      <StatusBadge status={selected.shipment.status} />
                      <span className="font-mono text-xs">{selected.shipment.trackingCode}</span>
                    </dd>
                  </div>
                )}
                <div className="flex items-center justify-between border-t pt-3">
                  <span className="uppercase">
                    {selected.payment} · {selected.paymentStatus === "paid" ? "Paid" : "Unpaid"}
                  </span>
                  <span className="font-semibold">{money(selected.total)}</span>
                </div>
              </dl>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
