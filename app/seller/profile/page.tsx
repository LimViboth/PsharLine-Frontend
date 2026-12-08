import { PageHeader } from "@/components/shared/page-header"
import { ProfileForm } from "@/components/shared/profile-form"

export const metadata = { title: "Profile" }
export const instant = false

export default function SellerProfilePage() {
  return (
    <>
      <PageHeader title="Profile" description="Update your account and shop details." />
      <ProfileForm />
    </>
  )
}
