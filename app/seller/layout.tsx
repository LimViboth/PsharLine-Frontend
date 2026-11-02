import { SellerShell } from "@/components/seller/seller-shell"

export default function SellerLayout({ children }: LayoutProps<"/seller">) {
  return <SellerShell>{children}</SellerShell>
}
