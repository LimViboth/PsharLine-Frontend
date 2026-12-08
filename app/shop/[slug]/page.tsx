import { Catalog } from "@/components/shop/catalog"
import { PageHeader } from "@/components/shared/page-header"

export const metadata = { title: "Shop" }
export const instant = false

export default function ShopPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Our products"
        description="Pick an item, choose your size and colour, then order."
      />
      <Catalog />
    </div>
  )
}
