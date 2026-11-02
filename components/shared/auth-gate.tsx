"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/lib/api"

export const PROFILE_UPDATED_EVENT = "phsaline:profile-updated"

export type Me = { id: number; role: "seller" | "admin"; name: string; email: string; avatarUrl: string | null }

/** Renders children only for a signed-in user with the right role; otherwise redirects. */
export function AuthGate({ role, children }: { role: Me["role"]; children: (me: Me) => React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { data: me, error, reload } = useApi<Me>("/api/auth/me")

  // Profile edits dispatch this so the header name/email update without a page reload.
  useEffect(() => {
    window.addEventListener(PROFILE_UPDATED_EVENT, reload)
    return () => window.removeEventListener(PROFILE_UPDATED_EVENT, reload)
  }, [reload])

  const wrongRole = me && me.role !== role
  useEffect(() => {
    if (error?.status === 401) router.replace(`/login?next=${encodeURIComponent(pathname)}`)
    else if (wrongRole) router.replace(me.role === "admin" ? "/admin" : "/seller")
  }, [error, wrongRole, me, pathname, router])

  if (error && error.status !== 401) {
    return <p className="p-8 text-center text-sm text-destructive">Couldn&apos;t reach the server: {error.message}</p>
  }
  if (!me || wrongRole) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8">
        <Skeleton className="h-24 w-64" />
      </div>
    )
  }
  return <>{children(me)}</>
}
