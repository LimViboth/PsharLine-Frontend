"use client"

import Link from "next/link"
import { Send, ShoppingBag, Store } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useShop } from "@/components/shop/shop-provider"

export function ShopHeader() {
  const { shop } = useShop()
  return (
    <header className="sticky top-0 z-10 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href={`/shop/${shop.slug}`} className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Store className="size-4" />
          </span>
          <span className="text-sm font-semibold">{shop.name}</span>
        </Link>
        <Badge variant="outline" className="hidden sm:inline-flex">
          Powered by Phsaline
        </Badge>
        <div className="ml-auto flex items-center gap-1">
          {shop.telegramUrl && (
            <Button variant="ghost" size="sm" render={<a href={shop.telegramUrl} target="_blank" rel="noopener noreferrer" />} nativeButton={false}>
              <Send /> Chat on Telegram
            </Button>
          )}
          <Button variant="ghost" size="icon" aria-label="Cart">
            <ShoppingBag />
          </Button>
        </div>
      </div>
    </header>
  )
}
