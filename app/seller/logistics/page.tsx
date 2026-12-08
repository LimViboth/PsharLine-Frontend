import { PageHeader } from "@/components/shared/page-header"
import { LogisticsView } from "@/components/seller/logistics-view"

export const metadata = { title: "Logistics" }
export const instant = false

export default function SellerLogisticsPage() {
  return (
    <>
      <PageHeader title="Logistics" description="Hand confirmed orders to a courier and track each delivery until it arrives." />
      <LogisticsView />
    </>
  )
}
