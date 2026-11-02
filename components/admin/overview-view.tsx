"use client"

import { DollarSign, ShoppingCart, Store, Wallet } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart } from "@/components/shared/bar-chart"
import { QueryState } from "@/components/shared/query-state"
import { StatCard } from "@/components/shared/stat-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { useApi } from "@/lib/api"
import { formatWhen, money } from "@/lib/format"
import type { DailyRevenue } from "@/lib/types"

type Overview = {
  gmv: number
  weekDelta: number | null
  orders: number
  activeSellers: number
  mrr: number
  daily: DailyRevenue[]
  attention: { id: number; name: string; owner: string; flag: "pending" | "overdue" }[]
  payments: { id: string; ref: string; method: string; amount: number; state: string; createdAt: string }[]
}

export function OverviewView() {
  const { data, error, loading, reload } = useApi<Overview>("/api/admin/overview")
  return (
    <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-96 w-full">
      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Gross sales" value={money(data.gmv)} delta={data.weekDelta ?? undefined} icon={DollarSign} />
            <StatCard label="Active sellers" value={String(data.activeSellers)} icon={Store} />
            <StatCard label="Orders (all time)" value={String(data.orders)} icon={ShoppingCart} />
            <StatCard label="Subscriptions (this month)" value={money(data.mrr)} icon={Wallet} />
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader>
                <CardTitle>Platform sales</CardTitle>
                <CardDescription>All sellers, last 7 days</CardDescription>
              </CardHeader>
              <CardContent>
                <BarChart data={data.daily} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Needs attention</CardTitle>
                <CardDescription>Sellers awaiting action</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.attention.length === 0 && <p className="text-sm text-muted-foreground">Nothing needs attention.</p>}
                {data.attention.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{s.name}</span>
                      <span className="block text-xs text-muted-foreground">{s.owner}</span>
                    </span>
                    <StatusBadge status={s.flag} />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Latest payments</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              {data.payments.length === 0 && <p className="text-sm text-muted-foreground">No payments yet.</p>}
              {data.payments.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span>
                    <span className="font-mono text-xs">{p.id}</span>
                    <span className="ml-2 text-muted-foreground">
                      {p.ref} · {p.method.toUpperCase()} · {formatWhen(p.createdAt)}
                    </span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="tabular-nums">{money(p.amount)}</span>
                    <StatusBadge status={p.state} />
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </QueryState>
  )
}
