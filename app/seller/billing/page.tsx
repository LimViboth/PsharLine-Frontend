import { PageHeader } from "@/components/shared/page-header"
import { BillingView } from "@/components/seller/billing-view"

export const metadata = { title: "Billing" }
// Client-rendered behind a login / data gate, so there is no static shell to validate.
export const instant = false

export default function SellerBillingPage() {
  return (
    <>
      <PageHeader title="Billing" description="Your monthly Phsaline platform charge." />
      <BillingView />
    </>
  )
}
