import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// Core's Popover at iOS=False (core/components/popover.md): a 352px surface on Layer/layer-01
// with 12px corners and a 1px Border/border-subtle stroke, its content padded 16, opening 8px
// from its anchor and 16 from the screen's edges. It is never wider than the room beside its anchor.
// Core's Arrow, 56 by 13px, points at the anchor's centre, so the surface sits 21px away; arrow={false}
// leaves it out, for a list or a calendar that belongs to its field. The snapshot has no Elevation token, so the shadow
// is Neon's. The DatePicker's calendar opens in one, at Core's Compact surface's width and corners.
// It opens in Core's 240ms, fading and scaling up from 0.96, and leaves in 150ms the same way; under
// reduced motion it only fades.
function Popover(props: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

function PopoverTrigger(props: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

function PopoverAnchor(props: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />
}

// Core's drawing of the Arrow: the seam hides the surface's stroke across the base, then the shape and its
// curve. The surface's stroke is 1px, so the base starts 1px inside its outer edge.
function PopoverArrow() {
  return (
    <PopoverPrimitive.Arrow asChild width={56} height={13}>
      <svg data-slot="popover-arrow" viewBox="0 -1 56 13" className="block overflow-visible">
        <path className="fill-popover" d="M0 -1H56V0H0Z M0 0C2 0 4.1 0 6.1 0C8.1 0 10.3 .1 12.2 .7C14.2 1.3 15.6 2.4 16.9 3.8C17.9 4.7 19.9 6.8 20.8 7.8C21.6 8.6 23.1 10.2 23.9 11C24.9 12 26.2 13 28 13C29.8 13 31.1 12 32.1 11C32.9 10.2 34.4 8.6 35.2 7.8C36.1 6.8 38.1 4.7 39.1 3.8C40.4 2.4 41.8 1.3 43.8 .7C45.7 .1 47.9 0 49.9 0C51.9 0 54 0 56 0Z" />
        <path className="fill-none stroke-border" d="M0 -.5C2 -.5 4.1 -.5 6.1 -.5C8.1 -.5 10.3 -.4 12.2 .2C14.2 .8 15.6 1.9 16.9 3.3C17.9 4.2 19.9 6.3 20.8 7.3C21.6 8.1 23.1 9.7 23.9 10.5C24.9 11.5 26.2 12.5 28 12.5C29.8 12.5 31.1 11.5 32.1 10.5C32.9 9.7 34.4 8.1 35.2 7.3C36.1 6.3 38.1 4.2 39.1 3.3C40.4 1.9 41.8 .8 43.8 .2C45.7 -.4 47.9 -.5 49.9 -.5C51.9 -.5 54 -.5 56 -.5" />
      </svg>
    </PopoverPrimitive.Arrow>
  )
}

function PopoverContent({
  className,
  align = "center",
  sideOffset = 8,
  collisionPadding = 16,
  arrow = true,
  children,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content> & { arrow?: boolean }) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        arrowPadding={12}
        className={cn(
          "relative z-50 w-[352px] max-w-(--radix-popover-content-available-width) origin-(--radix-popover-content-transform-origin) rounded-lg border border-border bg-popover p-4 text-popover-foreground shadow-[0_8px_24px_rgba(0,0,0,0.12)] outline-hidden",
          "data-[state=open]:animate-in data-[state=open]:animation-duration-240 data-[state=open]:ease-[cubic-bezier(0,0,0.38,0.9)] data-[state=open]:fade-in-0 data-[state=open]:zoom-in-96 data-[state=closed]:animate-out data-[state=closed]:animation-duration-150 data-[state=closed]:ease-[cubic-bezier(0.2,0,1,0.9)] data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-96",
          "motion-reduce:data-[state=open]:animation-duration-110 motion-reduce:data-[state=open]:zoom-in-100 motion-reduce:data-[state=closed]:animation-duration-110 motion-reduce:data-[state=closed]:zoom-out-100",
          className
        )}
        {...props}
      >
        {children}
        {arrow && <PopoverArrow />}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  )
}

export { Popover, PopoverAnchor, PopoverContent, PopoverTrigger }
