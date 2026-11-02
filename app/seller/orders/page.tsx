import { PageHeader } from "@/components/shared/page-header"
import { OrdersView } from "@/components/seller/orders-view"

export const metadata = { title: "Orders" }
// Client-rendered behind a login / data gate, so there is no static shell to validate.
export const instant = false

export default function SellerOrdersPage() {
  return (
    <>
      <PageHeader title="Orders" description="Confirm, ship and track every order." />
      <OrdersView />
    </>
  )
}
