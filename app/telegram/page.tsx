import Link from "next/link"
import { Bot, ChevronLeft, ExternalLink, Send } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { buttonVariants } from "@/components/ui/button"
import { PageHeader } from "@/components/shared/page-header"
import { cn } from "@/lib/utils"

export const metadata = { title: "Telegram bot preview" }

type Msg = { from: "me" | "them"; text: React.ReactNode; time: string; cta?: string }

function Chat({ title, subtitle, messages }: { title: string; subtitle: string; messages: Msg[] }) {
  return (
    <div className="flex h-[30rem] flex-col overflow-hidden rounded-xl border bg-sky-50/60 shadow-sm dark:bg-card">
      <div className="flex items-center gap-3 border-b bg-background px-4 py-3">
        <Avatar>
          <AvatarFallback className="bg-sky-500 text-white">
            <Bot className="size-4" />
          </AvatarFallback>
        </Avatar>
        <div className="leading-tight">
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div key={i} className={cn("flex", m.from === "me" ? "justify-end" : "justify-start")}>
            <div
              className={cn(
                "max-w-[85%] space-y-2 rounded-2xl px-3 py-2 text-sm shadow-sm",
                m.from === "me"
                  ? "rounded-br-sm bg-sky-500 text-white"
                  : "rounded-bl-sm bg-background"
              )}
            >
              <div className="space-y-1">{m.text}</div>
              {m.cta && (
                <span className="flex items-center justify-center gap-1.5 rounded-lg bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-700 dark:text-sky-300">
                  <ExternalLink className="size-3.5" /> {m.cta}
                </span>
              )}
              <p
                className={cn(
                  "text-right text-[10px]",
                  m.from === "me" ? "text-white/70" : "text-muted-foreground"
                )}
              >
                {m.time}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 border-t bg-background px-4 py-2.5 text-sm text-muted-foreground">
        <span className="flex-1">Message</span>
        <Send className="size-4" />
      </div>
    </div>
  )
}

export default function TelegramPreviewPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" /> All portals
      </Link>
      <PageHeader
        title="Telegram bot preview"
        description="Every store connects its own bot. Here is what customers and the store owner see (steps 1, 2, 8 and 9)."
      />
      <div className="grid gap-6 md:grid-cols-2">
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground">Customer ↔ Krama House bot</h2>
          <Chat
            title="Krama House"
            subtitle="bot"
            messages={[
              { from: "me", text: <p>Hi! Do you have the krama shirt in size M?</p>, time: "09:40" },
              {
                from: "them",
                text: (
                  <>
                    <p>Hello 👋 Welcome to Krama House!</p>
                    <p>Browse our catalogue, pick your size and colour, and order in seconds:</p>
                  </>
                ),
                cta: "Open shop",
                time: "09:40",
              },
              { from: "them", text: <p>You can pay by KHQR or cash on delivery.</p>, time: "09:40" },
            ]}
          />
        </section>
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground">Seller ↔ their own store bot</h2>
          <Chat
            title="Krama House"
            subtitle="bot · order alerts"
            messages={[
              {
                from: "them",
                text: (
                  <>
                    <p className="font-semibold">🛒 New order PL-20481</p>
                    <p> Viboth Lim · @viboth</p>
                    <p>Khmer Cotton Krama Shirt × 2 (M, Red)</p>
                    <p>Total $37.00 · KHQR · Paid ✅</p>
                    <p className="text-muted-foreground">St. 271, Toul Tompoung, Phnom Penh</p>
                  </>
                ),
                cta: "Open in seller portal",
                time: "09:43",
              },
              {
                from: "them",
                text: (
                  <>
                    <p className="font-semibold">🛒 New order PL-20480</p>
                    <p>Dara Kim · @darakim</p>
                    <p>Phnom Penh Canvas Sneakers × 1 (41, Black)</p>
                    <p>Total $32.00 · COD</p>
                  </>
                ),
                cta: "Open in seller portal",
                time: "09:15",
              },
            ]}
          />
        </section>
      </div>
      <Link href="/seller/orders" className={buttonVariants({ variant: "outline" })}>
        See these orders in the seller portal
      </Link>
    </div>
  )
}
