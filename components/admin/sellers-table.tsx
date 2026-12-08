"use client"

import Link from "next/link"
import { useState } from "react"
import { Ban, CircleCheck, LoaderCircle, MoreHorizontal, Plus, Search, Send, Unplug } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { LogoUploader } from "@/components/shared/logo-uploader"
import { QueryState } from "@/components/shared/query-state"
import { StatusBadge } from "@/components/shared/status-badge"
import { api, useApi } from "@/lib/api"
import { money } from "@/lib/format"
import { errorMessage } from "@/lib/utils"

type Seller = {
  id: number
  name: string
  slug: string
  owner: string
  email: string
  plan: string
  status: "pending" | "active" | "suspended"
  botUsername: string | null
  logoUrl: string | null
  orders: number
  revenue: number
  billing: string
}

export function SellersTable() {
  const { data, error, loading, reload } = useApi<Seller[]>("/api/admin/sellers")
  const [query, setQuery] = useState("")
  const [actionError, setActionError] = useState<string | null>(null)
  const [botForId, setBotForId] = useState<number | null>(null)
  const botFor = data?.find((x) => x.id === botForId)

  const visible = (data ?? []).filter((r) =>
    `${r.name} ${r.owner}`.toLowerCase().includes(query.trim().toLowerCase())
  )

  async function setStatus(id: number, status: Seller["status"]) {
    setActionError(null)
    try {
      await api(`/api/admin/sellers/${id}/status`, { method: "PATCH", body: { status } })
      reload()
    } catch (e) {
      setActionError(errorMessage(e))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sellers"
            aria-label="Search sellers"
            className="pl-8"
          />
        </div>
        <Button nativeButton={false} render={<Link href="/admin/sellers/new" />}>
          <Plus /> Add seller
        </Button>
      </div>

      {actionError && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {actionError}
        </p>
      )}

      <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-80 w-full">
        <Card>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Seller</TableHead>
                  <TableHead className="hidden sm:table-cell">Plan</TableHead>
                  <TableHead className="hidden text-right md:table-cell">Orders</TableHead>
                  <TableHead className="hidden text-right md:table-cell">Revenue</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Billing</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                      No sellers found.
                    </TableCell>
                  </TableRow>
                )}
                {visible.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          {s.logoUrl && <AvatarImage src={s.logoUrl} alt="" />}
                          <AvatarFallback className="text-xs">{s.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{s.name}</p>
                          <p className="text-xs text-muted-foreground">{s.owner}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden capitalize sm:table-cell">{s.plan}</TableCell>
                    <TableCell className="hidden text-right tabular-nums md:table-cell">{s.orders}</TableCell>
                    <TableCell className="hidden text-right tabular-nums md:table-cell">{money(s.revenue)}</TableCell>
                    <TableCell>
                      <StatusBadge status={s.status} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={s.billing} />
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${s.name}`} />}
                        >
                          <MoreHorizontal />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem onClick={() => setBotForId(s.id)}>
                            <Send /> Telegram bot
                          </DropdownMenuItem>
                          <DropdownMenuItem disabled={s.status === "active"} onClick={() => setStatus(s.id, "active")}>
                            <CircleCheck /> Activate
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            disabled={s.status === "suspended"}
                            onClick={() => setStatus(s.id, "suspended")}
                          >
                            <Ban /> Suspend
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </QueryState>

      {botFor && (
        <BotDialog
          seller={botFor}
          onClose={() => setBotForId(null)}
          onChanged={reload}
        />
      )}
    </div>
  )
}

function BotDialog({ seller, onClose, onChanged }: { seller: Seller; onClose: () => void; onChanged: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function connect(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setError(null)
    setBusy(true)
    try {
      await api(`/api/admin/sellers/${seller.id}/bot`, { method: "PUT", body: { token: new FormData(form).get("token") } })
      form.reset()
      onChanged()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function disconnect() {
    if (!confirm(`Disconnect @${seller.botUsername}? ${seller.name}'s customers will stop getting auto-replies and the seller will stop getting order alerts.`)) return
    setError(null)
    setBusy(true)
    try {
      await api(`/api/admin/sellers/${seller.id}/bot`, { method: "DELETE" })
      onChanged()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Telegram bot · {seller.name}
            <Badge variant={seller.botUsername ? "secondary" : "outline"}>
              {seller.botUsername ? `@${seller.botUsername}` : "Not connected"}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            Each store has its own bot. It greets customers with the shop link and sends the seller order alerts.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 border-b pb-4">
          <p className="text-sm font-medium">Store logo</p>
          <LogoUploader name={seller.name} url={seller.logoUrl} endpoint={`/api/admin/sellers/${seller.id}/logo`} onChanged={onChanged} />
          <p className="text-xs text-muted-foreground">Also used as the bot&apos;s Telegram profile picture.</p>
        </div>

        {seller.botUsername ? (
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">
              Customers reach this store at <span className="font-mono">t.me/{seller.botUsername}</span>. The seller turns on
              their own order alerts from their dashboard with one tap.
            </p>
            <Button variant="outline" className="text-destructive" disabled={busy} onClick={disconnect}>
              <Unplug /> Disconnect bot
            </Button>
          </div>
        ) : (
          <form onSubmit={connect} className="space-y-3">
            <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
              <li>
                Open <span className="font-medium text-foreground">@BotFather</span> in Telegram and send{" "}
                <code className="rounded bg-muted px-1 py-0.5 font-mono">/newbot</code> to create a bot for this store.
              </li>
              <li>Copy the bot token it gives you and paste it below.</li>
            </ol>
            <div className="space-y-2">
              <Label htmlFor="bot-token">Bot token</Label>
              <Input id="bot-token" name="token" type="password" required autoComplete="off" placeholder="123456789:AA…" />
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <DialogFooter>
              <Button type="submit" disabled={busy}>
                {busy && <LoaderCircle className="animate-spin" />}
                Connect bot
              </Button>
            </DialogFooter>
          </form>
        )}
        {seller.botUsername && error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </DialogContent>
    </Dialog>
  )
}
