// holdings-list: every fund in the portfolio, two columns at every width. Rows here are for
// reading; when a row opens the fund, make it Neon's ListRow instead.
import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Tag } from "@/components/ui/tag"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import type { Option } from "./options"
import { ASSET, Failed, NoFunds, Section, SkeletonRows, Swatch, baht, change, percent, tone, type Asset, type StateProps } from "./parts"

const TAX = ["SSF", "RMF", "ThaiESG", "ThaiESGX"] as const
export type Holding = { code: string; asset: Asset; kind: string; weight: number; value: number; amount: number; percent: number; tax?: (typeof TAX)[number] }
export type HoldingsListProps = StateProps & { holdings: Holding[]; filter?: Option<"holdings-list", "filter">; tag?: Option<"holdings-list", "tag">; onStart?: () => void }

const ALL = "all"
export function HoldingsList({ holdings, filter = "none", tag = "none", state = "ready", asOf, onRetry, onStart }: HoldingsListProps) {
  const [picked, setPicked] = useState(ALL), filters = useRef<HTMLDivElement>(null), title = "กองทุนในพอร์ต"
  if (state === "empty") return <NoFunds onStart={onStart} />
  if (state === "error") return <Section title={title}><Failed onRetry={onRetry} /></Section>
  if (state === "loading") return <Section title={title}><SkeletonRows rows={5} /></Section>
  if (!holdings.length) return <NoFunds onStart={onStart} />
  const sorted = [...holdings].sort((a, b) => b.value - a.value || (a.code < b.code ? -1 : 1))
  const choices = filter === "tax" ? TAX.map((t) => [t, t]) : filter === "asset" ? [...new Set(sorted.map((h) => h.asset))].map((a) => [a, ASSET[a]]) : []
  const rows = picked === ALL ? sorted : sorted.filter((h) => (filter === "tax" ? h.tax : h.asset) === picked)
  const all = () => { setPicked(ALL); filters.current?.querySelector<HTMLElement>("button")?.focus() }
  return (
    <Section title={title} asOf={state === "stale" && asOf}>
      {/* The scroller's padding leaves room for each tag's 48px target. */}
      {filter !== "none" && (
        <div ref={filters} className="overflow-x-auto px-4 py-2 [scrollbar-width:none]">
          <ToggleGroup type="single" className="w-max flex-nowrap" aria-label="กรองกองทุน" value={picked} onValueChange={(v) => v && setPicked(v)}>
            {[[ALL, "ทั้งหมด"], ...choices].map(([v, label]) => <ToggleGroupItem key={v} value={v} className="section-target">{label}</ToggleGroupItem>)}
          </ToggleGroup>
        </div>
      )}
      {rows.length ? (
        <ul className="px-4">{rows.map((h) => (
          <li key={h.code} className="flex gap-2 border-b border-border py-3.5 last:border-0">
            <span className="flex h-6 items-center"><Swatch asset={h.asset} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-headline [overflow-wrap:anywhere]">{h.code}</span>
              <span className="block text-legal text-muted-foreground">{h.kind} · {percent(h.weight)}</span>
              {tag === "tax" && h.tax && <Tag className="mt-1">{h.tax}</Tag>}
            </span>
            <span className="shrink-0 text-right whitespace-nowrap tabular-nums">
              <span className="block text-body">{baht(h.value)}</span>
              <span className={`block text-legal ${tone(h.amount)}`}>{change(h.amount, h.percent)}</span>
            </span>
          </li>
        ))}</ul>
      ) : (
        <div className="flex flex-col items-center gap-2 px-4 py-6 text-center"><p role="status" className="text-headline">ไม่มีกองทุนในกลุ่มนี้</p><Button type="button" variant="secondary" size="sm" className="section-target my-1.5" onClick={all}>ดูทั้งหมด</Button></div>
      )}
    </Section>
  )
}
