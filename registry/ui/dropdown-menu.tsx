import * as React from "react"
import { CheckIcon } from "lucide-react"
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// Core's Menu at iOS=False (core/components/menu.md): a 238px surface on Layer/layer-01 with
// 12px corners and no stroke, padded 10 above and below, its rows set 16px in. A row is at least
// 48px tall, a pill padded 8 at its right and 6 at its left, its Body label Text/text-primary
// and an icon in a 28px column 8px before it. A pointer fills the pill Layer/layer-hover-01 and
// a press Layer/layer-active-01; keyboard focus is a 2px Focus/focus stroke centered on the pill,
// with no fill (a row the keyboard reached under a resting pointer shows the fill instead). A destructive item is Core's Danger (Text/text-negative); a disabled one takes
// Text/text-disabled, with no opacity. The label is Core's Section Title (Footnote in
// Text/text-secondary, 32px tall), in line with a row that has no icon, and the separator a 1px
// Border/border-subtle line 8px inside the rows' sides. `Menu has Selection=True` is the radio and checkbox items: a 24 x 24
// frame holds the checkmark (Icon/icon-primary, Icon/icon-disabled when disabled), set 6 in from
// the row's left and 6 before the label, so a row without the mark takes 36 on its left (6 + 24 + 6,
// Core's `Menu/Submenu/Selection/Padding left`): the `inset` prop of DropdownMenuItem. Core draws
// no mark on an unselected row, so the frame is empty there and the label does not move. Core's
// subtitle, submenu, profile item and quick actions have no part here. Core draws the menu over its trigger from the anchored corner; Radix places
// it 8px off the trigger's side instead. The snapshot has no Elevation token, so the shadow is Neon's.
// It opens in Core's 240ms, fading and scaling up from 0.96, and leaves in 150ms the same way; under
// reduced motion it only fades.
function DropdownMenu(props: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuTrigger(props: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return <DropdownMenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

function DropdownMenuGroup(props: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

function DropdownMenuContent({ className, sideOffset = 8, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        className={cn(
          "z-50 max-h-(--radix-dropdown-menu-content-available-height) w-[238px] origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-lg bg-popover py-2.5 text-popover-foreground shadow-[0_8px_24px_rgba(0,0,0,0.12)]",
          "data-[state=open]:animate-in data-[state=open]:animation-duration-240 data-[state=open]:ease-[cubic-bezier(0,0,0.38,0.9)] data-[state=open]:fade-in-0 data-[state=open]:zoom-in-96 data-[state=closed]:animate-out data-[state=closed]:animation-duration-150 data-[state=closed]:ease-[cubic-bezier(0.2,0,1,0.9)] data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-96",
          "motion-reduce:data-[state=open]:animation-duration-110 motion-reduce:data-[state=open]:zoom-in-100 motion-reduce:data-[state=closed]:animation-duration-110 motion-reduce:data-[state=closed]:zoom-out-100",
          className
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

const itemClass = cn(
  "relative mx-4 flex min-h-12 cursor-default items-center gap-2 rounded-full py-3 pr-2 pl-1.5 text-body text-foreground outline-2 -outline-offset-1 outline-transparent transition-colors duration-70 select-none [&_svg]:pointer-events-none [&_svg]:mx-1 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  // Radix highlights a row for a pointer and for the keyboard alike, and :focus-visible holds for
  // both (it focuses the menu from script). So the pointer's fill is drawn where the row is
  // hovered and the keyboard's stroke where it is not.
  "data-[highlighted]:not-hover:outline-ring data-[highlighted]:hover:bg-layer-hover data-[highlighted]:active:bg-layer-active",
  "data-[disabled]:pointer-events-none data-[disabled]:text-disabled-foreground not-data-[disabled]:data-[variant=destructive]:text-negative"
)

function DropdownMenuItem({
  className,
  variant = "default",
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & { variant?: "default" | "destructive"; inset?: boolean }) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-variant={variant}
      data-inset={inset ? "" : undefined}
      className={cn(itemClass, inset && "pl-9", className)}
      {...props}
    />
  )
}

// A selection row's mark sits in Core's 24px Frame, 6 from the row's left; Radix draws the
// indicator only while the row is checked, so the frame is empty otherwise and pl-9 holds the label.
const selectionItemClass = cn(itemClass, "group/selection-item pl-9")

function DropdownMenuSelectionMark() {
  return (
    <span data-slot="dropdown-menu-item-indicator" className="pointer-events-none absolute left-1.5 flex size-6 items-center justify-center text-icon group-data-[disabled]/selection-item:text-icon-disabled">
      <DropdownMenuPrimitive.ItemIndicator>
        <CheckIcon className="mx-0! size-5" aria-hidden="true" />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
  )
}

function DropdownMenuCheckboxItem({ className, children, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>) {
  return (
    <DropdownMenuPrimitive.CheckboxItem data-slot="dropdown-menu-checkbox-item" className={cn(selectionItemClass, className)} {...props}>
      <DropdownMenuSelectionMark />
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup(props: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return <DropdownMenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />
}

function DropdownMenuRadioItem({ className, children, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem>) {
  return (
    <DropdownMenuPrimitive.RadioItem data-slot="dropdown-menu-radio-item" className={cn(selectionItemClass, className)} {...props}>
      <DropdownMenuSelectionMark />
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

function DropdownMenuLabel({ className, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Label>) {
  return <DropdownMenuPrimitive.Label data-slot="dropdown-menu-label" className={cn("mx-4 truncate pt-1 pr-2 pb-2 pl-1.5 text-caption text-muted-foreground", className)} {...props} />
}

function DropdownMenuSeparator({ className, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return <DropdownMenuPrimitive.Separator data-slot="dropdown-menu-separator" className={cn("mx-6 my-2.5 h-px bg-border", className)} {...props} />
}

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
}
