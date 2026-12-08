"use client"

import Link from "next/link"
import { useState } from "react"
import { Check, Copy, Dices, Eye, EyeOff, LoaderCircle, UserPlus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect } from "@/components/shared/native-select"
import { api } from "@/lib/api"
import { errorMessage } from "@/lib/utils"

type Created = { shopName: string; ownerName: string; email: string; password: string; slug: string }

const UNAMBIGUOUS_PASSWORD_CHARS = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"

function generatePassword(length = 12) {
  const bytes = crypto.getRandomValues(new Uint32Array(length))
  return Array.from(bytes, (b) => UNAMBIGUOUS_PASSWORD_CHARS[b % UNAMBIGUOUS_PASSWORD_CHARS.length]).join("")
}

export function AddSellerForm() {
  const [password, setPassword] = useState("")
  const [reveal, setReveal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [created, setCreated] = useState<Created | null>(null)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    const f = new FormData(e.currentTarget)
    const payload = {
      shopName: String(f.get("shopName") ?? ""),
      ownerName: String(f.get("ownerName") ?? ""),
      email: String(f.get("email") ?? ""),
      password,
      plan: String(f.get("plan") ?? "standard"),
    }
    try {
      const res = await api<{ id: number; slug: string }>("/api/admin/sellers", { method: "POST", body: payload })
      setCreated({ ...payload, slug: res.slug })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  if (created) {
    return (
      <Created
        seller={created}
        onAnother={() => {
          setCreated(null)
          setPassword("")
          setReveal(false)
        }}
      />
    )
  }

  return (
    <Card className="max-w-xl">
      <CardContent>
        <form onSubmit={submit} className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="shopName">Shop name</Label>
            <Input id="shopName" name="shopName" required minLength={2} maxLength={80} autoFocus />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ownerName">Owner name</Label>
            <Input id="ownerName" name="ownerName" required maxLength={100} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Login email</Label>
            <Input id="email" name="email" type="email" required autoComplete="off" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Temporary password</Label>
            <div className="flex gap-2">
              <Input
                id="password"
                type={reveal ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                maxLength={200}
                autoComplete="new-password"
                className="font-mono"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={reveal ? "Hide password" : "Show password"}
                onClick={() => setReveal((v) => !v)}
              >
                {reveal ? <EyeOff /> : <Eye />}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setPassword(generatePassword())
                  setReveal(true)
                }}
              >
                <Dices /> Generate
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">At least 8 characters. The seller can change it after signing in.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="plan">Plan</Label>
            <NativeSelect id="plan" name="plan" defaultValue="standard">
              <option value="standard">Standard</option>
              <option value="premium">Premium</option>
            </NativeSelect>
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex items-center gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? <LoaderCircle className="animate-spin" /> : <UserPlus />}
              Create seller
            </Button>
            <Button variant="ghost" nativeButton={false} render={<Link href="/admin/sellers" />}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

function Created({ seller, onAnother }: { seller: Created; onAnother: () => void }) {
  const [copied, setCopied] = useState(false)
  const shopUrl = `${typeof window === "undefined" ? "" : window.location.origin}/shop/${seller.slug}`
  const loginUrl = `${typeof window === "undefined" ? "" : window.location.origin}/login`
  const details = `Shop: ${seller.shopName}\nLogin: ${loginUrl}\nEmail: ${seller.email}\nPassword: ${seller.password}\nStorefront: ${shopUrl}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(details)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
    }
  }

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Check className="size-5 text-emerald-600" /> {seller.shopName} is ready
        </CardTitle>
        <CardDescription>
          Send these sign-in details to {seller.ownerName}. The password won&apos;t be shown again.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <pre className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-sm leading-relaxed whitespace-pre-wrap">
          {details}
        </pre>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={copy}>
            {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy details"}
          </Button>
          <Button variant="outline" onClick={onAnother}>
            <UserPlus /> Add another
          </Button>
          <Button variant="ghost" nativeButton={false} render={<Link href="/admin/sellers" />}>
            Back to sellers
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
