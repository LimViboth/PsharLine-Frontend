import { PageHeader } from "@/components/shared/page-header"
import { SellersTable } from "@/components/admin/sellers-table"

export const metadata = { title: "Sellers" }
export const instant = false

export default function AdminSellersPage() {
  return (
    <>
      <PageHeader title="Sellers" description="Add, approve, monitor and suspend seller accounts." />
      <SellersTable />
    </>
  )
}
