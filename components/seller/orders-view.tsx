"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { QueryState } from "@/components/shared/query-state"
import { OrdersTable } from "@/components/seller/orders-table"
import { useApi } from "@/lib/api"
import type { SellerOrder } from "@/lib/types"

const tabs = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipping", label: "Shipping" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
] as const

export function OrdersView() {
  const { data, error, loading, reload } = useApi<SellerOrder[]>("/api/seller/orders")
  return (
    <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-96 w-full">
      {data && (
        <Tabs defaultValue="all">
          <TabsList>
            {tabs.map((t) => {
              const n = t.value === "all" ? 0 : data.filter((o) => o.status === t.value).length
              return (
                <TabsTrigger key={t.value} value={t.value}>
                  {t.label}
                  {n > 0 && <span className="ml-1 text-xs text-muted-foreground">{n}</span>}
                </TabsTrigger>
              )
            })}
          </TabsList>
          {tabs.map((t) => (
            <TabsContent key={t.value} value={t.value}>
              <Card>
                <CardContent>
                  <OrdersTable
                    orders={t.value === "all" ? data : data.filter((o) => o.status === t.value)}
                    onChanged={reload}
                  />
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      )}
    </QueryState>
  )
}
