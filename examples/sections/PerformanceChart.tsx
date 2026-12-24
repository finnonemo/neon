// performance-chart: how the value got here (line), what it is made of (stacked) or where it may
// go (forecast). Every chart shares one frame, read by pointer or keyboard.
import { useId, useState } from "react"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Option } from "./options"
import { Band, Frame, Grid, H, Legend, Line, Plot, W, XAxis, points } from "./charts"
import { ASSET, AsOf, Failed, assetColor, baht, change, tone, type Asset, type StateProps } from "./parts"

export type Period = Option<"performance-chart", "period">
const PERIODS: Period[] = ["1D", "1W", "1M", "3M", "6M", "YTD", "1Y", "3Y", "MAX"]

type Dated = { date: string; value: number }
/** The change comes from the data, as whoever owns the figure defines it, not from the points. */
export type LineData = { points: Dated[]; amount: number; percent: number; name: string; ticks: string[] }
export type StackedData = { dates: string[]; /** Three at most, the first at the bottom. */ series: { asset: Asset; values: number[] }[]; max: number; ticks: string[] }
export type ForecastData = { years: string[]; better: number[]; usual: number[]; worse: number[]; worst: number[]; median: number[]; /** Each band's share of outcomes. */ shares: { better: string; usual: string; worse: string }; target: number; max: number; ticks: string[]; /** Where the estimate comes from. */ source: string }

export type PerformanceChartProps = StateProps & {
  type?: Option<"performance-chart", "type">
  period?: Period
  target?: Option<"performance-chart", "target">
  line?: Record<Period, LineData>
  stacked?: StackedData
  forecast?: ForecastData
  /** True while a period the customer picked is loading: the control and its focus stay. */
  loadingPeriod?: boolean
  onPeriodChange?: (period: Period) => void
}

export function PerformanceChart({ type = "line", period: first = "1Y", target = "hide", line, stacked, forecast, loadingPeriod, onPeriodChange, state = "ready", asOf, onRetry }: PerformanceChartProps) {
  const [period, setPeriod] = useState<Period>(first), stale = state === "stale" && asOf
  const pick = (v: string) => { if (v) { setPeriod(v as Period); onPeriodChange?.(v as Period) } }
  const data = state === "ready" || state === "stale"
  // The control goes only while the first load runs; a failed or empty period leaves the others.
  const periods = type === "line" && state !== "loading" && (
    <SegmentedControl size="sm" aria-label="ช่วงเวลา" value={period} onValueChange={pick} className="mt-4 mb-1.5 flex justify-between px-0">
      {PERIODS.map((p) => <SegmentedControlItem key={p} value={p} className="section-target flex-auto">{p}</SegmentedControlItem>)}
    </SegmentedControl>
  )
  const tint = type === "line" && line ? line[period].amount : 0
  return (
    <section aria-label="ผลการลงทุน" className="section-chart px-4" data-tone={tint > 0 ? "positive" : tint < 0 ? "negative" : "neutral"}>
      {stale && <AsOf date={stale} className="pb-2" />}
      {state === "loading" || loadingPeriod ? <Blank type={type} loading />
        : state === "error" ? <div className="flex min-h-58 flex-col justify-center"><Failed onRetry={onRetry} /></div>
        : !data ? <Blank type={type} />
        : type === "line" ? line && <LineChart key={period} data={line[period]} stale={period === "1D" && stale} />
        : type === "stacked" ? stacked && <StackedChart data={stacked} />
        : forecast && <ForecastChart data={forecast} target={target} />}
      {periods}
    </section>
  )
}

function Blank({ type, loading }: { type: PerformanceChartProps["type"]; loading?: boolean }) {
  const none = type === "forecast" ? "ยังไม่มีข้อมูลของแผนนี้" : "ยังไม่มีข้อมูล"
  return (
    <div>
      <div className={type === "line" ? "h-19" : "h-13"} />
      <div className={`relative h-40 ${loading ? "bg-skeleton motion-safe:animate-pulse" : ""}`}>
        {!loading && <><Plot><Grid /></Plot><p className="absolute inset-0 grid place-items-center pb-20 text-label2 text-muted-foreground">{none}</p></>}
      </div>
      {loading ? <div className="h-6" /> : <XAxis labels={["--", "--", "--"]} />}
    </div>
  )
}

function LineChart({ data, stale }: { data: LineData; stale?: string | false }) {
  const id = useId(), values = data.points.map((p) => p.value), lo = Math.min(...values), hi = Math.max(...values)
  const ys = values.map((v) => (hi === lo ? H / 2 : H - 20 - ((v - lo) / (hi - lo)) * (H - 44)))
  const from = data.points[0], to = data.points[data.points.length - 1], name = stale || data.name
  const way = data.amount > 0 ? "เพิ่มขึ้น" : data.amount < 0 ? "ลดลง" : "เท่าเดิม"
  return (
    <>
      <p className="text-label2 tabular-nums"><span className={`whitespace-nowrap ${tone(data.amount)}`}>{change(data.amount, data.percent)}</span> <span className="text-muted-foreground">{name}</span></p>
      <Frame dot="var(--chart-series)" x={data.ticks} reads={data.points.map((p, i) => ({ date: p.date, value: baht(p.value), y: ys[i] }))}
        label={`มูลค่าพอร์ต ${name} จาก ${baht(from.value)} เป็น ${baht(to.value)} ${way}${data.amount ? ` ${Math.abs(data.percent).toFixed(2)}%` : ""}`}>
        <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--chart-area)" /><stop offset="1" stopColor="var(--chart-area)" stopOpacity="0" /></linearGradient></defs>
        <polygon fill={`url(#${id})`} points={`0,${H} ${points(ys).join(" ")} ${W},${H}`} />
        <Line ys={ys} color="var(--chart-series)" />
      </Frame>
    </>
  )
}

const axis = (max: number) => [max, max / 2, 0].map((n) => n.toLocaleString("en-US"))

function StackedChart({ data }: { data: StackedData }) {
  if (data.series.length > 3) throw new Error("performance-chart: stacked takes three assets at most; draw a chart for each instead.")
  const y = (v: number) => H - (v / data.max) * H
  const tops = data.series.map((_, k) => data.dates.map((_, i) => data.series.slice(0, k + 1).reduce((sum, s) => sum + s.values[i], 0)))
  const total = tops[tops.length - 1], reads = data.dates.map((date, i) => ({ date, value: baht(total[i]), y: y(total[i]) }))
  return (
    <>
      <Frame label={`มูลค่าพอร์ตแยกตามประเภทสินทรัพย์ จาก ${baht(total[0])} เป็น ${baht(total[total.length - 1])}`} dot="var(--color-foreground)" reads={reads} rest={reads[reads.length - 1]} x={data.ticks} y={axis(data.max)}>
        {data.series.map((s, k) => <Band key={s.asset} top={tops[k].map(y)} bottom={(k ? tops[k - 1] : total.map(() => 0)).map(y)} color={assetColor(s.asset)} />)}
      </Frame>
      <Legend items={data.series.map((s) => ({ color: assetColor(s.asset), label: ASSET[s.asset] }))} />
    </>
  )
}

// The wording and the bands' shares are for the investment team and Compliance to settle: do not
// put a forecast in front of customers before they have.
function ForecastChart({ data, target }: { data: ForecastData; target: Option<"performance-chart", "target"> }) {
  const ys = (values: number[]) => values.map((v) => H - (v / data.max) * H)
  const reads = data.years.map((year, i) => ({ date: `ปี ${year}`, value: baht(data.median[i]), y: ys(data.median)[i] })), goal = ys([data.target])[0]
  return (
    <>
      <Frame label={`ช่วงมูลค่าพอร์ตที่ประมาณการ ปี ${data.years[0]} ถึง ${data.years[data.years.length - 1]}`} dot="var(--chart-median)" reads={reads} rest={reads[reads.length - 1]} x={data.ticks} y={axis(data.max)}
        overlay={target === "show" && <span className="pointer-events-none absolute start-1 bg-background px-1 text-legal tabular-nums" style={{ top: goal + 4 }}>เป้าหมาย {baht(data.target)}</span>}>
        <Band top={ys(data.better)} bottom={ys(data.usual)} color="var(--chart-band-upside)" />
        <Band top={ys(data.usual)} bottom={ys(data.worse)} color="var(--chart-band-normal)" />
        <Band top={ys(data.worse)} bottom={ys(data.worst)} color="var(--chart-band-downside)" />
        <Line ys={ys(data.worst)} color="var(--chart-neutral)" />
        <Line ys={ys(data.median)} color="var(--chart-median)" />
        {target === "show" && <line x1={0} x2={W} y1={goal} y2={goal} stroke="var(--color-foreground)" strokeWidth={1} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />}
      </Frame>
      <Legend items={[
        { color: "var(--chart-band-upside)", label: `ดีกว่าคาด ${data.shares.better}` }, { color: "var(--chart-band-normal)", label: `ปกติ ${data.shares.usual}` }, { color: "var(--chart-band-downside)", label: `แย่กว่าคาด ${data.shares.worse}` },
        { color: "var(--chart-median)", label: "ค่ากลาง", line: true }, { color: "var(--chart-neutral)", label: "กรณีแย่สุด", line: true },
      ]} />
      <p className="pt-3 text-legal text-muted-foreground">{data.source} ผลจริงอาจสูงหรือต่ำกว่านี้ การลงทุนมีความเสี่ยง ผู้ลงทุนควรศึกษาข้อมูลก่อนตัดสินใจลงทุน</p>
    </>
  )
}
