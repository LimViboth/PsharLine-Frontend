import Link from "next/link"
import {
  ArrowRight,
  Bot,
  Database,
  QrCode,
  ServerCog,
  ShieldCheck,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { processSteps } from "@/lib/process-steps"
import { cn } from "@/lib/utils"

const portals: {
  href: string
  title: string
  blurb: string
  icon: LucideIcon
  accent: string
  steps: string
}[] = [
  {
    href: "/shop",
    title: "Customer storefront",
    blurb: "Browse products, pick size and colour, check out with COD or KHQR.",
    icon: UserRound,
    accent: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
    steps: "Steps 3 – 6",
  },
  {
    href: "/seller",
    title: "Seller web portal",
    blurb: "Orders, product and stock management, revenue reports, monthly billing.",
    icon: Store,
    accent: "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
    steps: "Steps 10 – 12",
  },
  {
    href: "/admin",
    title: "Admin web portal",
    blurb: "Oversee sellers, payments and platform configuration.",
    icon: ShieldCheck,
    accent: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    steps: "Step 13",
  },
  {
    href: "/telegram",
    title: "Telegram bot preview",
    blurb: "The auto-reply customers get, and the order alert sellers receive.",
    icon: Bot,
    accent: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
    steps: "Steps 1, 2, 8, 9",
  },
]

const layers: { title: string; icon: LucideIcon; items: string[] }[] = [
  {
    title: "Client layer",
    icon: UserRound,
    items: ["Customer frontend (React)", "Seller web portal (React)", "Admin web portal (React)", "Telegram messenger app"],
  },
  {
    title: "Application layer",
    icon: ServerCog,
    items: ["Backend server (Node.js + Express)", "REST API", "Telegram Bot API", "KHQR payment gateway"],
  },
  {
    title: "Database layer",
    icon: Database,
    items: ["PostgreSQL", "Users · Products · Orders · Payments", "Inventory · Reports · Admin config"],
  },
]

const actorTone: Record<string, string> = {
  Customer: "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300",
  Seller: "bg-orange-100 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300",
  Admin: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  Phsaline: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300",
  "Telegram Bot": "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
}

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-12 px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-2xl space-y-4">
        <Badge variant="secondary" className="gap-1.5">
          <QrCode className="size-3.5" /> Telegram ordering · KHQR payments
        </Badge>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Phsaline UI preview</h1>
        <p className="text-lg text-muted-foreground">
          Every screen from the architecture and process flow, built with shadcn/ui and Lucide
          icons on mock data. Pick a portal to explore.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        {portals.map(({ href, title, blurb, icon: Icon, accent, steps }) => (
          <Link key={href} href={href} className="group">
            <Card className="h-full transition-shadow group-hover:shadow-md">
              <CardHeader>
                <span className={cn("mb-2 grid size-10 place-items-center rounded-lg", accent)}>
                  <Icon className="size-5" />
                </span>
                <CardTitle className="flex items-center justify-between text-base">
                  {title}
                  <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </CardTitle>
                <CardDescription>{blurb}</CardDescription>
              </CardHeader>
              <CardContent>
                <Badge variant="outline">{steps}</Badge>
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">System architecture</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {layers.map(({ title, icon: Icon, items }) => (
            <Card key={title}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Icon className="size-4 text-muted-foreground" /> {title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1.5 text-sm text-muted-foreground">
                  {items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">Process flow</h2>
        <Card>
          <CardContent>
            <ol className="divide-y">
              {processSteps.map(({ n, actor, text }) => (
                <li key={n} className="flex items-center gap-3 py-2.5 text-sm">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-foreground text-xs font-semibold text-background">
                    {n}
                  </span>
                  <Badge variant="secondary" className={cn("w-24 justify-center", actorTone[actor])}>
                    {actor}
                  </Badge>
                  <span>{text}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t pt-6 text-sm text-muted-foreground">
        <span>Mock data only — no backend connected.</span>
        <Link href="/components" className={buttonVariants({ variant: "outline", size: "sm" })}>
          View UI component gallery
        </Link>
      </footer>
    </div>
  )
}
