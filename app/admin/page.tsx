import { PageHeader } from "@/components/shared/page-header"
import { OverviewView } from "@/components/admin/overview-view"

export const metadata = { title: "Admin overview" }
// Client-rendered behind a login / data gate, so there is no static shell to validate.
export const instant = false

export default function AdminOverviewPage() {
  return (
    <>
      <PageHeader title="Platform overview" description="Health of the Phsaline marketplace." />
      <OverviewView />
    </>
  )
}
