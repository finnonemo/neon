import * as React from "react"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import { Select as SelectPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// Core's Select at Large: Input's 56px field with the value in body type (its prompt in the
// same ink, as Core's is) and a chevron in Icon/icon-primary. Keyboard focus is Core's
// Focus, 3px in Focus/focus inside the field; open is Core's Active, the page background in a
// 3px Border/border-strong stroke with the chevron turned up (select.md: "Active means open,
// Focus means focused and closed"). Invalid and Disabled are Input's.
// The list is Core's Menu, as dropdown-menu draws it, at least as wide as the field: 48px Body rows,
// the chosen one checked in the 24px frame at its left. Picking an option closes it, as in Radix.
// Radix focuses the chosen or first row as the list opens, by a click too, and the browser calls that
// :focus-visible. A list a press opened is marked data-pressed, and draws the ring from the first key on.
let pressed = false

function Select(props: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

function SelectGroup(props: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />
}

function SelectValue(props: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

function SelectTrigger({ className, children, onPointerDown, onKeyDown, ...props }: React.ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(
        "group/select-trigger flex h-14 w-full min-w-0 items-center justify-between gap-4 rounded-md bg-field px-4 text-left text-body text-foreground transition-[background-color,outline-color] select-none hover:bg-field-hover",
        "focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ring",
        "aria-invalid:bg-background aria-invalid:outline-3 aria-invalid:-outline-offset-3 aria-invalid:outline-invalid aria-invalid:hover:bg-background aria-invalid:focus-visible:outline-ring",
        "data-[state=open]:bg-background data-[state=open]:outline-3 data-[state=open]:-outline-offset-3 data-[state=open]:outline-line-strong data-[state=open]:hover:bg-background data-[state=open]:aria-invalid:outline-line-strong",
        "disabled:pointer-events-none disabled:bg-field-disabled disabled:text-disabled-foreground disabled:aria-invalid:bg-field-disabled disabled:aria-invalid:outline-0",
        "*:data-[slot=select-value]:line-clamp-1 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className
      )}
      onPointerDown={(event) => {
        pressed = true
        onPointerDown?.(event)
      }}
      onKeyDown={(event) => {
        pressed = false
        onKeyDown?.(event)
      }}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon className="size-5 text-icon transition-transform group-disabled/select-trigger:text-icon-disabled group-data-[state=open]/select-trigger:rotate-180" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({ className, children, position = "popper", sideOffset = 8, onFocusCapture, onKeyDownCapture, ...props }: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        position={position}
        sideOffset={sideOffset}
        className={cn(
          "group/select-content relative z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-lg bg-popover py-2.5 text-popover-foreground shadow-[0_8px_24px_rgba(0,0,0,0.12)]",
          "data-[state=open]:animate-in data-[state=open]:animation-duration-240 data-[state=open]:ease-[cubic-bezier(0,0,0.38,0.9)] data-[state=open]:fade-in-0 data-[state=open]:zoom-in-96 data-[state=closed]:animate-out data-[state=closed]:animation-duration-150 data-[state=closed]:ease-[cubic-bezier(0.2,0,1,0.9)] data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-96",
          "motion-reduce:data-[state=open]:animation-duration-110 motion-reduce:data-[state=open]:zoom-in-100 motion-reduce:data-[state=closed]:animation-duration-110 motion-reduce:data-[state=closed]:zoom-out-100",
          className
        )}
        onFocusCapture={(event) => {
          if (pressed) event.currentTarget.dataset.pressed = ""
          pressed = false
          onFocusCapture?.(event)
        }}
        onKeyDownCapture={(event) => {
          delete event.currentTarget.dataset.pressed
          onKeyDownCapture?.(event)
        }}
        {...props}
      >
        <SelectPrimitive.Viewport>{children}</SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return <SelectPrimitive.Label data-slot="select-label" className={cn("mx-4 truncate pt-1 pr-2 pb-2 pl-1.5 text-caption text-muted-foreground", className)} {...props} />
}

function SelectItem({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "group/select-item relative mx-4 flex min-h-12 cursor-default items-center rounded-full py-3 pr-2 pl-9 text-body text-foreground outline-2 -outline-offset-1 outline-transparent transition-colors duration-70 select-none",
        "data-[highlighted]:not-hover:outline-ring group-data-pressed/select-content:data-[highlighted]:not-hover:outline-transparent data-[highlighted]:hover:bg-layer-hover data-[highlighted]:active:bg-layer-active data-[disabled]:pointer-events-none data-[disabled]:text-disabled-foreground",
        className
      )}
      {...props}
    >
      <span data-slot="select-item-indicator" className="pointer-events-none absolute left-1.5 flex size-6 items-center justify-center text-icon group-data-[disabled]/select-item:text-icon-disabled">
        <SelectPrimitive.ItemIndicator>
          <CheckIcon className="size-5" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return <SelectPrimitive.Separator data-slot="select-separator" className={cn("mx-6 my-2.5 h-px bg-border", className)} {...props} />
}

export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue }
