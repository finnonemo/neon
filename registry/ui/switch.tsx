import * as React from "react"
import { Switch as SwitchPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// Core's Toggle (Style=Toggle only): a 48x24 pill track with 3px of padding round an 18px thumb
// that slides 24px when on. The track is Miscellaneous/toggle-off, and Layer/layer-selected-inverse
// when on; the thumb is Icon/icon-inverse. Disabled takes Core's disabled tokens with no
// opacity: the track Button/button-disabled, on or off, and the thumb icon-on-color-disabled; a
// Label beside the switch follows it (peer-disabled). Keyboard focus shows Core's Toggle Focus
// ring: Focus/focus 2px wide with a 2px gap round the track. Core's Toggle has no invalid state:
// aria-invalid draws the same outline in the invalid role. Radix sets data-state, which
// radix-nova's data-checked: classes never match. A press counts in Core's 48px target, and under
// reduced motion the thumb jumps.
function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer relative after:absolute after:-inset-y-3 after:inset-x-0 inline-flex h-6 w-12 shrink-0 items-center rounded-full bg-switch-off p-[3px] transition-[background-color,outline-color] data-[state=checked]:bg-switch-on",
        "aria-invalid:outline-2 aria-invalid:outline-offset-2 aria-invalid:outline-invalid",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:focus-visible:outline-ring",
        "disabled:cursor-not-allowed disabled:bg-button-disabled data-[state=checked]:disabled:bg-button-disabled disabled:aria-invalid:outline-0",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-4.5 rounded-full bg-switch-thumb transition-transform motion-reduce:transition-none data-[disabled]:bg-switch-thumb-disabled data-[state=checked]:translate-x-6"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
