"use client"

import { useParams } from "next/navigation"
import { createContext, useContext } from "react"

import { QueryState } from "@/components/shared/query-state"
import { useApi } from "@/lib/api"
import type { Product, Shop } from "@/lib/types"

type ShopData = { shop: Shop & { telegramUrl: string | null }; products: Product[] }
const ShopContext = createContext<ShopData | null>(null)

/** Loads the shop + its catalogue once; every storefront page below reads it via useShop(). */
export function ShopProvider({ children }: { children: React.ReactNode }) {
  const { slug } = useParams<{ slug: string }>()
  const { data, error, loading, reload } = useApi<ShopData>(`/api/shops/${slug}`)
  return (
    <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="m-6 h-96">
      {data && <ShopContext.Provider value={data}>{children}</ShopContext.Provider>}
    </QueryState>
  )
}

export function useShop() {
  const ctx = useContext(ShopContext)
  if (!ctx) throw new Error("useShop must be used inside <ShopProvider>")
  return ctx
}
