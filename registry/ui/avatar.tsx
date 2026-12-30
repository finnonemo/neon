import * as React from "react"
import { Avatar as AvatarPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { markInk } from "@/lib/mark-ink"

// Core's Avatar: default is its Small (36px), lg its Medium (48px). Core's other seven sizes
// have no value here.
//
// variant="mark" (no Core cell: Core's Avatar fills only from its eight Colors) takes any opaque
// hex `color` as the fill and gives the initials the ink that contrasts more, Core's white
// Text/text-on-color or its dark Black/85A (lib/mark-ink.ts); the default look is unchanged.
// A `color` that is not a #rgb / #rrggbb hex draws the default look: no ink can be chosen for it.
function Avatar({
  className,
  size = "default",
  variant = "default",
  color,
  style,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> & { size?: "default" | "lg"; variant?: "default" | "mark"; color?: string }) {
  const mark = variant === "mark" && color ? markInk(color) : null
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      data-variant={mark ? "mark" : "default"}
      style={mark ? ({ "--avatar-mark-bg": color, "--avatar-mark-ink": mark.ink, ...style } as React.CSSProperties) : style}
      className={cn("group/avatar relative flex size-9 shrink-0 overflow-hidden rounded-full select-none data-[size=lg]:size-12", className)}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return <AvatarPrimitive.Image data-slot="avatar-image" className={cn("aspect-square size-full object-cover", className)} {...props} />
}

// Core's Artwork=Initials in Color=Default: the initials in Text/text-on-color on
// Button/button-primary, Core's Navy, the fill Core's Default takes. They are Headline at
// 36px and Title 3 at 48px. Core's 48px initials are Strong, an emphasis no Neon type role
// carries: they keep Title 3's weight.
function AvatarFallback({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn("flex size-full items-center justify-center rounded-full bg-avatar text-headline text-avatar-foreground group-data-[size=lg]/avatar:text-title3 group-data-[variant=mark]/avatar:bg-[color:var(--avatar-mark-bg,var(--color-bgAvatar))] group-data-[variant=mark]/avatar:text-[color:var(--avatar-mark-ink,var(--color-fgOnColor))]", className)}
      {...props}
    />
  )
}

export { Avatar, AvatarImage, AvatarFallback }
