/* eslint-disable @next/next/no-img-element -- product photos are served by our own API, already resized */
import { Shirt } from "lucide-react"

import { cn } from "@/lib/utils"

export function ProductVisual({
  tone,
  imageUrl,
  alt = "",
  className,
}: {
  tone: string
  imageUrl?: string | null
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
