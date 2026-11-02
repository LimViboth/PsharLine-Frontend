"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Search } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ProductVisual } from "@/components/shared/product-visual"
import { useShop } from "@/components/shop/shop-provider"
import { money } from "@/lib/format"

export function Catalog() {
  const { shop, products } = useShop()
  const categories = useMemo(() => ["All", ...Array.from(new Set(products.map((p) => p.category)))], [products])
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All")

  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          (category === "All" || p.category === category) &&
          p.name.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [products, query, category]
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <Button
              key={c}
              size="sm"
              variant={c === category ? "default" : "outline"}
              onClick={() => setCategory(c)}
            >
              {c}
            </Button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products"
            className="pl-8"
            aria-label="Search products"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">No products match your search.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {filtered.map((p) => (
            <Link key={p.id} href={`/shop/${shop.slug}/products/${p.id}`} className="group">
              <Card className="h-full gap-3 p-3 transition-shadow group-hover:shadow-md">
                <div className="relative">
                  <ProductVisual tone={p.tone} imageUrl={p.imageUrl} alt={p.name} className="aspect-[4/3]" />
                  {p.stock === 0 ? (
                    <Badge variant="secondary" className="absolute top-2 left-2">
                      Sold out
                    </Badge>
                  ) : p.stock <= 8 ? (
                    <Badge className="absolute top-2 left-2">Only {p.stock} left</Badge>
                  ) : null}
                </div>
                <CardContent className="space-y-1 px-1">
                  <p className="line-clamp-1 text-sm font-medium">{p.name}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">{money(p.price)}</span>
                    {p.sold > 0 && <span className="text-xs text-muted-foreground">{p.sold} sold</span>}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
