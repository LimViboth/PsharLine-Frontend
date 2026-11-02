import { PageHeader } from "@/components/shared/page-header"
import { PaymentsView } from "@/components/admin/payments-view"

export const metadata = { title: "Payments" }
// Client-rendered behind a login / data gate, so there is no static shell to validate.
export const instant = false

export default function AdminPaymentsPage() {
  return (
    <>
      <PageHeader title="Payments" description="KHQR settlements and cash-on-delivery collections." />
      <PaymentsView />
    </>
  )
}
