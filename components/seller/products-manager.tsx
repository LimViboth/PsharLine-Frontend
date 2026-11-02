"use client"

import { useState } from "react"
import { Minus, Pencil, Plus, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ProductVisual } from "@/components/shared/product-visual"
import { QueryState } from "@/components/shared/query-state"
import { StatusBadge } from "@/components/shared/status-badge"
import { ProductDialog } from "@/components/seller/product-dialog"
import { api, useApi } from "@/lib/api"
import { money } from "@/lib/format"
import type { SellerProductFull } from "@/lib/types"

export function ProductsManager() {
  const { data, error, loading, reload } = useApi<SellerProductFull[]>("/api/seller/products")
  const [query, setQuery] = useState("")
  // undefined = closed, null = adding a new product, otherwise editing that product
  const [dialog, setDialog] = useState<SellerProductFull | null | undefined>(undefined)
  const [actionError, setActionError] = useState<string | null>(null)

  const visible = (data ?? []).filter((r) => r.name.toLowerCase().includes(query.trim().toLowerCase()))

  async function patch(id: number, body: Record<string, unknown>) {
    setActionError(null)
    try {
      await api(`/api/seller/products/${id}`, { method: "PATCH", body })
      reload()
    } catch (e) {
      setActionError((e as Error).message)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products"
            aria-label="Search products"
            className="pl-8"
          />
        </div>
        <Button onClick={() => setDialog(null)}>
          <Plus /> Add product
        </Button>
      </div>

      {dialog !== undefined && (
        <ProductDialog
          key={dialog?.id ?? "new"}
          product={dialog}
          onClose={() => setDialog(undefined)}
          onSaved={reload}
        />
      )}

      {actionError && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {actionError}
        </p>
      )}

      <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-80 w-full">
        <Card>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="hidden sm:table-cell">Category</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="hidden text-right md:table-cell">Cost</TableHead>
                  <TableHead className="text-center">Stock</TableHead>
                  <TableHead className="text-right">Listed</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                      {data?.length ? "No products match your search." : "No products yet. Add your first one."}
                    </TableCell>
                  </TableRow>
                )}
                {visible.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <ProductVisual tone={r.tone} imageUrl={r.imageUrl} className="size-10 shrink-0 rounded-md" />
                        <div className="min-w-0">
                          <p className="truncate font-medium">{r.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {r.sold} sold · {r.colors.length} colour{r.colors.length === 1 ? "" : "s"} ·{" "}
                            {r.sizes.length} size{r.sizes.length === 1 ? "" : "s"}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground sm:table-cell">{r.category}</TableCell>
                    <TableCell className="text-right tabular-nums">{money(r.price)}</TableCell>
                    <TableCell className="hidden text-right tabular-nums text-muted-foreground md:table-cell">
                      {r.cost != null ? money(r.cost) : "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-1.5">
                        {/* Empty spacer mirrors the badge slot on the right, so the stepper itself
                            is always centered under the "Stock" header, with or without a badge. */}
                        <span className="w-12" aria-hidden="true" />
                        <Button
                          variant="outline"
                          size="icon-xs"
                          aria-label={`Decrease stock of ${r.name}`}
                          disabled={r.stock === 0}
                          onClick={() => patch(r.id, { stockDelta: -1 })}
                        >
                          <Minus />
                        </Button>
                        <span className="w-8 text-center tabular-nums">{r.stock}</span>
                        <Button
                          variant="outline"
                          size="icon-xs"
                          aria-label={`Increase stock of ${r.name}`}
                          onClick={() => patch(r.id, { stockDelta: 1 })}
                        >
                          <Plus />
                        </Button>
                        <span className="flex w-12 justify-start">
                          {r.stock === 0 ? (
                            <StatusBadge status="cancelled">out</StatusBadge>
                          ) : r.stock <= 8 ? (
                            <StatusBadge status="due">low</StatusBadge>
                          ) : null}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Switch
                        checked={r.active}
                        onCheckedChange={(v) => patch(r.id, { active: v })}
                        aria-label={`List ${r.name}`}
                      />
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon-sm" aria-label={`Edit ${r.name}`} onClick={() => setDialog(r)}>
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
