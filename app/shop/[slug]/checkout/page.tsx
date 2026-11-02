import { Suspense } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import { PageHeader } from "@/components/shared/page-header"
import { CheckoutForm } from "@/components/shop/checkout-form"

export const metadata = { title: "Checkout" }
// Client-rendered behind a data gate, so there is no static shell to validate.
export const instant = false

export default function CheckoutPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Checkout" description="Tell us where to deliver and how you'd like to pay." />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <CheckoutForm />
      </Suspense>
    </div>
  )
}
