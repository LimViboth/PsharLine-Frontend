import { OrderStatusView } from "@/components/shop/order-status"

export const metadata = { title: "Your order" }
export const instant = false

export default function OrderPage() {
  return <OrderStatusView />
}
