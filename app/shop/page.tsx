import { ShopList } from "@/components/shop/shop-list"

export const metadata = { title: "Shops" }

export default function ShopsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-10 sm:px-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Shops on Phsaline</h1>
        <p className="text-sm text-muted-foreground">
          Customers normally arrive from a seller&apos;s Telegram link. Pick a shop to preview its storefront.
        </p>
      </div>
      <ShopList />
    </div>
  )
}
