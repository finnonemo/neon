// The screen-patterns example (README.md beside this file): four approved patterns
// from skills/neon-audit/references/screen-patterns.md, built from Neon registry
// items in the starter's layouts. ?p= picks one: P2 stepped form, P5 filtered list
// and its record (P7), P6 work queue, P12 browsing. All content is synthetic.
import { P2 } from "./P2"
import { P5 } from "./P5"
import { P6 } from "./P6"
import { P12 } from "./P12"

const screens = { P2, P5, P6, P12 }

export function ScreenPatterns() {
  const p = new URLSearchParams(location.search).get("p") ?? "P5"
  const Screen = screens[p as keyof typeof screens] ?? P5
  // The base's AppRoot renders the one Toaster their toasts use.
  return <Screen />
}
