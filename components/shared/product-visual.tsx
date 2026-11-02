/* eslint-disable @next/next/no-img-element -- product photos are served by our own API, already resized */
import { Shirt } from "lucide-react"

import { cn } from "@/lib/utils"

/** The product photo, or a tinted gradient + icon when there isn't one. */
export function ProductVisual({
  tone,
  imageUrl,
  alt = "",
  className,
}: {
  tone: string
  imageUrl?: string | null
  /** Describe the product when the image is the only thing identifying it; leave empty if the name is shown beside it. */
  alt?: string
  className?: string
}) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={cn("aspect-square rounded-lg bg-muted object-cover", className)}
      />
    )
  }
  return (
    <div
      className={cn(
        "grid aspect-square place-items-center rounded-lg bg-gradient-to-br",
        tone,
        className
      )}
    >
      <Shirt className="size-1/4 text-black/25" strokeWidth={1.25} />
    </div>
  )
}
