"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import { LoaderCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api } from "@/lib/api"

export function LoginForm() {
  const router = useRouter()
  const params = useSearchParams()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const f = new FormData(e.currentTarget)
    try {
      const { role } = await api<{ role: "seller" | "admin" }>("/api/auth/login", {
        method: "POST",
        body: { email: f.get("email"), password: f.get("password") },
      })
      const home = role === "admin" ? "/admin" : "/seller"
      // Only follow same-site paths that belong to this user's portal (no open redirect).
      const next = params.get("next")
      router.replace(next && next.startsWith(home) && !next.startsWith("//") ? next : home)
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required autoComplete="username" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required autoComplete="current-password" />
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" className="h-10 w-full" disabled={busy}>
        {busy && <LoaderCircle className="animate-spin" />}
        Sign in
      </Button>
    </form>
  )
}
