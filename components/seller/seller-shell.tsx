"use client"

import { BarChart3, ClipboardList, CreditCard, LayoutDashboard, Package, ShoppingCart, Truck } from "lucide-react"

import { AuthGate } from "@/components/shared/auth-gate"
import { PortalShell, type NavItem } from "@/components/shared/portal-shell"

const items: NavItem[] = [
  { href: "/seller", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/seller/orders", label: "Orders", icon: ShoppingCart },
  { href: "/seller/products", label: "Products & stock", icon: Package },
  { href: "/seller/procurement", label: "Procurement", icon: ClipboardList },
  { href: "/seller/logistics", label: "Logistics", icon: Truck },
  { href: "/seller/reports", label: "Reports", icon: BarChart3 },
  { href: "/seller/billing", label: "Billing", icon: CreditCard },
]

const initials = (name: string) =>
  name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()

export function SellerShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate role="seller">
      {(me) => (
        <PortalShell
          portal="Seller portal"
          accent="seller"
          items={items}
          user={{ name: me.name, role: me.email, initials: initials(me.name), avatarUrl: me.avatarUrl }}
        >
          {children}
        </PortalShell>
      )}
    </AuthGate>
  )
}
