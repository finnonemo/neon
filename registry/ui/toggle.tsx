import * as React from "react"
import { CheckIcon } from "lucide-react"
import { cva, type VariantProps } from "class-variance-authority"
import { Toggle as TogglePrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// A Supporting item (ADR 0008): shaped for toggle-group, whose Counterpart is Core's Selection
// tag. Core's default variant is White Primary, and its doc calls Secondary the usual choice for
// filters beside their content; a toggle is Secondary Navy until Core says which Color it takes. sm, default and lg are Core's Small, Medium and Large: 24, 32 and 40px
// tall, with 6px sides, 4px corners and 13/20 type, then 8px sides, 8px corners and 15/24, then
// the same at 17/24. The gap to an icon is 4, 8 and 12px. Radix sets data-state=on|off;
// radix-nova's aria-pressed: classes miss a toggle-group's single mode, which sets aria-checked.
const toggleVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-[color,background-color,outline-color]",
  {
    variants: {
      size: {
        sm: "h-6 gap-1 rounded-sm focus-visible:after:rounded-md px-1.5 py-0.5 text-legal [&_svg:not([class*='size-'])]:size-4",
        default: "h-8 gap-2 rounded-md focus-visible:after:rounded-lg px-2 py-1.5 text-label2 [&_svg:not([class*='size-'])]:size-4.5",
        lg: "h-10 gap-3 rounded-md focus-visible:after:rounded-lg px-2 py-2.5 text-body [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
)

// The tag's fill and ink with a ring inside it: 1px in the tag's border, and 2px in its ink when
// pressed, with Core's check before the label (ToggleContent). Hover darkens the fill. Disabled takes
// Core's disabled tokens with no opacity, and its ring is its fill's color. Keyboard focus keeps
// the tag's look and adds Core's Focus ring, Focus/focus 2px wide, its outer edge 4px out from
// the tag and its corners the tag's plus 4px (each size's focus-visible:after:rounded-*). The outline is
// already the ring inside, so a pseudo-element draws it: a focused toggle still shows whether it
// is pressed. Every class of it is focus-visible:after:*, since one after: class alone would
// create the pseudo-element at rest, and its gap would widen the tag.
const toggleStates =
  "bg-selection-tag text-selection-tag-foreground outline-1 -outline-offset-1 outline-selection-tag-border hover:bg-selection-tag-hover data-[state=on]:outline-2 data-[state=on]:-outline-offset-2 data-[state=on]:outline-selection-tag-foreground focus-visible:z-10 focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:-inset-1 focus-visible:after:border-2 focus-visible:after:border-ring disabled:pointer-events-none disabled:bg-selection-tag-disabled disabled:text-disabled-foreground disabled:outline-selection-tag-disabled data-[state=on]:disabled:outline-selection-tag-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0"

// Core's check on a pressed tag, in the leading icon's place, at the icon's size and in the tag's
// ink. It has no prop: it follows data-state, which Radix sets. A pressed toggle is wider by the
// check and its gap, or as wide as before where it had a leading icon. An icon with no label
// (a heart to follow) keeps its icon and shows pressed by the ring, since Core's tag always has a
// label. aria-pressed or aria-checked says the state, so the check is hidden from screen readers.
function ToggleContent({ children }: { children?: React.ReactNode }) {
  const items = React.Children.toArray(children)
  const leading = React.isValidElement(items[0])
  const alone = leading && items.length === 1
  return (
    <>
      <CheckIcon
        data-slot="toggle-check"
        aria-hidden="true"
        className={cn(
          "hidden",
          alone ? "[[data-state=on]>&:not(:has(+svg))]:block" : "[[data-state=on]>&]:block",
          leading && !alone && "[[data-state=on]>&+svg]:hidden"
        )}
      />
      {children}
    </>
  )
}

// With asChild the child is the button, so it draws its own content.
function Toggle({
  className,
  children,
  size = "default",
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      data-size={size}
      className={cn(toggleVariants({ size }), toggleStates, className)}
      {...props}
    >
      {props.asChild ? children : <ToggleContent>{children}</ToggleContent>}
    </TogglePrimitive.Root>
  )
}

export { Toggle, ToggleContent, toggleStates, toggleVariants }
