import { InsightsView } from "@/components/admin/insights-view"

export const metadata = { title: "Platform insights" }
// Client-rendered behind a login / data gate, so there is no static shell to validate.
export const instant = false

export default function AdminInsightsPage() {
  return <InsightsView />
}
