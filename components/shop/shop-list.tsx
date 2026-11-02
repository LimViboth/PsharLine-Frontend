"use client"

import Link from "next/link"
import { ArrowRight, Store } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { QueryState } from "@/components/shared/query-state"
import { useApi } from "@/lib/api"

type ShopSummary = { name: string; slug: string; productCount: number }

export function ShopList() {
  const { data, error, loading, reload } = useApi<ShopSummary[]>("/api/shops")
  return (
    <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-40">
      {data?.length === 0 && <p className="text-sm text-muted-foreground">No shops are open yet.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {data?.map((s) => (
          <Link key={s.slug} href={`/shop/${s.slug}`} className="group">
            <Card className="transition-shadow group-hover:shadow-md">
              <CardContent className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Store className="size-5" />
                </span>
                <span className="flex-1">
                  <span className="block font-medium">{s.name}</span>
                  <span className="block text-xs text-muted-foreground">{s.productCount} products</span>
                </span>
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </QueryState>
  )
}
