"use client"

import Link from "next/link"
import { useState } from "react"
import { Check, Minus, Plus } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { money } from "@/lib/format"
import type { Product } from "@/lib/types"
import { cn } from "@/lib/utils"

export function ProductPicker({ product, slug }: { product: Product; slug: string }) {
  const [size, setSize] = useState(product.sizes[0])
  const [color, setColor] = useState(product.colors[0].name)
  const [qty, setQty] = useState(1)
  const soldOut = product.stock === 0

  const params = new URLSearchParams({ product: String(product.id), size, color, qty: String(qty) })

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Colour: <span className="font-normal text-muted-foreground">{color}</span></Label>
        <div className="flex gap-2">
          {product.colors.map((c) => (
            <button
              key={c.name}
              type="button"
              aria-label={c.name}
              aria-pressed={c.name === color}
              onClick={() => setColor(c.name)}
              className={cn(
                "grid size-9 place-items-center rounded-full border-2 border-transparent ring-1 ring-border transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                c.name === color && "border-background ring-2 ring-primary"
              )}
              style={{ backgroundColor: c.hex }}
            >
              {c.name === color && <Check className="size-4 text-white mix-blend-difference" />}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Size</Label>
        <div className="flex flex-wrap gap-2">
          {product.sizes.map((s) => (
            <Button
              key={s}
              size="lg"
              variant={s === size ? "default" : "outline"}
              aria-pressed={s === size}
              onClick={() => setSize(s)}
              className="min-w-11"
            >
              {s}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Quantity</Label>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon-lg"
            aria-label="Decrease quantity"
            disabled={qty <= 1}
            onClick={() => setQty((q) => q - 1)}
          >
            <Minus />
          </Button>
          <span className="w-6 text-center text-sm font-medium tabular-nums">{qty}</span>
          <Button
            variant="outline"
            size="icon-lg"
            aria-label="Increase quantity"
            disabled={qty >= product.stock}
            onClick={() => setQty((q) => q + 1)}
          >
            <Plus />
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between border-t pt-4">
        <div>
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-xl font-semibold">{money(product.price * qty)}</p>
        </div>
        {soldOut ? (
          <Button size="lg" disabled>
            Sold out
          </Button>
        ) : (
          <Link
            href={`/shop/${slug}/checkout?${params}`}
            className={cn(buttonVariants({ size: "lg" }), "h-10 px-5")}
          >
            Proceed to checkout
          </Link>
        )}
      </div>
    </div>
  )
}
