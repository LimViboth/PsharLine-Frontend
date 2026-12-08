"use client"

import Link from "next/link"
import { AlertTriangle, DollarSign, Package, ShoppingCart, Users } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { BarChart } from "@/components/shared/bar-chart"
import { PageHeader } from "@/components/shared/page-header"
import { QueryState } from "@/components/shared/query-state"
import { StatCard } from "@/components/shared/stat-card"
import { OrdersTable } from "@/components/seller/orders-table"
import { StorefrontCard } from "@/components/seller/storefront-card"
import { useApi } from "@/lib/api"
import { money } from "@/lib/format"
import type { DailyRevenue, SellerOrder } from "@/lib/types"

type Metric = { value: number; delta: number | null }
type Dashboard = {
  revenue: Metric
  orders: Metric
  customers: Metric
  productsLive: number
  daily: DailyRevenue[]
  lowStock: { id: number; name: string; stock: number }[]
  recentOrders: SellerOrder[]
}

export function DashboardView() {
  const { data, error, loading, reload } = useApi<Dashboard>("/api/seller/dashboard")
  return (
    <>
      <PageHeader title="Dashboard" description="How your shop is doing over the last 7 days." />
      <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-96 w-full">
        {data && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Revenue (7 days)"
                value={money(data.revenue.value)}
                delta={data.revenue.delta ?? undefined}
                icon={DollarSign}
              />
              <StatCard
                label="Orders"
                value={String(data.orders.value)}
                delta={data.orders.delta ?? undefined}
                icon={ShoppingCart}
              />
              <StatCard
                label="Customers"
                value={String(data.customers.value)}
                delta={data.customers.delta ?? undefined}
                icon={Users}
              />
              <StatCard label="Products live" value={String(data.productsLive)} icon={Package} />
            </div>

            <div className="grid gap-4 xl:grid-cols-3">
              <Card className="xl:col-span-2">
                <CardHeader>
                  <CardTitle>Revenue this week</CardTitle>
                  <CardDescription>Paid KHQR and delivered COD orders.</CardDescription>
                </CardHeader>
                <CardContent>
                  <BarChart data={data.daily} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="size-4 text-amber-500" /> Low stock
                  </CardTitle>
                  <CardDescription>Restock soon to avoid missed sales.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {data.lowStock.length === 0 && (
                    <p className="text-sm text-muted-foreground">Everything is well stocked.</p>
                  )}
                  {data.lowStock.map((p) => (
                    <div key={p.id} className="space-y-1.5">
                      <div className="flex justify-between text-sm">
                        <span className="truncate pr-2">{p.name}</span>
                        <span className="shrink-0 font-medium tabular-nums">{p.stock} left</span>
                      </div>
                      <Progress value={Math.min((p.stock / 20) * 100, 100)} />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <StorefrontCard />

            <Card>
              <CardHeader>
                <CardTitle>Recent orders</CardTitle>
                <CardDescription>You also get a Telegram message for each new order.</CardDescription>
                <CardAction>
                  <Link href="/seller/orders" className={buttonVariants({ variant: "outline", size: "sm" })}>
                    View all
                  </Link>
                </CardAction>
              </CardHeader>
              <CardContent>
                <OrdersTable orders={data.recentOrders} compact onChanged={reload} />
              </CardContent>
            </Card>
          </>
        )}
      </QueryState>
    </>
  )
}
