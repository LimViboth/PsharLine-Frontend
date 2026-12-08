"use client"

import { useState } from "react"
import { LoaderCircle, Pencil, Plus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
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
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { QueryState } from "@/components/shared/query-state"
import { api, useApi } from "@/lib/api"
import type { EditorState, Supplier } from "@/lib/types"
import { errorMessage } from "@/lib/utils"

function SupplierDialog({
  supplier,
  onClose,
  onSaved,
}: {
  supplier: Supplier | null
  onClose: () => void
  onSaved: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const f = new FormData(e.currentTarget)
    const body = Object.fromEntries(
      ["name", "contactName", "phone", "email", "address", "notes"].map((k) => [k, String(f.get(k) ?? "")])
    )
    try {
      await api(supplier ? `/api/seller/procurement/suppliers/${supplier.id}` : "/api/seller/procurement/suppliers", {
        method: supplier ? "PATCH" : "POST",
        body,
      })
      onSaved()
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
            <DialogTitle>{supplier ? "Edit supplier" : "Add supplier"}</DialogTitle>
            <DialogDescription>Who you buy stock from.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="sp-name">Company name</Label>
            <Input id="sp-name" name="name" required maxLength={120} defaultValue={supplier?.name} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="sp-contact">Contact person</Label>
              <Input id="sp-contact" name="contactName" maxLength={100} defaultValue={supplier?.contactName ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sp-phone">Phone</Label>
              <Input id="sp-phone" name="phone" type="tel" maxLength={40} defaultValue={supplier?.phone ?? ""} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sp-email">Email</Label>
            <Input id="sp-email" name="email" type="email" defaultValue={supplier?.email ?? ""} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sp-address">Address</Label>
            <Input id="sp-address" name="address" maxLength={300} defaultValue={supplier?.address ?? ""} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sp-notes">Notes (terms, lead time…)</Label>
            <Textarea id="sp-notes" name="notes" rows={2} maxLength={1000} defaultValue={supplier?.notes ?? ""} />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="submit" disabled={busy}>
              {busy && <LoaderCircle className="animate-spin" />}
              {supplier ? "Save changes" : "Add supplier"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function SuppliersPanel() {
  const { data, error, loading, reload } = useApi<Supplier[]>("/api/seller/procurement/suppliers")
  const [dialog, setDialog] = useState<EditorState<Supplier>>({ kind: "closed" })
  const [actionError, setActionError] = useState<string | null>(null)
  const editing = dialog.kind === "edit" ? dialog.item : null

  async function setActive(id: number, active: boolean) {
    setActionError(null)
    try {
      await api(`/api/seller/procurement/suppliers/${id}`, { method: "PATCH", body: { active } })
      reload()
    } catch (e) {
      setActionError(errorMessage(e))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setDialog({ kind: "new" })}>
          <Plus /> Add supplier
        </Button>
      </div>
      {dialog.kind !== "closed" && (
        <SupplierDialog key={editing?.id ?? "new"} supplier={editing} onClose={() => setDialog({ kind: "closed" })} onSaved={reload} />
      )}
      {actionError && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {actionError}
        </p>
      )}
      <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-48 w-full">
        <Card>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supplier</TableHead>
                  <TableHead className="hidden sm:table-cell">Contact</TableHead>
                  <TableHead className="text-right">Orders</TableHead>
                  <TableHead className="text-right">Active</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      No suppliers yet. Add one to start raising purchase orders.
                    </TableCell>
                  </TableRow>
                )}
                {data?.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>
                      <p className="font-medium">
                        {s.name} {!s.active && <Badge variant="outline">inactive</Badge>}
                      </p>
                      {s.notes && <p className="line-clamp-1 text-xs text-muted-foreground">{s.notes}</p>}
                    </TableCell>
                    <TableCell className="hidden text-sm text-muted-foreground sm:table-cell">
                      {[s.contactName, s.phone].filter(Boolean).join(" · ") || "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{s.orderCount}</TableCell>
                    <TableCell className="text-right">
                      <Switch checked={s.active} onCheckedChange={(v) => setActive(s.id, v)} aria-label={`Active: ${s.name}`} />
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon-sm" aria-label={`Edit ${s.name}`} onClick={() => setDialog({ kind: "edit", item: s })}>
                        <Pencil />
                      </Button>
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
