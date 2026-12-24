// allocation-summary: what the money is in. A bar over its list, a donut over the same list, or
// two donuts when there is a recommendation to compare with.
import type { Option } from "./options"
import { AllocationBar, Donut, type Share } from "./charts"
import { ASSET, Failed, Section, Swatch, percent, type StateProps } from "./parts"

/** Percents to two places that add up to 100.00: the largest remainders take the difference. */
export function toHundred(parts: Share[]): Share[] {
  const total = parts.reduce((sum, p) => sum + p.weight, 0)
  if (!total) return []
  const exact = parts.map((p) => (p.weight / total) * 10000), cents = exact.map(Math.floor)
  const byRemainder = exact.map((e, i) => [e - cents[i], i]).sort((a, b) => b[0] - a[0])
  for (let k = 0, left = 10000 - cents.reduce((a, b) => a + b, 0); k < left; k++) cents[byRemainder[k][1]]++
  return parts.map((p, i) => ({ asset: p.asset, weight: cents[i] / 100 }))
}

export type AllocationSummaryProps = StateProps & { parts: Share[]; /** Only with `compare`. */ recommended?: Share[]; type?: Option<"allocation-summary", "type"> }

export function AllocationSummary({ parts, recommended, type = "bar", state = "ready", asOf, onRetry }: AllocationSummaryProps) {
  const title = "สัดส่วนการลงทุน", loading = state === "loading"
  if (state === "error") return <Section title={title}><Failed onRetry={onRetry} /></Section>
  if (type === "compare" && !recommended) throw new Error('allocation-summary: type "compare" needs a recommended allocation.')
  const blank = loading || state === "empty", now = blank ? [] : toHundred(parts), next = blank ? [] : toHundred(recommended ?? [])
  return (
    <Section title={title} asOf={state === "stale" && asOf}>
      <div className="flex flex-col gap-3 px-4">
        {type === "bar" && <AllocationBar parts={now} loading={loading} />}
        {type === "donut" && <div className="flex justify-center"><Donut parts={now} loading={loading} /></div>}
        {type === "compare" && (
          <div className="flex justify-around gap-4 text-center">
            {([["สัดส่วนปัจจุบัน", now], ["สัดส่วนที่แนะนำ", next]] as const).map(([label, p]) => <div key={label} className="flex flex-col items-center gap-3"><p className="text-label2 text-muted-foreground">{label}</p><Donut parts={p} label={label} loading={loading} /></div>)}
          </div>
        )}
        {state === "empty" && (type === "bar" ? <p className="flex min-h-12 items-center justify-between text-body"><span>ยังไม่มีสินทรัพย์</span><span className="tabular-nums">{percent(0)}</span></p> : <p className="text-center text-label2 text-muted-foreground">ยังไม่มีสินทรัพย์ในพอร์ต</p>)}
        {!blank && <ul>{(type === "compare" ? [...new Set([...now, ...next].map((p) => p.asset))] : now.map((p) => p.asset)).map((asset) => {
          const a = now.find((p) => p.asset === asset)?.weight ?? 0, b = next.find((p) => p.asset === asset)?.weight ?? 0
          return (
            <li key={asset} className="flex min-h-12 items-center gap-3 text-body">
              <Swatch asset={asset} /><span className="flex-1">{ASSET[asset]}</span>
              {type === "compare"
                ? <span className="tabular-nums"><span className="sr-only">จาก {a}% เป็น {b}%</span><span aria-hidden><span className="text-muted-foreground">{a}% → </span><span className={a === b ? "text-muted-foreground" : "font-semibold"}>{b}%</span></span></span>
                : <span className="tabular-nums">{percent(a)}</span>}
            </li>
          )
        })}</ul>}
      </div>
    </Section>
  )
}
