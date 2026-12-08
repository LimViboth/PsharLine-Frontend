import { PageHeader } from "@/components/shared/page-header"
import { ProductsManager } from "@/components/seller/products-manager"

export const metadata = { title: "Products & stock" }
export const instant = false

export default function SellerProductsPage() {
  return (
    <>
      <PageHeader title="Products & stock" description="Keep your catalogue and inventory up to date." />
      <ProductsManager />
    </>
  )
}
