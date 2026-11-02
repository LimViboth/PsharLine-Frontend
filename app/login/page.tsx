import { Suspense } from "react"
import Link from "next/link"
import { Store } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LoginForm } from "@/components/shared/login-form"

export const metadata = { title: "Sign in" }

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-sm space-y-6">
        <Link href="/" className="mx-auto flex w-fit items-center gap-2">
          <span className="grid size-9 place-items-center rounded-lg bg-foreground text-background">
            <Store className="size-4.5" />
          </span>
          <span className="text-lg font-semibold">Phsaline</span>
        </Link>
        <Card>
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>Sellers and admins sign in here.</CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense>
              <LoginForm />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
