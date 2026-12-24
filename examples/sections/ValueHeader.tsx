// value-header: how much there is, first on the page and once per page. It holds the page's one
// primary button. The 56px icon button is Core's Large; Neon's button stops at 40, so it is
// sized here until the registry has it.
import { useLayoutEffect, useRef, useState } from "react"
import { ArrowUpRight, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { Option } from "./options"
import { Retry, baht, change as changeText, tone, type StateProps } from "./parts"

type Action = { label: string; onClick?: () => void }
export type ValueHeaderProps = StateProps & {
  label: string
  value: number
  /** The amount and percent come from the data as they are: this never subtracts two values. */
  delta?: { amount: number; percent: number; period: string }
  primary?: Action
  secondary?: Action
  onCart?: () => void
  actions?: Option<"value-header", "actions">
  change?: Option<"value-header", "change">
}

export function ValueHeader({ label, value, delta, primary = { label: "เติมเงิน" }, secondary, onCart, actions = "one", change = "show", state = "ready", asOf, onRetry }: ValueHeaderProps) {
  const shown = state === "error" ? null : state === "empty" ? 0 : value
  return (
    <section aria-label={label} className="px-4 text-center">
      <p className="text-label2">{label}</p>
      {state === "loading"
        ? <><div className="flex h-12 items-center justify-center"><Skeleton className="h-8 w-55" /></div>{change === "show" && <div className="flex h-6 items-center justify-center"><Skeleton className="h-3.5 w-38" /></div>}</>
        : <Figure text={baht(shown)} />}
      {state === "error" && <><p className="text-label2 text-muted-foreground">โหลดข้อมูลไม่สำเร็จ</p><div className="pt-2"><Retry onRetry={onRetry} /></div></>}
      {change === "show" && delta && (state === "ready" || state === "stale") && (
        <p className="text-label2 tabular-nums"><span className={`whitespace-nowrap ${tone(delta.amount)}`}>{changeText(delta.amount, delta.percent)}</span> <span className="text-muted-foreground">{state === "stale" && asOf ? `ณ ${asOf}` : delta.period}</span></p>
      )}
      {change === "hide" && state === "stale" && asOf && <p className="text-label2 text-muted-foreground">ณ {asOf}</p>}
      {actions !== "none" && <Actions kind={actions} primary={primary} secondary={secondary} onCart={onCart} />}
    </section>
  )
}

/** Core's Large Title, or Title 1 when the value is wider than the section. */
function Figure({ text }: { text: string }) {
  const box = useRef<HTMLParagraphElement>(null), [small, setSmall] = useState(false)
  useLayoutEffect(() => {
    const el = box.current!, fit = () => {
      el.dataset.fit = "large"
      const next = el.scrollWidth > el.clientWidth
      el.dataset.fit = next ? "small" : "large"
      setSmall(next)
    }
    fit()
    document.fonts.ready.then(fit)
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    return () => watch.disconnect()
  }, [text])
  return <p ref={box} data-fit={small ? "small" : "large"} className="section-figure font-semibold whitespace-nowrap tabular-nums">{text}</p>
}

// The rows follow the section's width, not the screen's. A named button is as wide as its label
// needs (182px for the longest here), so two fit side by side from 373px and the cart from 437px.
function Actions({ kind, primary, secondary, onCart }: { kind: "one" | "two" | "two-cart"; primary: Action; secondary?: Action; onCart?: () => void }) {
  const main = <Button type="button" className="w-full" onClick={primary.onClick}>{primary.label}</Button>
  if (kind === "one") return <div className="pt-4">{main}</div>
  if (!secondary) throw new Error(`value-header: actions "${kind}" needs a secondary action with a label.`)
  const cart = kind === "two-cart"
  return (
    <div className="@container pt-4">
      <div className={cart ? "grid grid-cols-[minmax(0,1fr)_56px] gap-2 *:first:col-span-2 @min-[437px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_56px] @min-[437px]:*:first:col-span-1" : "grid gap-2 @min-[373px]:grid-cols-2"}>
        {main}
        <Button type="button" variant="secondary" className="w-full" onClick={secondary.onClick}>{cart && <ArrowUpRight />}{secondary.label}</Button>
        {cart && <Button type="button" variant="secondary" size="icon" className="size-14" aria-label="ตะกร้า" onClick={onCart}><ShoppingCart className="size-6" /></Button>}
      </div>
    </div>
  )
}
