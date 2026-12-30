import * as React from "react"
import { AlertDialog as AlertDialogPrimitive } from "radix-ui"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Core's Alert at iOS=False (core/components/alert.md): a card centered at every width, never
// full screen, padded 16 on Layer/layer-01 with 16px corners over the Miscellaneous/overlay
// scrim. It is 300px wide: Core's two side-by-side buttons at 130, the 8 between them and the
// padding. The Headline title and the Body message, both Text/text-primary
// and left aligned, sit 10px apart in padding of 8, 8, 24, 8. The actions are Core's Button dock
// side by side: Medium Buttons 8px apart, each half the row, the cancel Core's Tertiary before
// the Primary. Two labels that do not fit side by side stack, the Primary above the cancel.
// Focus opens on the first field, else on the action, or on the cancel when the action is
// destructive. Radix keeps it open on a scrim click, closes it on Escape and returns focus to the
// trigger. The snapshot has no Elevation token, so the shadow is Neon's.
// The card opens in Core's 240ms, fading and scaling up from 0.96, and leaves in 150ms the same way; under
// reduced motion it only fades.
function AlertDialog(props: React.ComponentProps<typeof AlertDialogPrimitive.Root>) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
}

function AlertDialogTrigger(props: React.ComponentProps<typeof AlertDialogPrimitive.Trigger>) {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
}

function AlertDialogPortal(props: React.ComponentProps<typeof AlertDialogPrimitive.Portal>) {
  return <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
}

function AlertDialogOverlay({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Overlay>) {
  return (
    <AlertDialogPrimitive.Overlay
      data-slot="alert-dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-overlay data-[state=open]:animate-in data-[state=open]:animation-duration-700 data-[state=open]:ease-[cubic-bezier(0,0,0.38,0.9)] data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:animation-duration-150 data-[state=closed]:ease-[cubic-bezier(0.2,0,1,0.9)] data-[state=closed]:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

// Radix opens on the cancel; it leaves focus alone once the event is prevented.
function focusFirst(event: Event) {
  const alert = event.currentTarget as HTMLElement
  const target =
    // Radix puts an aria-hidden input behind each checkbox, radio, switch and select in a form.
    alert.querySelector<HTMLElement>(":is(input:not([type=hidden]), textarea, select):enabled:not([aria-hidden=true])") ??
    alert.querySelector<HTMLElement>("[data-slot=alert-dialog-action]:enabled:not([data-variant=destructive])")
  if (!target) return
  event.preventDefault()
  target.focus()
}

function AlertDialogContent({ className, onOpenAutoFocus, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Content>) {
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100svh-2rem)] w-[300px] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-xl bg-popover p-4 text-popover-foreground shadow-[0_8px_24px_rgba(0,0,0,0.12)] outline-none",
          "data-[state=open]:animate-in data-[state=open]:animation-duration-240 data-[state=open]:ease-[cubic-bezier(0,0,0.38,0.9)] data-[state=open]:fade-in-0 data-[state=open]:zoom-in-96 data-[state=closed]:animate-out data-[state=closed]:animation-duration-150 data-[state=closed]:ease-[cubic-bezier(0.2,0,1,0.9)] data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-96",
          "motion-reduce:data-[state=open]:animation-duration-110 motion-reduce:data-[state=open]:zoom-in-100 motion-reduce:data-[state=closed]:animation-duration-110 motion-reduce:data-[state=closed]:zoom-out-100",
          className
        )}
        onOpenAutoFocus={(event) => {
          onOpenAutoFocus?.(event)
          if (!event.defaultPrevented) focusFirst(event)
        }}
        {...props}
      />
    </AlertDialogPortal>
  )
}

function AlertDialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-dialog-header" className={cn("flex flex-col gap-2.5 px-2 pt-2 pb-6 text-left", className)} {...props} />
}

function AlertDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-dialog-footer" className={cn("flex flex-wrap-reverse gap-2", className)} {...props} />
}

function AlertDialogTitle({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return <AlertDialogPrimitive.Title data-slot="alert-dialog-title" className={cn("w-full text-headline text-foreground", className)} {...props} />
}

function AlertDialogDescription({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return <AlertDialogPrimitive.Description data-slot="alert-dialog-description" className={cn("w-full text-body text-foreground", className)} {...props} />
}

// Each action takes half the row; one whose label needs more takes a row of its own, and wraps past that.
const action = "min-h-12 min-w-fit flex-1 basis-[calc(50%-0.25rem)]"

function AlertDialogAction({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Action> & Pick<React.ComponentProps<typeof Button>, "variant">) {
  return (
    <Button variant={variant} size="md" className={cn(action, className)} asChild>
      <AlertDialogPrimitive.Action data-slot="alert-dialog-action" {...props} />
    </Button>
  )
}

function AlertDialogCancel({
  className,
  variant = "ghost",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Cancel> & Pick<React.ComponentProps<typeof Button>, "variant">) {
  return (
    <Button variant={variant} size="md" className={cn(action, className)} asChild>
      <AlertDialogPrimitive.Cancel data-slot="alert-dialog-cancel" {...props} />
    </Button>
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
}
