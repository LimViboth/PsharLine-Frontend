import { PageHeader } from "@/components/shared/page-header"
import { ReportsView } from "@/components/seller/reports-view"

export const metadata = { title: "Reports" }
// Client-rendered behind a login / data gate, so there is no static shell to validate.
export const instant = false

export default function SellerReportsPage() {
  return (
    <>
      <PageHeader title="Reports" description="Revenue, payment mix and best sellers." />
      <ReportsView />
    </>
  )
}
