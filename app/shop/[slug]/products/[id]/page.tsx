import { ProductDetail } from "@/components/shop/product-detail"

export const metadata = { title: "Product" }
// Client-rendered behind a data gate, so there is no static shell to validate.
export const instant = false

export default function ProductPage() {
  return <ProductDetail />
}
