// Core's chart parts the registry does not have: the frame every chart shares (read-out, plot,
// axes and a scrubber for pointer and keyboard), the Allocation bar and the Donut. Dashes are 4
// on, 4 off with round caps, as Core's charts are drawn.
import { useState, type ReactNode } from "react"
import { ASSET, assetColor, percent, type Asset } from "./parts"

export const W = 1000, H = 160
export type Read = { date: string; value: string; /** Where the dot sits, 0 to 160 from the top. */ y: number }
const pt = (i: number, n: number) => (n > 1 ? (i / (n - 1)) * W : 0)
export const points = (ys: number[]) => ys.map((y, i) => `${pt(i, ys.length).toFixed(1)},${y.toFixed(1)}`)
export const Line = ({ ys, color }: { ys: number[]; color: string }) => <polyline fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" points={points(ys).join(" ")} />
export const Band = ({ top, bottom, color }: { top: number[]; bottom: number[]; color: string }) => <polygon fill={color} points={[...points(top), ...points(bottom).reverse()].join(" ")} />

export function Grid() {
  return (
    <>
      {[1, H / 2].map((y) => <line key={y} x1={0} x2={W} y1={y} y2={y} stroke="var(--chart-gridline)" strokeWidth={2} strokeLinecap="round" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />)}
      <line x1={0} x2={W} y1={H - 0.5} y2={H - 0.5} stroke="var(--chart-axis)" vectorEffect="non-scaling-stroke" />
    </>
  )
}

export const Plot = ({ children }: { children: ReactNode }) => <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full">{children}</svg>
export const XAxis = ({ labels }: { labels: string[] }) => <div aria-hidden className="flex justify-between pt-1 text-legal text-muted-foreground">{labels.map((l, i) => <span key={i}>{l}</span>)}</div>

/** The plot is a slider over its points: point at it, or use the arrows, Home and End. Letting go
 *  restores `rest`. Scrolling the page with a finger on the plot still works. */
export function Frame({ label, reads, rest, x, y, dot, overlay, children }: { label: string; reads: Read[]; rest?: Read; x: string[]; y?: string[]; dot: string; overlay?: ReactNode; children: ReactNode }) {
  const [at, setAt] = useState<number | null>(null), last = reads.length - 1
  const now = Math.min(at ?? last, last), shown = at === null ? rest : reads[now]
  const read = (i: number) => setAt(Math.max(0, Math.min(last, i)))
  const point = (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(); read(Math.round(((e.clientX - r.left) / r.width) * last)) }
  return (
    <div>
      <p aria-hidden className="mb-3 flex min-h-10 flex-wrap items-center justify-between gap-x-2 tabular-nums">{shown && <><span className="text-legal text-muted-foreground">{shown.date}</span><span className="text-headline font-semibold">{shown.value}</span></>}</p>
      <div className="flex gap-2">
        <div className="min-w-0 flex-1">
          <div role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={last} aria-valuenow={now} aria-valuetext={`${reads[now].date} ${reads[now].value}`}
            onPointerDown={point} onPointerMove={point} onPointerLeave={() => setAt(null)} onPointerCancel={() => setAt(null)} onBlur={() => setAt(null)}
            onPointerUp={(e) => { if (e.pointerType !== "mouse") setAt(null) }}
            onKeyDown={(e) => { const to = { ArrowLeft: now - 1, ArrowRight: now + 1, Home: 0, End: last }[e.key]; if (to !== undefined) { e.preventDefault(); read(to) } }}
            className="relative h-40 w-full touch-pan-y rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">
            <Plot><Grid />{children}</Plot>
            {overlay}
            {at !== null && <>
              <span aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-[var(--chart-gridline)]" style={{ left: `${(now / last) * 100}%` }} />
              <span aria-hidden className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background" style={{ background: dot, left: `clamp(6px, ${(now / last) * 100}%, calc(100% - 6px))`, top: reads[now].y }} />
            </>}
          </div>
          <XAxis labels={x} />
        </div>
        {y && <div aria-hidden className="flex h-40 flex-col justify-between text-right text-legal text-muted-foreground tabular-nums">{y.map((l) => <span key={l}>{l}</span>)}</div>}
      </div>
    </div>
  )
}

export function Legend({ items }: { items: { color: string; label: string; line?: boolean }[] }) {
  return <ul className="flex flex-wrap gap-x-4 gap-y-2 pt-3 text-label2">{items.map((i) => <li key={i.label} className="flex items-center gap-2"><span aria-hidden className={i.line ? "h-0.5 w-3" : "h-2 w-3"} style={{ background: i.color }} />{i.label}</li>)}</ul>
}

export type Share = { asset: Asset; weight: number }
const spoken = (parts: Share[]) => parts.map((p) => `${ASSET[p.asset]} ${percent(p.weight)}`).join(", ")

export function AllocationBar({ parts, loading }: { parts: Share[]; loading?: boolean }) {
  if (!parts.length) return <div aria-hidden className={`h-4 rounded-sm ${loading ? "bg-skeleton motion-safe:animate-pulse" : "bg-[var(--chart-empty)]"}`} />
  return <div role="img" aria-label={spoken(parts)} className="flex h-4 gap-0.5">{parts.map((p) => <span key={p.asset} className="min-w-1 rounded-sm" style={{ flex: `${p.weight} 0 0`, background: assetColor(p.asset) }} />)}</div>
}

const R = 51.6, RING = 2 * Math.PI * R
export function Donut({ parts, label, loading }: { parts: Share[]; label?: string; loading?: boolean }) {
  let from = 0
  return (
    <svg width={120} height={120} viewBox="0 0 120 120" className={loading ? "text-skeleton motion-safe:animate-pulse" : "text-[var(--chart-empty)]"} {...(parts.length ? { role: "img", "aria-label": `${label ? `${label}: ` : ""}${spoken(parts)}` } : { "aria-hidden": true })}>
      <g transform="rotate(-90 60 60)" fill="none" strokeWidth={16.8}>
        {!parts.length && <circle cx={60} cy={60} r={R} stroke="currentColor" />}
        {parts.map((p) => {
          const long = (p.weight / 100) * RING, at = from
          from += long
          return <circle key={p.asset} cx={60} cy={60} r={R} stroke={assetColor(p.asset)} strokeDasharray={`${Math.max(long - 1, 0.5)} ${RING}`} strokeDashoffset={-at} />
        })}
      </g>
    </svg>
  )
}
