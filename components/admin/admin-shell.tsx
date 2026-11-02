"use client"

import { Activity, CreditCard, LayoutDashboard, Settings2, Store } from "lucide-react"

import { AuthGate } from "@/components/shared/auth-gate"
import { PortalShell, type NavItem } from "@/components/shared/portal-shell"

const items: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/insights", label: "Insights", icon: Activity },
  { href: "/admin/sellers", label: "Sellers", icon: Store },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/config", label: "Configuration", icon: Settings2 },
]

const initials = (name: string) =>
  name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate role="admin">
      {(me) => (
        <PortalShell
          portal="Admin portal"
          accent="admin"
          items={items}
          user={{ name: me.name, role: me.email, initials: initials(me.name), avatarUrl: me.avatarUrl }}
        >
          {children}
        </PortalShell>
      )}
    </AuthGate>
  )
}
