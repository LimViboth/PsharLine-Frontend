import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata = { title: "Page not found" }

// Animation shown behind the big "404". It's hosted by Dribbble; swap this for a file in
// /public if you'd rather host it yourself.
const ANIMATION = "url(https://cdn.dribbble.com/users/285475/screenshots/2083086/dribbble_1.gif)"

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 text-center">
      {/* Decoration only: hidden from screen readers, and switched off for reduced motion. */}
      <div className="relative h-[400px] w-full max-w-3xl" aria-hidden="true">
        <div
          className="absolute inset-0 bg-center bg-no-repeat motion-reduce:hidden dark:hue-rotate-180 dark:invert"
          style={{ backgroundImage: ANIMATION }}
        />
        <p className="relative text-[80px] leading-tight font-bold tracking-tight">404</p>
      </div>

      <div className="-mt-12 flex flex-col items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">
          <span className="sr-only">Error 404. </span>Looks like you&apos;re lost
        </h1>
        <p className="max-w-sm text-balance text-muted-foreground">
          The page you&apos;re looking for isn&apos;t available. The link may be mistyped, or the page may have moved.
        </p>
        <Link href="/" className={cn(buttonVariants({ size: "lg" }), "mt-3 h-10")}>
          Go to home
        </Link>
      </div>
    </main>
  )
}
