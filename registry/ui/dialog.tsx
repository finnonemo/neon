import * as React from "react"
import { XIcon } from "lucide-react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Core has one modal, so the dialog follows Core's Alert at iOS=False (core/components/alert.md,
// ADR 0009) where it can: Layer/layer-01 with 16px corners over the Miscellaneous/overlay scrim, a
// Headline title and Body text in Text/text-primary. An Alert is a 300px card for one question;
// a dialog holds more, so its size is Neon's: full screen below 768px, from there 612px wide.
// The header, which centers the title beside a close button (grey and 48px, as on
// Core's sheet), and the footer, which stacks its
// buttons full width on phones (the last one on top) and lines them up at the right from 768px,
// are Neon's too. Radix hides the rest of the page and returns focus on close. The snapshot has
// no Elevation token, so the shadow is Neon's.
// The dialog opens in Core's 240ms, fading and scaling up from 0.96, and leaves in 150ms the same way; under
// reduced motion it only fades.
function Dialog(props: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger(props: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogClose(props: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-overlay data-[state=open]:animate-in data-[state=open]:animation-duration-700 data-[state=open]:ease-[cubic-bezier(0,0,0.38,0.9)] data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:animation-duration-150 data-[state=closed]:ease-[cubic-bezier(0.2,0,1,0.9)] data-[state=closed]:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({ className, children, ...props }: React.ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          "fixed inset-0 z-50 flex flex-col bg-popover text-popover-foreground shadow-[0_8px_24px_rgba(0,0,0,0.12)] outline-none",
          "md:inset-auto md:top-1/2 md:left-1/2 md:max-h-[calc(100svh-4rem)] md:w-[612px] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-xl",
          "data-[state=open]:animate-in data-[state=open]:animation-duration-240 data-[state=open]:ease-[cubic-bezier(0,0,0.38,0.9)] data-[state=open]:fade-in-0 data-[state=open]:zoom-in-96 data-[state=closed]:animate-out data-[state=closed]:animation-duration-150 data-[state=closed]:ease-[cubic-bezier(0.2,0,1,0.9)] data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-96",
          "motion-reduce:data-[state=open]:animation-duration-110 motion-reduce:data-[state=open]:zoom-in-100 motion-reduce:data-[state=closed]:animation-duration-110 motion-reduce:data-[state=closed]:zoom-out-100",
          className
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

function DialogHeader({
  className,
  children,
  closeLabel = "Close",
  ...props
}: React.ComponentProps<"div"> & { closeLabel?: string }) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("grid grid-cols-[3rem_1fr_3rem] items-center gap-4 border-b border-border px-6 py-3", className)}
      {...props}
    >
      <div className="col-start-2 flex flex-col gap-1 text-center">{children}</div>
      <DialogPrimitive.Close asChild>
        <Button variant="secondary" size="icon" aria-label={closeLabel} className="size-12">
          <XIcon />
        </Button>
      </DialogPrimitive.Close>
    </div>
  )
}

function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-body" className={cn("flex-1 overflow-y-auto p-6 text-body text-foreground", className)} {...props} />
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-col-reverse gap-4 border-t border-border px-6 py-4 md:flex-row md:justify-end", className)}
      {...props}
    />
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title data-slot="dialog-title" className={cn("text-headline text-foreground", className)} {...props} />
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description data-slot="dialog-description" className={cn("text-body text-foreground", className)} {...props} />
}

export { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger }
