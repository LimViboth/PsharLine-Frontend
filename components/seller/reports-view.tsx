"use client"

import { Banknote, DollarSign, QrCode, ShoppingCart } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { BarChart } from "@/components/shared/bar-chart"
import { QueryState } from "@/components/shared/query-state"
import { StatCard } from "@/components/shared/stat-card"
import { useApi } from "@/lib/api"
import { money } from "@/lib/format"
import type { DailyRevenue } from "@/lib/types"

type Reports = {
  daily: DailyRevenue[]
  revenue: number
  orders: number
  avgOrderValue: number
  khqrShare: number
  codShare: number
  bestSellers: { name: string; units: number; revenue: number }[]
}

export function ReportsView() {
  const { data, error, loading, reload } = useApi<Reports>("/api/seller/reports")
  return (
    <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-96 w-full">
      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Revenue (7 days)" value={money(data.revenue)} icon={DollarSign} />
            <StatCard label="Avg. order value" value={money(data.avgOrderValue)} icon={ShoppingCart} />
            <StatCard label="KHQR share" value={`${data.khqrShare}%`} icon={QrCode} />
            <StatCard label="COD share" value={`${data.codShare}%`} icon={Banknote} />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Daily revenue</CardTitle>
              <CardDescription>Last 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              <BarChart data={data.daily} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Best sellers</CardTitle>
              <CardDescription>Ranked by lifetime revenue</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.bestSellers.length === 0 && <p className="text-sm text-muted-foreground">No sales yet.</p>}
              {data.bestSellers.map((p, i) => (
                <div key={p.name} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate">
                      <span className="mr-2 text-muted-foreground tabular-nums">{i + 1}.</span>
                      {p.name}
                      <span className="ml-2 text-xs text-muted-foreground">{p.units} sold</span>
                    </span>
                    <span className="shrink-0 font-medium tabular-nums">{money(p.revenue)}</span>
                  </div>
                  <Progress value={(p.revenue / data.bestSellers[0].revenue) * 100} />
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </QueryState>
  )
}
