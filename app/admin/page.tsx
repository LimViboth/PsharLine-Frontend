import { PageHeader } from "@/components/shared/page-header"
import { OverviewView } from "@/components/admin/overview-view"

export const metadata = { title: "Admin overview" }
export const instant = false

export default function AdminOverviewPage() {
  return (
    <>
      <PageHeader title="Platform overview" description="Sales, sellers and payments across Phsaline." />
      <OverviewView />
    </>
  )
}
