"use client"

import { useRef, useState } from "react"
import { Camera, Check, KeyRound, LoaderCircle, Mail, Save } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ShopLogoCard } from "@/components/seller/shop-logo-card"
import { QueryState } from "@/components/shared/query-state"
import { PROFILE_UPDATED_EVENT } from "@/components/shared/auth-gate"
import { api, uploadFile, useApi } from "@/lib/api"
import { ACCEPTED_IMAGES, resizeImage } from "@/lib/image"

type Profile = {
  id: number
  name: string
  email: string
  role: "seller" | "admin"
  shopName: string | null
  slug: string | null
  shopStatus: string | null
  avatarUrl: string | null
  createdAt: string | null
}

const initials = (name: string) =>
  name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium break-words">{children}</dd>
    </div>
  )
}

function SummaryCard({ p, onChanged }: { p: Profile; onChanged: () => void }) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function run(action: () => Promise<unknown>) {
    setError(null)
    setBusy(true)
    try {
      await action()
      onChanged()
      window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT)) // refresh the header picture too
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const choose = (file: File | undefined) =>
    file && run(async () => uploadFile("/api/auth/avatar", await resizeImage(file, 400, { square: true })))

  return (
    <Card>
      <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex shrink-0 flex-col items-center gap-2">
          {/* The picture itself is a button too, so clicking it opens the file picker. */}
          <button
            type="button"
            disabled={busy}
            onClick={() => fileInput.current?.click()}
            aria-label={p.avatarUrl ? "Change profile picture" : "Add profile picture"}
            className="group relative rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
          >
            <Avatar className="size-20">
              {p.avatarUrl && <AvatarImage src={p.avatarUrl} alt="" />}
              <AvatarFallback className="bg-primary/15 text-2xl font-semibold text-primary">{initials(p.name)}</AvatarFallback>
            </Avatar>
            <span className="absolute inset-0 grid place-items-center rounded-full bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {busy ? <LoaderCircle className="size-5 animate-spin" /> : <Camera className="size-5" />}
            </span>
          </button>
          <input
            ref={fileInput}
            type="file"
            accept={ACCEPTED_IMAGES}
            className="sr-only"
            aria-label="Profile picture"
            onChange={(e) => {
              void choose(e.target.files?.[0])
              e.target.value = "" // lets the same file be picked again
            }}
          />
          <div className="flex gap-1">
            <Button type="button" variant="outline" size="xs" disabled={busy} onClick={() => fileInput.current?.click()}>
              {busy ? <LoaderCircle className="animate-spin" /> : <Camera />} {p.avatarUrl ? "Change" : "Add photo"}
            </Button>
            {p.avatarUrl && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled={busy}
                onClick={() => run(() => api("/api/auth/avatar", { method: "DELETE" }))}
              >
                Remove
              </Button>
            )}
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-4">
          {error && (
            <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">{p.name}</h2>
            <Badge variant="secondary" className="capitalize">{p.role}</Badge>
          </div>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Detail label="Email">{p.email}</Detail>
            {p.shopName && <Detail label="Shop">{p.shopName}</Detail>}
            {p.slug && <Detail label="Shop link">/shop/{p.slug}</Detail>}
            {p.shopStatus && <Detail label="Shop status"><span className="capitalize">{p.shopStatus}</span></Detail>}
            {p.createdAt && (
              <Detail label="Member since">
                {new Date(p.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
              </Detail>
            )}
          </dl>
        </div>
      </CardContent>
    </Card>
  )
}

export function ProfileForm() {
  const { data, error, loading, reload } = useApi<Profile>("/api/auth/profile")
  return (
    <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-96 w-full">
      {data && (
        <div className="space-y-4">
          <SummaryCard p={data} onChanged={reload} />
          {data.shopName !== null && <ShopLogoCard />}
          <DetailsCard key={`${data.name}|${data.shopName}`} initial={data} onSaved={reload} />
          <EmailCard key={data.email} current={data.email} onSaved={reload} />
          <PasswordCard />
        </div>
      )}
    </QueryState>
  )
}

function useFlash() {
  const [on, setOn] = useState(false)
  return [on, () => { setOn(true); setTimeout(() => setOn(false), 2000) }] as const
}

/** Name (and shop name for sellers). Saving this never touches the email or password. */
function DetailsCard({ initial, onSaved }: { initial: Profile; onSaved: () => void }) {
  const [name, setName] = useState(initial.name)
  const [shopName, setShopName] = useState(initial.shopName ?? "")
  const [saving, setSaving] = useState(false)
  const [saved, flashSaved] = useFlash()
  const [error, setError] = useState<string | null>(null)

  const isSeller = initial.shopName !== null
  const dirty = name.trim() !== initial.name || (isSeller && shopName.trim() !== initial.shopName)

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      await api("/api/auth/profile", { method: "PATCH", body: { name, ...(isSeller ? { shopName } : {}) } })
      flashSaved()
      onSaved()
      window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save}>
      <Card>
        <CardHeader>
          <CardTitle>Profile details</CardTitle>
          <CardDescription>{isSeller ? "Your name and shop name." : "Your name."}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            {isSeller && (
              <div className="space-y-2">
                <Label htmlFor="shop">Shop name</Label>
                <Input id="shop" required maxLength={100} value={shopName} onChange={(e) => setShopName(e.target.value)} />
                <p className="text-xs text-muted-foreground">Your shop link (/shop/{initial.slug}) stays the same.</p>
              </div>
            )}
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex justify-end">
            <Button type="submit" disabled={saving || !dirty}>
              {saving ? <LoaderCircle className="animate-spin" /> : saved ? <Check /> : <Save />}
              {saved ? "Saved" : "Save changes"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}

/** Sign-in email: shown read-only; the edit form (which needs the password) only opens on request. */
function EmailCard({ current, onSaved }: { current: string; onSaved: () => void }) {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState(current)
  const [password, setPassword] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      await api("/api/auth/profile", { method: "PATCH", body: { email, currentPassword: password } })
      setOpen(false)
      setPassword("")
      onSaved()
      window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign-in email</CardTitle>
        <CardDescription>{current}</CardDescription>
        {!open && (
          <CardAction>
            <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
              <Mail /> Change email
            </Button>
          </CardAction>
        )}
      </CardHeader>
      {open && (
        <CardContent>
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">New email</Label>
                <Input id="email" type="email" required autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email-pw">Current password</Label>
                <Input id="email-pw" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => { setOpen(false); setEmail(current); setPassword(""); setError(null) }}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving || email.trim().toLowerCase() === current.toLowerCase()}>
                {saving ? <LoaderCircle className="animate-spin" /> : <Save />} Update email
              </Button>
            </div>
          </form>
        </CardContent>
      )}
    </Card>
  )
}

/** Password: collapsed until the user asks to change it. */
function PasswordCard() {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState("")
  const [next, setNext] = useState("")
  const [confirm, setConfirm] = useState("")
  const [saving, setSaving] = useState(false)
  const [saved, flashSaved] = useFlash()
  const [error, setError] = useState<string | null>(null)

  const close = () => {
    setOpen(false)
    setCurrent("")
    setNext("")
    setConfirm("")
    setError(null)
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (next !== confirm) return setError("New passwords don't match.")
    setSaving(true)
    try {
      await api("/api/auth/password", { method: "POST", body: { currentPassword: current, newPassword: next } })
      close()
      flashSaved()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Password</CardTitle>
        <CardDescription>{saved ? "Password updated." : "Use at least 8 characters."}</CardDescription>
        {!open && (
          <CardAction>
            <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
              {saved ? <Check /> : <KeyRound />} Change password
            </Button>
          </CardAction>
        )}
      </CardHeader>
      {open && (
        <CardContent>
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="cur">Current password</Label>
                <Input id="cur" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new">New password</Label>
                <Input id="new" type="password" autoComplete="new-password" minLength={8} required value={next} onChange={(e) => setNext(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="conf">Confirm new password</Label>
                <Input id="conf" type="password" autoComplete="new-password" minLength={8} required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              </div>
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={close}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <LoaderCircle className="animate-spin" /> : <KeyRound />} Update password
              </Button>
            </div>
          </form>
        </CardContent>
      )}
    </Card>
  )
}
