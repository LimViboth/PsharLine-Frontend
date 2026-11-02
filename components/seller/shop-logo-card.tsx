"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LogoUploader } from "@/components/shared/logo-uploader"
import { QueryState } from "@/components/shared/query-state"
import { useApi } from "@/lib/api"

type Shop = { name: string; logoUrl: string | null }

/** The seller's own shop logo (also becomes their Telegram bot's picture, once the platform team connects one). */
export function ShopLogoCard() {
  const { data, error, loading, reload } = useApi<Shop>("/api/seller/shop")
  return (
    <QueryState loading={loading} error={error} onRetry={reload} skeletonClassName="h-28 w-full">
      {data && (
        <Card>
          <CardHeader>
            <CardTitle>Shop logo</CardTitle>
            <CardDescription>
              Your brand picture. It is also used as your shop&apos;s Telegram bot picture. A square image works best.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LogoUploader name={data.name} url={data.logoUrl} endpoint="/api/seller/logo" onChanged={reload} />
          </CardContent>
        </Card>
      )}
    </QueryState>
  )
}
