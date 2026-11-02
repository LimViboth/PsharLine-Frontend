import { Suspense } from "react"

import { ShopHeader } from "@/components/shop/shop-header"
import { ShopProvider } from "@/components/shop/shop-provider"

export default function ShopSlugLayout({ children }: LayoutProps<"/shop/[slug]">) {
  return (
    <Suspense>
      <ShopProvider>
        <ShopHeader />
        <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</div>
        <footer className="border-t py-6 text-center text-xs text-muted-foreground">
          Orders are confirmed to the seller instantly via Telegram.
        </footer>
      </ShopProvider>
    </Suspense>
  )
}
