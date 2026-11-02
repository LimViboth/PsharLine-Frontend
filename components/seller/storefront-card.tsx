"use client"

import { useState } from "react"
import { Check, Copy, ExternalLink, Send, Store } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { QueryState } from "@/components/shared/query-state"
import { useApi } from "@/lib/api"

type ShopInfo = {
  linked: boolean
  botUsername: string | null
  shopUrl: string
  customerBotLink: string | null
  sellerLinkUrl: string | null
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      variant="outline"
      size="icon-sm"
      aria-label={label}
      onClick={() => {
        void navigator.clipboard.writeText(value).then(() => {
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        })
      }}
    >
      {copied ? <Check /> : <Copy />}
    </Button>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-28 shrink-0 text-muted-foreground">{label}</span>
      {children}
    </div>
  )
}

/**
 * What a seller needs from the storefront: their shop link to share, and (once the platform team has
 * connected a Telegram bot for them) one tap to receive order alerts. Bot setup itself is admin-only.
 */
export function StorefrontCard() {
  const { data, error, loading, reload } = useApi<ShopInfo>("/api/seller/shop")
  return (
    <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-32 w-full">
      {data && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Store className="size-4" /> Your storefront
            </CardTitle>
            <CardDescription>Share this link with your customers so they can browse and order.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <Row label="Shop link">
              <a
                href={data.shopUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 items-center gap-1 text-primary underline-offset-4 hover:underline"
              >
                <span className="truncate">{data.shopUrl}</span> <ExternalLink className="size-3.5 shrink-0" />
              </a>
              <CopyButton value={data.shopUrl} label="Copy shop link" />
            </Row>

            {data.botUsername && data.customerBotLink ? (
              <>
                <Row label="Telegram">
                  <span className="truncate">{data.customerBotLink}</span>
                  <CopyButton value={data.customerBotLink} label="Copy Telegram link" />
                </Row>
                <Row label="Order alerts">
                  {data.linked ? (
                    <Badge variant="secondary">On: you&apos;ll be notified on Telegram</Badge>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        render={<a href={data.sellerLinkUrl ?? "#"} target="_blank" rel="noopener noreferrer" />}
                        nativeButton={false}
                      >
                        <Send /> Get order alerts on Telegram
                      </Button>
                      <span className="text-xs text-muted-foreground">Opens Telegram. Just press Start.</span>
                    </>
                  )}
                </Row>
              </>
            ) : (
              <Row label="Telegram">
                <span className="text-muted-foreground">Not set up yet. Phsaline will connect it for you.</span>
              </Row>
            )}
          </CardContent>
        </Card>
      )}
    </QueryState>
  )
}
