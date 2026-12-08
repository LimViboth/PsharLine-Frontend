import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { PageHeader } from "@/components/shared/page-header"
import { AddSellerForm } from "@/components/admin/add-seller-form"

export const metadata = { title: "Add seller" }
export const instant = false

export default function AdminAddSellerPage() {
  return (
    <div className="space-y-6">
      <Link
        href="/admin/sellers"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> All sellers
      </Link>
      <PageHeader
        title="Add seller"
        description="Register a seller account on their behalf. The storefront is active as soon as it's created."
      />
      <AddSellerForm />
    </div>
  )
}
