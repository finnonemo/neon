// What the sections share: how figures read, the Section heading, the failed and empty states,
// and the swatch that ties an asset to its color. Core has a Section heading, an Empty state and
// a Value; the registry does not yet, so they are drawn here.
import { useId, type ReactNode } from "react"
import { Inbox } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import "./sections.css"

/** A section's state comes from its data, never from an option. */
export type State = "ready" | "loading" | "empty" | "error" | "stale"
export type StateProps = { state?: State; /** The date of the data, shown when it is stale. */ asOf?: string; onRetry?: () => void }

export type Asset = "equity" | "fixed-income" | "gold" | "cash" | "other"
export const ASSET: Record<Asset, string> = { equity: "หุ้น", "fixed-income": "ตราสารหนี้", gold: "ทองคำ", cash: "เงินสด", other: "อื่นๆ" }
export const assetColor = (a: Asset) => `var(--asset-${a})`

const two = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
/** `412,380.50 ฿`; a value that is not known is `-- ฿`, never zero. */
export const baht = (n: number | null) => `${n === null ? "--" : two(n)} ฿`
const sign = (n: number) => (n > 0 ? "+" : n < 0 ? "-" : "")
/** `+2,046.80 ฿ (0.50%)`: the sign is on the amount, so the percent in brackets has none. */
export const change = (amount: number, percent: number) => `${sign(amount)}${two(Math.abs(amount))} ฿ (${two(Math.abs(percent))}%)`
export const signedPercent = (n: number) => `${sign(n)}${two(Math.abs(n))}%`
export const percent = (n: number) => `${two(n)}%`
export const tone = (n: number) => (n > 0 ? "text-positive" : n < 0 ? "text-negative" : "text-foreground")

export const Swatch = ({ asset }: { asset: Asset }) => <span aria-hidden className="size-3 shrink-0" style={{ background: assetColor(asset) }} />

/** Core's Section heading, Secondary, over the section's content; the gutter is inside. */
export function Section({ title, hideTitle, asOf, children }: { title: string; /** For a section the page's own title already names. */ hideTitle?: boolean; asOf?: string | false; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className={hideTitle ? "sr-only" : "px-4 pb-2 text-title3 font-semibold"}>{title}</h2>
      {asOf && <AsOf date={asOf} className="px-4 pb-2" />}
      {children}
    </section>
  )
}

export const AsOf = ({ date, className = "" }: { date: string; className?: string }) => <p className={`text-legal text-muted-foreground ${className}`}>ข้อมูล ณ {date}</p>

// The room above and below the Small button is for its 48px target.
export const Retry = ({ onRetry }: { onRetry?: () => void }) => <Button type="button" variant="secondary" size="sm" className="section-target my-1.5" onClick={onRetry}>ลองอีกครั้ง</Button>

/** A section that failed says so in its own place; it never reads as empty or zero. */
export const Failed = ({ onRetry }: { onRetry?: () => void }) => (
  <div className="flex flex-col items-center gap-2 px-4 py-6 text-center"><p className="text-headline">โหลดข้อมูลไม่สำเร็จ</p><Retry onRetry={onRetry} /></div>
)

/** Core's Empty state, Medium: it takes the whole section's place, heading and filter included. */
export function NoFunds({ onStart }: { onStart?: () => void }) {
  return (
    <section aria-label="กองทุนในพอร์ต" className="flex flex-col items-center gap-3 p-6 text-center">
      <Inbox aria-hidden className="size-12" strokeWidth={1.5} />
      <div className="flex flex-col gap-2"><p className="text-headline font-semibold">ยังไม่มีกองทุนในพอร์ต</p><p className="text-label2">เริ่มลงทุนเพื่อสร้างพอร์ตของคุณ</p></div>
      <Button type="button" variant="secondary" size="sm" className="section-target my-1.5" onClick={onStart}>เริ่มลงทุน</Button>
    </section>
  )
}

/** Rows in the shape of the list they stand for: two lines, 73px with the divider. */
export function SkeletonRows({ rows }: { rows: number }) {
  return (
    <div aria-hidden className="px-4">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex h-[73px] items-center justify-between border-b border-border last:border-0">
          <div className="flex flex-col gap-3"><Skeleton className={["h-4 w-32", "h-4 w-24", "h-4 w-28"][i % 3]} /><Skeleton className="h-3 w-20" /></div>
          <div className="flex flex-col items-end gap-3"><Skeleton className="h-4 w-28" /><Skeleton className="h-3 w-32" /></div>
        </div>
      ))}
    </div>
  )
}
