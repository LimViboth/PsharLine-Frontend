import { PageHeader } from "@/components/shared/page-header"
import { ConfigForm } from "@/components/admin/config-form"

export const metadata = { title: "Configuration" }
// Client-rendered behind a login / data gate, so there is no static shell to validate.
export const instant = false

export default function AdminConfigPage() {
  return (
    <>
      <PageHeader title="Configuration" description="Control pricing and platform-wide behaviour." />
      <ConfigForm />
    </>
  )
}
