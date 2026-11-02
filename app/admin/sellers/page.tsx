import { PageHeader } from "@/components/shared/page-header"
import { SellersTable } from "@/components/admin/sellers-table"

export const metadata = { title: "Sellers" }
// Client-rendered behind a login / data gate, so there is no static shell to validate.
export const instant = false

export default function AdminSellersPage() {
  return (
    <>
      <PageHeader title="Sellers" description="Approve, monitor and suspend seller accounts." />
      <SellersTable />
    </>
  )
}
