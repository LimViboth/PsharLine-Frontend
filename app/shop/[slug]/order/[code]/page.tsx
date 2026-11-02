import { OrderStatusView } from "@/components/shop/order-status"

export const metadata = { title: "Your order" }
// Client-rendered behind a data gate, so there is no static shell to validate.
export const instant = false

export default function OrderPage() {
  return <OrderStatusView />
}
