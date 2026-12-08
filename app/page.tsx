import Link from "next/link"
import { Store } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <div className="max-w-md space-y-6 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-lg bg-foreground text-background">
          <Store className="size-6" />
        </span>
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">Phsaline</h1>
          <p className="text-muted-foreground">Order from local shops. Pay by KHQR or cash on delivery.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/shop" className={buttonVariants({ size: "lg" })}>
            Browse shops
          </Link>
          <Link href="/login" className={buttonVariants({ variant: "outline", size: "lg" })}>
            Seller sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
