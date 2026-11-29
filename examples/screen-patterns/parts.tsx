import { useEffect, useRef, useState, type ReactNode } from "react"
import { Check, X } from "lucide-react"
import { RadioGroupItem } from "@/components/ui/radio-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

/** Figures in one band, split by hairlines; each may carry its criterion under it. */
export function Band({ items, cols }: { items: { label: string; value: ReactNode; note?: ReactNode }[]; cols: 3 | 4 }) {
  return (
    <dl className={cn("grid grid-cols-2 gap-px overflow-hidden bg-border", cols === 4 ? "@min-[560px]:grid-cols-4" : "@min-[560px]:grid-cols-3")}>
      {items.map((f, i) => (
        <div key={f.label} className={cn("flex flex-col gap-1 bg-background px-4 py-4", cols === 3 && i === 2 && "@max-[559px]:col-span-2")}>
          <dt className="text-legal text-muted-foreground">{f.label}</dt><dd className="text-title4 tabular-nums">{f.value}</dd>
          {f.note && <dd className="text-legal text-muted-foreground">{f.note}</dd>}
        </div>
      ))}
    </dl>
  )
}

/** The page of a focused flow: scrolling content, then Core's Button dock. Under 600 the dock is Two;
 *  from 600 it is Split: `start` at the leading end, `back` and the primary at the trailing end. */
export function Flow({ children, start, back, primary, above }: { children: ReactNode; start?: ReactNode; back?: ReactNode; primary: ReactNode; above?: ReactNode }) {
  const [under, setUnder] = useState(false), end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setUnder(!e.isIntersecting), { rootMargin: "0px 0px -88px 0px" })
    if (end.current) o.observe(end.current)
    return () => o.disconnect()
  }, [])
  return (
    <div className="@container flex min-h-full flex-col">
      <div className="flex flex-1 flex-col pb-6">{children}<div ref={end} className="h-px" /></div>
      <div className={cn("sticky bottom-0 z-10 flex flex-col gap-3 border-t bg-background p-4", under ? "border-border" : "border-transparent")}>
        {above}
        <div className="flex gap-2 *:flex-1 @min-[600px]:gap-4 @min-[600px]:*:flex-none">
          {start && <span className="hidden *:w-full @min-[600px]:me-auto @min-[600px]:flex">{start}</span>}
          {!start && <span className="hidden flex-1! @min-[600px]:block" />}
          {back}{primary}
        </div>
      </div>
    </div>
  )
}

/** A heading, at most one line under it, at most one control at its end. */
export function Head({ title, note, end, id, level: H = "h2" }: { title: string; note?: ReactNode; end?: ReactNode; id?: string; level?: "h2" | "h3" }) {
  return <div className="flex items-start justify-between gap-4"><div className="min-w-0"><H id={id} className="text-title4">{title}</H>{note && <p className="text-body text-muted-foreground">{note}</p>}</div>{end && <div className="shrink-0">{end}</div>}</div>
}

/** Core's Tile, Selection, with a Radio: an option that needs a sentence to choose by. */
export function RadioTile({ value, title, note, end, disabled, children }: { value: string; title: ReactNode; note?: ReactNode; end?: ReactNode; disabled?: boolean; children?: ReactNode }) {
  return (
    <label className={cn("flex items-start gap-3 rounded-xl border border-border bg-card p-4 outline-2 -outline-offset-2 outline-transparent transition-colors has-data-[state=checked]:outline-foreground", disabled ? "text-disabled-foreground" : "cursor-pointer hover:bg-layer-hover")}>
      <span className="min-w-0 flex-1"><span className="flex justify-between gap-3 text-headline"><span>{title}</span>{end && <span className="shrink-0 tabular-nums">{end}</span>}</span>{note && <span className={cn("block text-legal", !disabled && "text-muted-foreground")}>{note}</span>}{children}</span>
      <RadioGroupItem value={value} disabled={disabled} className="mt-0.5" />
    </label>
  )
}

/** One pick of a few short values. */
export function Chips({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return <ToggleGroup type="single" size="lg" aria-label={label} value={value} onValueChange={(v) => v && onChange(v)} className="flex-wrap">{options.map(([v, l]) => <ToggleGroupItem key={v} value={v} className="min-w-14 tabular-nums">{l}</ToggleGroupItem>)}</ToggleGroup>
}

/** Core's Progress steps, Horizontal. Not interactive: the dock moves between steps. */
export function Steps({ steps, at, className }: { steps: string[]; at: number; className?: string }) {
  return (
    <ol className={cn("flex", className)}>
      {steps.map((s, i) => (
        <li key={s} aria-current={i === at ? "step" : undefined} className="relative flex min-w-0 flex-1 flex-col items-center gap-2 text-center">
          {i > 0 && <span aria-hidden className={cn("absolute top-[15px] right-[calc(50%+20px)] left-[calc(-50%+20px)] h-0.5", i <= at ? "bg-foreground" : "bg-border")} />}
          <span aria-hidden className={cn("flex size-8 items-center justify-center rounded-full text-label2 tabular-nums", i <= at ? "bg-primary text-primary-foreground" : "bg-track text-muted-foreground")}>{i < at ? <Check className="size-4" /> : i + 1}</span>
          <span className={cn("text-legal", i === at ? "font-semibold" : "text-muted-foreground")}>{s}{i < at && <span className="sr-only"> เสร็จแล้ว</span>}</span>
        </li>
      ))}
    </ol>
  )
}

/** A value the reader added, which its own button removes. */
export function Removable({ children, onRemove, name }: { children: ReactNode; onRemove: () => void; name: string }) {
  return <span className="inline-flex min-h-8 items-center rounded-md bg-selection-tag ps-2 text-label2 text-selection-tag-foreground">{children}<button type="button" aria-label={`ลบ ${name}`} onClick={onRemove} className="flex size-8 items-center justify-center rounded-md outline-2 -outline-offset-2 outline-transparent hover:bg-selection-tag-hover focus-visible:outline-ring"><X aria-hidden className="size-4" /></button></span>
}

/** A label over or beside its figure, on one line each. */
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return <dl className="flex flex-col gap-2 text-body">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-muted-foreground">{k}</dt><dd className="text-right tabular-nums">{v}</dd></div>)}</dl>
}
