"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Bell, ChevronsUpDown, LogOut, Menu, Store, UserRound, type LucideIcon } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { api } from "@/lib/api"
import { cn } from "@/lib/utils"

export type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean }

function Nav({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <nav className="flex flex-col gap-1">
      {items.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href)
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              active && "bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary"
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}

function Brand({ portal }: { portal: string }) {
  return (
    <Link href="/" className="flex items-center gap-2">
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Store className="size-4" />
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold">Phsaline</span>
        <span className="block text-xs text-muted-foreground">{portal}</span>
      </span>
    </Link>
  )
}

export function PortalShell({
  portal,
  accent,
  items,
  user,
  children,
}: {
  portal: string
  accent: "seller" | "admin"
  items: NavItem[]
  user: { name: string; role: string; initials: string; avatarUrl: string | null }
  children: React.ReactNode
}) {
  const router = useRouter()
  async function signOut() {
    await api("/api/auth/logout", { method: "POST", body: {} }).catch(() => {})
    router.replace("/login")
  }
  return (
    <div data-portal={accent} className="flex min-h-screen bg-muted/30">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-6 border-r bg-background p-4 lg:flex">
        <Brand portal={portal} />
        <Nav items={items} />
        <p className="mt-auto truncate text-xs text-muted-foreground">{user.name}</p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur">
          <Sheet>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" />}>
              <Menu />
              <span className="sr-only">Open menu</span>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 gap-6 p-4">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <Brand portal={portal} />
              <Nav items={items} />
            </SheetContent>
          </Sheet>

          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="icon" aria-label="Notifications">
              <Bell />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" className="h-9 gap-2 px-1.5" />}
              >
                <Avatar className="size-7">
                  {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
                  <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
                    {user.initials}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden text-left leading-tight sm:block">
                  <span className="block text-sm font-medium">{user.name}</span>
                  <span className="block text-xs text-muted-foreground">{user.role}</span>
                </span>
                <ChevronsUpDown className="size-3.5 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem render={<Link href={`/${accent}/profile`} />}>
                  <UserRound /> Profile
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/" />}>All portals</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut}>
                  <LogOut /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 space-y-6 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
