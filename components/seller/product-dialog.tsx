"use client"

import { useEffect, useRef, useState } from "react"
import { ImagePlus, LoaderCircle, Plus, Trash2, X } from "lucide-react"

import { Button } from "@/components/ui/button"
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
import { Textarea } from "@/components/ui/textarea"
import { ProductVisual } from "@/components/shared/product-visual"
import { api, uploadFile } from "@/lib/api"
import { money } from "@/lib/format"
import { ACCEPTED_IMAGES, resizeImage } from "@/lib/image"
import type { Color, SellerProductFull } from "@/lib/types"

const SUGGESTED_CATEGORIES = ["Clothing", "Shoes", "Accessories", "Bags", "Sportswear"]
const DEFAULT_COLOR: Color = { name: "Black", hex: "#111111" }

/** Create (product omitted) or edit a product, including its size and colour variants. */
export function ProductDialog({
  product,
  onClose,
  onSaved,
}: {
  product: SellerProductFull | null
  onClose: () => void
  onSaved: () => void
}) {
  const editing = product !== null
  const [colors, setColors] = useState<Color[]>(product?.colors ?? [DEFAULT_COLOR])
  const [price, setPrice] = useState(product ? String(product.price) : "")
  const [cost, setCost] = useState(product?.cost != null ? String(product.cost) : "")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Photo: `newImage` is a resized file waiting to upload on save; `removeImage` clears the current one.
  const [newImage, setNewImage] = useState<Blob | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [removeImage, setRemoveImage] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  async function pickImage(file: File | undefined) {
    if (!file) return
    setError(null)
    try {
      const blob = await resizeImage(file)
      setNewImage(blob)
      setRemoveImage(false)
      setPreview(URL.createObjectURL(blob))
    } catch (err) {
      setError((err as Error).message)
    }
  }
  const shownImage = preview ?? (removeImage ? null : (product?.imageUrl ?? null))

  const margin = price && cost && Number(price) > 0 ? Math.round(((Number(price) - Number(cost)) / Number(price)) * 100) : null

  const setColor = (i: number, patch: Partial<Color>) =>
    setColors((cs) => cs.map((c, idx) => (idx === i ? { ...c, ...patch } : c)))

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const f = new FormData(e.currentTarget)
    const sizes = String(f.get("sizes") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
    const body: Record<string, unknown> = {
      name: f.get("name"),
      category: f.get("category"),
      description: String(f.get("description") ?? ""),
      price: Number(price),
      cost: cost === "" ? null : Number(cost),
      sizes: sizes.length ? sizes : ["One size"],
      colors: colors.filter((c) => c.name.trim()),
    }
    if (!editing) body.stock = Number(f.get("stock") || 0)
    setBusy(true)
    try {
      const saved = await api<{ id: number }>(editing ? `/api/seller/products/${product.id}` : "/api/seller/products", {
        method: editing ? "PATCH" : "POST",
        body,
      })
      // The product itself is saved by now; a failed photo upload is reported without losing the other edits.
      try {
        if (newImage) await uploadFile(`/api/seller/products/${saved.id}/image`, newImage)
        else if (removeImage && product?.imageUrl) await api(`/api/seller/products/${saved.id}/image`, { method: "DELETE" })
      } catch (err) {
        onSaved()
        setError(`Product saved, but the photo didn't upload: ${(err as Error).message}`)
        setNewImage(null)
        setBusy(false)
        return
      }
      onSaved()
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  async function remove() {
    if (!product || !confirm(`Delete "${product.name}"? This cannot be undone.`)) return
    setError(null)
    setBusy(true)
    try {
      await api(`/api/seller/products/${product.id}`, { method: "DELETE" })
      onSaved()
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <form onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit product" : "Add product"}</DialogTitle>
            <DialogDescription>
              {editing ? "Changes show on your storefront right away." : "It appears on your storefront right away."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label>Photo</Label>
            <div className="flex items-center gap-4">
              <ProductVisual
                tone={product?.tone ?? "from-zinc-200 to-zinc-100"}
                imageUrl={shownImage}
                alt="Product photo preview"
                className="size-24 shrink-0"
              />
              <div className="space-y-2">
                <input
                  ref={fileInput}
                  type="file"
                  accept={ACCEPTED_IMAGES}
                  className="sr-only"
                  aria-label="Product photo"
                  onChange={(e) => {
                    void pickImage(e.target.files?.[0])
                    e.target.value = "" // lets the same file be picked again
                  }}
                />
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
                    <ImagePlus /> {shownImage ? "Change photo" : "Add photo"}
                  </Button>
                  {shownImage && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setNewImage(null)
                        setPreview(null)
                        setRemoveImage(true)
                      }}
                    >
                      <Trash2 /> Remove
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">Any photo works. It is resized automatically; square works best.</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="p-name">Name</Label>
            <Input id="p-name" name="name" required maxLength={120} defaultValue={product?.name} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="p-category">Category</Label>
              <Input
                id="p-category"
                name="category"
                required
                maxLength={60}
                list="category-suggestions"
                defaultValue={product?.category}
              />
              <datalist id="category-suggestions">
                {SUGGESTED_CATEGORIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            {!editing && (
              <div className="space-y-2">
                <Label htmlFor="p-stock">Opening stock</Label>
                <Input id="p-stock" name="stock" type="number" min="0" step="1" required defaultValue={0} />
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="p-price">Selling price (USD)</Label>
              <Input
                id="p-price"
                type="number"
                min="0"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="p-cost">Cost price (optional)</Label>
              <Input
                id="p-cost"
                type="number"
                min="0"
                step="0.01"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
              />
            </div>
          </div>
          {margin !== null && (
            <p className="-mt-2 text-xs text-muted-foreground">
              Margin {margin}% · profit {money(Number(price) - Number(cost))} per unit
            </p>
          )}

          <div className="space-y-2">
            <Label htmlFor="p-sizes">Sizes (comma separated)</Label>
            <Input
              id="p-sizes"
              name="sizes"
              placeholder="S, M, L  ·  or  38, 39, 40  ·  leave empty for one size"
              defaultValue={product && product.sizes.join(", ") !== "One size" ? product.sizes.join(", ") : ""}
            />
          </div>

          <div className="space-y-2">
            <Label>Colours</Label>
            <div className="space-y-2">
              {colors.map((c, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label={`Colour ${i + 1} swatch`}
                    value={c.hex}
                    onChange={(e) => setColor(i, { hex: e.target.value })}
                    className="size-8 shrink-0 cursor-pointer rounded-md border bg-transparent p-0.5"
                  />
                  <Input
                    aria-label={`Colour ${i + 1} name`}
                    value={c.name}
                    maxLength={40}
                    placeholder="Colour name"
                    onChange={(e) => setColor(i, { name: e.target.value })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove colour ${i + 1}`}
                    disabled={colors.length === 1}
                    onClick={() => setColors((cs) => cs.filter((_, idx) => idx !== i))}
                  >
                    <X />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setColors((cs) => [...cs, { name: "", hex: "#888888" }])}
              >
                <Plus /> Add colour
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="p-desc">Description</Label>
            <Textarea id="p-desc" name="description" rows={3} maxLength={2000} defaultValue={product?.description} />
          </div>

          {editing && (
            <p className="text-xs text-muted-foreground">
              To change stock, use the + / − buttons in the table or receive a purchase order.
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter className="sm:justify-between">
            {editing ? (
              <Button type="button" variant="destructive" disabled={busy} onClick={remove}>
                <Trash2 /> Delete
              </Button>
            ) : (
              <span />
            )}
            <Button type="submit" disabled={busy}>
              {busy && <LoaderCircle className="animate-spin" />}
              {editing ? "Save changes" : "Add product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
