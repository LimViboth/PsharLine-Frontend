import { PageHeader } from "@/components/shared/page-header"
import { LogisticsView } from "@/components/seller/logistics-view"

export const metadata = { title: "Logistics" }
// Client-rendered behind a login / data gate, so there is no static shell to validate.
export const instant = false

export default function SellerLogisticsPage() {
  return (
    <>
      <PageHeader title="Logistics" description="Hand confirmed orders to a courier and follow each delivery to the door." />
      <LogisticsView />
    </>
  )
}
