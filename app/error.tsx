"use client"

import Link from "next/link"
import { useEffect } from "react"
import { TriangleAlert } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-primary/10 text-primary">
        <TriangleAlert className="size-8" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-3">
        <h1 className="text-balance text-3xl font-semibold tracking-tight">Something went wrong</h1>
        <p className="text-balance text-muted-foreground">
          That didn&apos;t work, and it&apos;s on our side. Try again in a moment.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button size="lg" className="h-10" onClick={() => retry()}>
          Try again
        </Button>
        <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10")}>
          Sign in
        </Link>
      </div>
    </main>
  )
}
