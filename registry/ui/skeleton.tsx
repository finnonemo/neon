import * as React from "react"

import { cn } from "@/lib/utils"

// Neon only: Core has no Skeleton doc yet, so skeleton has no Counterpart
// (registry/core-counterparts.json). Replace it with Core's when Core adds one.
// What it takes from Core: the Skeleton line the Checkbox and Accordion docs
// draw, 80 × 8 with radius 0, filled with Skeleton/skeleton-background
// (--color-skeleton). Pass a size or a radius class (a circle is rounded-full)
// for any other shape; className wins over the defaults. A field's box and its
// Title bar are Skeleton/skeleton-element: pass bg-skeleton-element.
// Motion: foundations say a Skeleton shimmers and, under Reduce Motion, stops
// and "shows its static shape". Core gives no duration, curve or keyframes, so
// the pulse is Tailwind's animate-pulse, behind motion-safe: with
// prefers-reduced-motion: reduce it is not applied at all.
// Decorative: aria-hidden, so screen readers skip the shapes. Mark the region
// that is loading aria-busy="true" and give it a status that says so.
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("h-2 w-20 bg-skeleton motion-safe:animate-pulse", className)}
      {...props}
    />
  )
}

export { Skeleton }
