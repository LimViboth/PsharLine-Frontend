"use client"

import {
  AlertTriangle,
  Bot,
  CircleCheck,
  DollarSign,
  PackageX,
  Receipt,
  RefreshCw,
  ShoppingCart,
  Store,
  Truck,
  Users,
  Wallet,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { HBarList } from "@/components/shared/hbar-list"
import { PageHeader } from "@/components/shared/page-header"
import { QueryState } from "@/components/shared/query-state"
import { StatCard } from "@/components/shared/stat-card"
import { TrendChart } from "@/components/shared/trend-chart"
import { useApi } from "@/lib/api"
import { money } from "@/lib/format"
import { cn } from "@/lib/utils"

type Count = { status: string; value: number }
type Insights = {
  kpis: {
    gmv: number
    gmv30: number
    gmv30Delta: number | null
    orders: number
    aov: number
    customers: number
    cancelRate: number | null
    deliveredRate: number | null
  }
  sellers: { total: number; active: number; pending: number; suspended: number; sellingLast30: number; withBot: number }
  catalog: { productsLive: number; outOfStock: number; lowStock: number }
  payments: { failed: number; pending: number }
  billing: { paid: number; due: number; overdue: number; invoiced: number; collectionRate: number | null }
  trend: { date: string; value: number; orders: number }[]
  statuses: Count[]
  methods: { method: "cod" | "khqr"; orders: number; revenue: number }[]
  topSellers: { id: number; name: string; value: number; orders: number }[]
  topCategories: { name: string; value: number }[]
  growth: { period: string; value: number }[]
  shipments: Count[]
}

const ORDER_FLOW = ["pending", "confirmed", "shipping", "delivered", "cancelled"]
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace("_", " ")
const pctText = (v: number | null) => (v === null ? "—" : `${v}%`)
const monthShort = (p: string) =>
  new Date(`${p}-01T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", month: "short" })
const compactMoney = (n: number) =>
  n >= 1000 ? `$${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : `$${Math.round(n)}`

export function InsightsView() {
  const { data, error, loading, reload } = useApi<Insights>("/api/admin/insights", { refreshMs: 60_000 })
  return (
    <>
      <PageHeader
        title="Platform insights"
        description="How the whole Phsaline marketplace is performing — sales, sellers, payments and operations."
        actions={
          <Button variant="outline" size="sm" onClick={reload}>
            <RefreshCw /> Refresh
          </Button>
        }
      />
      <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-96 w-full">
        {data && <Body d={data} />}
      </QueryState>
    </>
  )
}

function Body({ d }: { d: Insights }) {
  const statusCount = (s: string) => d.statuses.find((x) => x.status === s)?.value ?? 0
  const methodTotal = d.methods.reduce((a, m) => a + m.orders, 0)
  const ship = (s: string) => d.shipments.find((x) => x.status === s)?.value ?? 0
  const inTransit = ship("assigned") + ship("picked_up") + ship("in_transit")
  const orders30 = d.trend.reduce((a, t) => a + t.orders, 0)

  return (
    <>
      {/* Headline numbers */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Gross sales (all time)" value={money(d.kpis.gmv)} icon={DollarSign} />
        <StatCard
          label="Sales (30 days)"
          value={money(d.kpis.gmv30)}
          delta={d.kpis.gmv30Delta ?? undefined}
          deltaLabel="vs previous 30 days"
          icon={Wallet}
        />
        <StatCard label="Orders (all time)" value={String(d.kpis.orders)} icon={ShoppingCart} />
        <StatCard label="Average order value" value={money(d.kpis.aov)} icon={Receipt} />
        <StatCard label="Unique customers" value={String(d.kpis.customers)} icon={Users} />
        <StatCard label="Active sellers" value={`${d.sellers.active} / ${d.sellers.total}`} icon={Store} />
        <StatCard label="Delivered (of non-cancelled)" value={pctText(d.kpis.deliveredRate)} icon={Truck} />
        <StatCard label="Cancellation rate" value={pctText(d.kpis.cancelRate)} icon={PackageX} />
      </div>

      {/* Trends: two measures, two charts (never a dual axis) */}
      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Sales per day</CardTitle>
            <CardDescription>Paid orders across all sellers, last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <TrendChart data={d.trend} label="Sales per day" format={compactMoney} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Orders per day</CardTitle>
            <CardDescription>{orders30} orders placed in the last 30 days (excluding cancelled)</CardDescription>
          </CardHeader>
          <CardContent>
            <TrendChart
              data={d.trend.map((t) => ({ date: t.date, value: t.orders }))}
              label="Orders per day"
              format={(n) => String(Math.round(n))}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Order pipeline</CardTitle>
            <CardDescription>Where every order currently stands</CardDescription>
          </CardHeader>
          <CardContent>
            <HBarList
              items={ORDER_FLOW.map((s) => ({ label: cap(s), value: statusCount(s), muted: s === "cancelled" }))}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment mix</CardTitle>
            <CardDescription>Share of orders by payment method</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {methodTotal === 0 ? (
              <p className="text-sm text-muted-foreground">No orders yet.</p>
            ) : (
              <>
                <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" role="img" aria-label="Orders by payment method">
                  {d.methods.map((m, i) => (
                    <div
                      key={m.method}
                      className={cn("h-full", i === 0 ? "bg-primary" : "bg-primary/35")}
                      style={{ width: `${(m.orders / methodTotal) * 100}%` }}
                    />
                  ))}
                </div>
                <ul className="space-y-2 text-sm">
                  {d.methods.map((m, i) => (
                    <li key={m.method} className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2">
                        <span className={cn("size-2.5 rounded-sm", i === 0 ? "bg-primary" : "bg-primary/35")} />
                        {m.method === "khqr" ? "KHQR" : "Cash on delivery"}
                      </span>
                      <span className="tabular-nums">
                        {m.orders} · {Math.round((m.orders / methodTotal) * 100)}%
                        <span className="ml-2 text-xs text-muted-foreground">{money(m.revenue)} paid</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>New sellers</CardTitle>
            <CardDescription>Sign-ups per month, last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <Columns data={d.growth.map((g) => ({ label: monthShort(g.period), value: g.value }))} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top sellers</CardTitle>
            <CardDescription>By paid revenue, all time</CardDescription>
          </CardHeader>
          <CardContent>
            <HBarList
              items={d.topSellers.map((s) => ({
                label: s.name,
                value: s.value,
                display: money(s.value),
                sub: `${s.orders} orders`,
              }))}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Top categories</CardTitle>
            <CardDescription>By item sales, all time</CardDescription>
          </CardHeader>
          <CardContent>
            <HBarList items={d.topCategories.map((c) => ({ label: c.name, value: c.value, display: money(c.value) }))} />
          </CardContent>
        </Card>
      </div>

      {/* Platform health */}
      <Card>
        <CardHeader>
          <CardTitle>Platform health</CardTitle>
          <CardDescription>Adoption, billing and operational signals worth watching</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-x-10 gap-y-5 md:grid-cols-2">
          <Health
            label="Sellers selling (last 30 days)"
            value={`${d.sellers.sellingLast30} of ${d.sellers.active} active`}
            ratio={d.sellers.active ? d.sellers.sellingLast30 / d.sellers.active : null}
          />
          <Health
            label="Sellers with a Telegram bot connected"
            icon={Bot}
            value={`${d.sellers.withBot} of ${d.sellers.total}`}
            ratio={d.sellers.total ? d.sellers.withBot / d.sellers.total : null}
          />
          <Health
            label="Subscriptions collected this month"
            value={`${money(d.billing.paid)} of ${money(d.billing.invoiced)} · ${pctText(d.billing.collectionRate)}`}
            ratio={d.billing.invoiced ? d.billing.paid / d.billing.invoiced : null}
            warn={d.billing.overdue > 0 ? `${money(d.billing.overdue)} overdue` : undefined}
          />
          <Health
            label="Deliveries in progress"
            icon={Truck}
            value={`${inTransit} in progress · ${ship("delivered")} delivered`}
            warn={ship("failed") > 0 ? `${ship("failed")} failed` : undefined}
          />
          <Health
            label="Live products"
            value={`${d.catalog.productsLive} live · ${d.catalog.lowStock} low stock`}
            warn={d.catalog.outOfStock > 0 ? `${d.catalog.outOfStock} out of stock` : undefined}
          />
          <Health
            label="Order payments"
            value={`${d.payments.pending} pending`}
            warn={d.payments.failed > 0 ? `${d.payments.failed} failed` : undefined}
          />
          <Health
            label="Seller accounts"
            icon={Store}
            value={`${d.sellers.active} active · ${d.sellers.pending} pending · ${d.sellers.suspended} suspended`}
            warn={d.sellers.pending > 0 ? `${d.sellers.pending} awaiting approval` : undefined}
          />
        </CardContent>
      </Card>
    </>
  )
}

/** One health row: label, value, optional progress, and a flagged state shown as icon + text (never color alone). */
function Health({
  label,
  value,
  ratio,
  warn,
  icon: Icon,
}: {
  label: string
  value: string
  ratio?: number | null
  warn?: string
  icon?: React.ComponentType<{ className?: string }>
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-start justify-between gap-3">
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          {Icon && <Icon className="size-3.5" />}
          {label}
        </p>
        {warn ? (
          <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400">
            <AlertTriangle className="size-3.5" /> {warn}
          </span>
        ) : (
          <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground">
            <CircleCheck className="size-3.5" /> OK
          </span>
        )}
      </div>
      <p className="text-sm font-medium tabular-nums">{value}</p>
      {ratio != null && <Progress value={Math.min(ratio * 100, 100)} />}
    </div>
  )
}

/** Small column chart for a handful of labeled values. */
function Columns({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value), 1)
  return (
    <div className="flex h-40 items-end gap-3" role="img" aria-label="New sellers per month">
      {data.map((d, i) => (
        <div key={`${d.label}-${i}`} className="flex h-full flex-1 flex-col justify-end gap-1.5" title={`${d.label}: ${d.value}`}>
          <span className="text-center text-xs text-muted-foreground tabular-nums">{d.value}</span>
          <div
            className="rounded-t-[4px] bg-primary/80 transition-colors hover:bg-primary"
            style={{ height: `${Math.max((d.value / max) * 100, d.value > 0 ? 4 : 1)}%` }}
          />
          <span className="text-center text-xs font-medium">{d.label}</span>
        </div>
      ))}
    </div>
  )
}
