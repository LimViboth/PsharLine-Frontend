"use client"

import { useState } from "react"
import { Check, FilePlus2, LoaderCircle, Save } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { QueryState } from "@/components/shared/query-state"
import { api, useApi } from "@/lib/api"
import { errorMessage } from "@/lib/utils"

type Settings = {
  standard_fee: number
  invoice_due_day: number
  delivery_fee: number
  khqr_enabled: boolean
  cod_enabled: boolean
  signups_open: boolean
  telegram_alerts: boolean
}

const toggles: { id: keyof Settings; label: string; hint: string }[] = [
  { id: "khqr_enabled", label: "KHQR payments", hint: "Allow customers to pay by KHQR at checkout." },
  { id: "cod_enabled", label: "Cash on delivery", hint: "Allow customers to pay the courier." },
  { id: "signups_open", label: "Open seller sign-ups", hint: "New sellers can apply without an invite." },
  { id: "telegram_alerts", label: "Telegram order alerts", hint: "Notify sellers of new orders via the bot." },
]

export function ConfigForm() {
  const { data, error, loading, reload } = useApi<Settings>("/api/admin/config")
  return (
    <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-96 w-full">
      {data && <ConfigBody initial={data} />}
    </QueryState>
  )
}

function ConfigBody({ initial }: { initial: Settings }) {
  const [values, setValues] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [invoiceMsg, setInvoiceMsg] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      setValues(await api<Settings>("/api/admin/config", { method: "PUT", body: values }))
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function generateInvoices() {
    setGenerating(true)
    setInvoiceMsg(null)
    try {
      const { created } = await api<{ created: number }>("/api/admin/invoices/generate", { method: "POST", body: {} })
      setInvoiceMsg(created ? `Created ${created} invoice${created === 1 ? "" : "s"}.` : "Every active seller already has this month's invoice.")
    } catch (err) {
      setInvoiceMsg(errorMessage(err))
    } finally {
      setGenerating(false)
    }
  }

  const num = (key: keyof Settings) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.valueAsNumber }))

  return (
    <form onSubmit={save} className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Pricing</CardTitle>
          <CardDescription>Monthly charge applied to every seller, and what customers pay for delivery.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="fee">Standard plan (USD / month)</Label>
            <Input id="fee" type="number" min="0" step="0.5" required value={values.standard_fee} onChange={num("standard_fee")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="due">Invoice due day</Label>
            <Input id="due" type="number" min="1" max="28" step="1" required value={values.invoice_due_day} onChange={num("invoice_due_day")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="delivery">Delivery fee (USD)</Label>
            <Input id="delivery" type="number" min="0" step="0.25" required value={values.delivery_fee} onChange={num("delivery_fee")} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Platform features</CardTitle>
        </CardHeader>
        <CardContent className="divide-y">
          {toggles.map((t) => (
            <div key={t.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
              <div className="space-y-0.5">
                <Label htmlFor={t.id}>{t.label}</Label>
                <p className="text-xs text-muted-foreground">{t.hint}</p>
              </div>
              <Switch
                id={t.id}
                checked={Boolean(values[t.id])}
                onCheckedChange={(v) => setValues((s) => ({ ...s, [t.id]: v }))}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Monthly invoices</CardTitle>
          <CardDescription>Create this month&apos;s invoice for every active seller. Safe to run more than once.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="outline" onClick={generateInvoices} disabled={generating}>
            {generating ? <LoaderCircle className="animate-spin" /> : <FilePlus2 />} Generate invoices
          </Button>
          {invoiceMsg && <span className="text-sm text-muted-foreground">{invoiceMsg}</span>}
        </CardContent>
      </Card>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex justify-end">
        <Button type="submit" size="lg" className="h-10" disabled={saving}>
          {saving ? <LoaderCircle className="animate-spin" /> : saved ? <Check /> : <Save />}
          {saved ? "Saved" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
