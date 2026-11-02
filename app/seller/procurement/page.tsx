import { PageHeader } from "@/components/shared/page-header"
import { ProcurementView } from "@/components/seller/procurement-view"

export const metadata = { title: "Procurement" }
// Client-rendered behind a login / data gate, so there is no static shell to validate.
export const instant = false

export default function SellerProcurementPage() {
  return (
    <>
      <PageHeader title="Procurement" description="Buy stock from suppliers and keep a record of every movement." />
      <ProcurementView />
    </>
  )
}
