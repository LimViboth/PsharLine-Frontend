"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { ChevronLeft, Truck } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { ProductVisual } from "@/components/shared/product-visual"
import { ProductPicker } from "@/components/shop/product-picker"
import { useShop } from "@/components/shop/shop-provider"
import { money } from "@/lib/format"

export function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const { shop, products } = useShop()
  const product = products.find((p) => String(p.id) === id)

  const back = (
    <Link
      href={`/shop/${shop.slug}`}
      className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
    >
      <ChevronLeft className="size-4" /> All products
    </Link>
  )

  if (!product) {
    return (
      <div className="space-y-4">
        {back}
        <p className="py-16 text-center text-sm text-muted-foreground">This product isn&apos;t available.</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {back}
      <div className="grid gap-8 md:grid-cols-2">
        <ProductVisual tone={product.tone} imageUrl={product.imageUrl} alt={product.name} className="md:sticky md:top-20 md:self-start" />

        <div className="space-y-6">
          <div className="space-y-2">
            <Badge variant="secondary">{product.category}</Badge>
            <h1 className="text-2xl font-semibold tracking-tight">{product.name}</h1>
            <div className="flex items-center gap-3 text-sm">
              <span className="text-xl font-semibold">{money(product.price)}</span>
              {product.sold > 0 && <span className="text-muted-foreground">{product.sold} sold</span>}
            </div>
            <p className="text-sm leading-6 text-muted-foreground">{product.description}</p>
          </div>

          <ProductPicker key={product.id} product={product} slug={shop.slug} />

          <p className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
            <Truck className="size-4" /> Delivery across Cambodia · pay by COD or KHQR
          </p>
        </div>
      </div>
    </div>
  )
}
