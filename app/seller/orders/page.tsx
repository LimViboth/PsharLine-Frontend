import { PageHeader } from "@/components/shared/page-header"
import { OrdersView } from "@/components/seller/orders-view"

export const metadata = { title: "Orders" }
export const instant = false

export default function SellerOrdersPage() {
  return (
    <>
      <PageHeader title="Orders" description="Confirm, ship and track every order." />
      <OrdersView />
    </>
  )
}
