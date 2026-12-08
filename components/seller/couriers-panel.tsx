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
import { NativeSelect } from "@/components/shared/native-select"
import { QueryState } from "@/components/shared/query-state"
import { api, useApi } from "@/lib/api"
import type { Courier, EditorState } from "@/lib/types"
import { errorMessage } from "@/lib/utils"

function CourierDialog({
  courier,
  onClose,
  onSaved,
}: {
  courier: Courier | null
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
    try {
      await api(courier ? `/api/seller/logistics/couriers/${courier.id}` : "/api/seller/logistics/couriers", {
        method: courier ? "PATCH" : "POST",
        body: { name: f.get("name"), phone: String(f.get("phone") ?? ""), kind: f.get("kind") },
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
            <DialogTitle>{courier ? "Edit courier" : "Add courier"}</DialogTitle>
            <DialogDescription>A rider on your team, or a delivery company you hand parcels to.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="c-name">Name</Label>
            <Input id="c-name" name="name" required maxLength={100} defaultValue={courier?.name} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="c-phone">Phone</Label>
              <Input id="c-phone" name="phone" type="tel" maxLength={40} defaultValue={courier?.phone ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-kind">Type</Label>
              <NativeSelect id="c-kind" name="kind" defaultValue={courier?.kind ?? "own"}>
                <option value="own">Own rider</option>
                <option value="partner">Delivery company</option>
              </NativeSelect>
            </div>
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="submit" disabled={busy}>
              {busy && <LoaderCircle className="animate-spin" />}
              {courier ? "Save changes" : "Add courier"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function CouriersPanel() {
  const { data, error, loading, reload } = useApi<Courier[]>("/api/seller/logistics/couriers")
  const [dialog, setDialog] = useState<EditorState<Courier>>({ kind: "closed" })
  const [actionError, setActionError] = useState<string | null>(null)
  const editing = dialog.kind === "edit" ? dialog.item : null

  async function setActive(id: number, active: boolean) {
    setActionError(null)
    try {
      await api(`/api/seller/logistics/couriers/${id}`, { method: "PATCH", body: { active } })
      reload()
    } catch (e) {
      setActionError(errorMessage(e))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setDialog({ kind: "new" })}>
          <Plus /> Add courier
        </Button>
      </div>
      {dialog.kind !== "closed" && (
        <CourierDialog key={editing?.id ?? "new"} courier={editing} onClose={() => setDialog({ kind: "closed" })} onSaved={reload} />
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
                  <TableHead>Courier</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Open deliveries</TableHead>
                  <TableHead className="text-right">Active</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      No couriers yet. Add one so you can arrange deliveries.
                    </TableCell>
                  </TableRow>
                )}
                {data?.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <p className="font-medium">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.phone ?? "No phone"}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{c.kind === "own" ? "Own rider" : "Delivery company"}</Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{c.openShipments}</TableCell>
                    <TableCell className="text-right">
                      <Switch checked={c.active} onCheckedChange={(v) => setActive(c.id, v)} aria-label={`Active: ${c.name}`} />
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon-sm" aria-label={`Edit ${c.name}`} onClick={() => setDialog({ kind: "edit", item: c })}>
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
