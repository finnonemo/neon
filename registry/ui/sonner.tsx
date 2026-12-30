import * as React from "react"
import { XIcon } from "lucide-react"
import { toast, Toaster as Sonner, useSonner, type ToasterProps } from "sonner"

// Core's Snackbar (core/components/snackbar.md): a Container on Background/background-inverse at
// least 56px tall with 16px corners, padded 16 at its sides, its text in Text/text-inverse padded
// 16 above and below. A status icon is Core's Medium glyph, drawn 18px in a 24px box that stays by
// the first line, 16px from the text, in Icon/icon-inverse.
// The action and cancel buttons are Core's Button, Tertiary Inverse at Medium: 48px, padded 24,
// Hover Button/button-tertiary-inverse-hover, focus Focus/focus-inverse; beside one the Container
// pads 4 at its end. Core's text is Callout, which no type role holds: the title stays Headline.
// Core has one text, so a description is Neon's own, in label2.
// A toast with no action leaves after 3 seconds for one line, 5 for two and 7 for more; one with an
// action stays until it is used or closed, and has Core's Close, an Icon button, after it. A toast's
// own duration or closeButton wins, and so does the Toaster's. Loading is Core's 24px ring and has no timer.
// One toast shows at a time. Sonner has no queue: a new toast covers the one before it.
// Core places it at the top, never the bottom: up to 600px wide it is flush under the status bar
// (the top of the page, below a device's safe area) and 8px from each side; past 600px it is
// centered 16px from the top edge at sonner's 356px, inside Core's 320 to 540.
// The base's AppRoot renders the one Toaster and passes its color scheme as theme, so no theme
// provider is needed; call toast() from "sonner" anywhere. Core sets the Snackbar 16px below a
// Navigation bar, and lets desktop web alone move it, one position for the whole app: an app
// with a bar at the top passes offset, and one that moves it passes position, both in AppRoot.
const button =
  "inline-flex min-h-12 shrink-0 items-center justify-center rounded-full text-button-md text-inverse-foreground transition-colors hover:bg-button-tertiary-inverse-hover focus-visible:bg-button-tertiary-inverse-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring-inverse active:bg-button-tertiary-inverse-active"

const again = { success: toast.success, info: toast.info, warning: toast.warning, error: toast.error }

// Gives each toast Core's time on screen and Close, by updating it once it is drawn and its lines can be counted.
function useCoreTiming({ id, duration, closeButton, toastOptions }: ToasterProps) {
  const { toasts } = useSonner()
  const enabled = duration === undefined && toastOptions?.duration === undefined
  const ownClose = closeButton !== undefined || toastOptions?.closeButton !== undefined
  const given = React.useRef(new Map<string | number, number>())
  React.useLayoutEffect(() => {
    if (!enabled) return
    toasts.filter((item) => item.toasterId === id).forEach((item, index) => {
      if (item.type === "loading" || item.jsx) return
      if (item.duration !== undefined && item.duration !== given.current.get(item.id)) return
      const content = index === 0 ? document.querySelector("[data-sonner-toast][data-front=true] [data-content]") : null
      if (!item.action && !content) return
      const lines = content ? Math.round((content.clientHeight - 32) / 24) : 1
      const duration = item.action ? Infinity : lines > 2 ? 7000 : lines > 1 ? 5000 : 3000
      if (item.duration === duration) return
      given.current.set(item.id, duration)
      const update = again[item.type as keyof typeof again] ?? toast
      update(item.title, { id: item.id, duration, closeButton: item.closeButton ?? (item.action && !ownClose ? true : undefined), dismissible: item.dismissible })
    })
  }, [toasts, id, enabled, ownClose])
}

function Toaster(props: ToasterProps) {
  useCoreTiming(props)
  return (
    <Sonner
      visibleToasts={1}
      icons={{
        close: <XIcon aria-hidden="true" className="size-5" />,
        loading: <span className="block size-6 animate-spin rounded-full border-[3px] border-current/25 border-t-current motion-reduce:animate-none" />,
      }}
      position="top-center"
      offset={16}
      mobileOffset={{ top: "env(safe-area-inset-top, 0px)", right: 8, left: 8 }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: "flex min-h-14 w-(--width) items-center gap-2 rounded-xl bg-inverse px-4 text-inverse-foreground shadow-[0_8px_24px_rgba(0,0,0,0.12)] has-[[data-button]]:pr-1",
          icon: "mt-4 mr-2 flex size-6 shrink-0 items-center justify-center self-start [&_svg]:size-4.5",
          content: "flex min-w-0 flex-1 flex-col py-4",
          title: "text-headline",
          description: "text-label2",
          loader: "static! transform-none! data-[visible=false]:hidden",
          // sonner gives its close button a fill of its own in the dark themes.
          closeButton: `${button} order-last -ml-2 w-12 bg-transparent! text-inverse-foreground! hover:bg-button-tertiary-inverse-hover! focus-visible:bg-button-tertiary-inverse-hover! active:bg-button-tertiary-inverse-active!`,
          actionButton: `${button} px-6 py-3`,
          cancelButton: `${button} px-6 py-3`,
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
