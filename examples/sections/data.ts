// Synthetic data: no fund, portfolio or figure here is real. An app passes its own.
import type { Share } from "./charts"
import type { Group } from "./GroupedAssetList"
import type { Holding } from "./HoldingsList"
import type { ForecastData, LineData, Period, StackedData } from "./PerformanceChart"
import type { Notice } from "./StatusBanner"

const LAST = Date.UTC(2026, 11, 22), DAY = 864e5
const thai = (t: number, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("th-TH", { ...o, timeZone: "UTC" }).format(t)
const date = (t: number) => thai(t, { day: "numeric", month: "short", year: "2-digit" })
export const asOf = date(LAST)

export const header = { label: "มูลค่าพอร์ต", value: 412380.5, delta: { amount: 2046.8, percent: 0.5, period: "วันนี้" } }

export const holdings: Holding[] = [
  { code: "SAMPLE-GEQ", asset: "equity", kind: "หุ้นโลก", weight: 25, value: 103095.13, amount: 11240.5, percent: 12.24, tax: "SSF" },
  { code: "SAMPLE-ASIA-X", asset: "equity", kind: "หุ้นเอเชีย", weight: 20, value: 82476.1, amount: 5120.35, percent: 6.62 },
  { code: "SAMPLE-JAPAN-A", asset: "equity", kind: "หุ้นญี่ปุ่น", weight: 20, value: 82476.1, amount: 4386.22, percent: 5.62 },
  { code: "SAMPLE-GOLD-H", asset: "gold", kind: "ทองคำ", weight: 20, value: 82476.1, amount: -842.1, percent: 1.01, tax: "RMF" },
  { code: "SAMPLE-GLOBAL-BOND-UNHEDGED", asset: "fixed-income", kind: "ตราสารหนี้โลก", weight: 15, value: 61857.07, amount: 0, percent: 0, tax: "RMF" },
]
export const allocation: Share[] = [{ asset: "equity", weight: 65 }, { asset: "fixed-income", weight: 15 }, { asset: "gold", weight: 20 }]
export const recommended: Share[] = [{ asset: "equity", weight: 55 }, { asset: "fixed-income", weight: 25 }, { asset: "gold", weight: 20 }]

const rebalance: Notice = { status: "warning", hierarchy: "primary", title: "ถึงเวลาปรับพอร์ต", description: "สัดส่วนหุ้นสูงกว่าแผน 10%", action: { label: "ดูคำแนะนำ" } }
const debit: Notice = { status: "error", hierarchy: "primary", title: "ตัดเงินลงทุนรายเดือนไม่สำเร็จ", description: "ตรวจสอบบัญชีธนาคารแล้วลองอีกครั้ง", action: { label: "ตรวจสอบบัญชี" } }
const onPlan: Notice = { status: "success", hierarchy: "secondary", title: "พอร์ตเป็นไปตามแผน", description: "สัดส่วนการลงทุนตรงกับแผนของคุณ", action: null }
const holiday: Notice = { status: "info", hierarchy: "secondary", title: "ตลาดปิดทำการพรุ่งนี้", description: "คำสั่งใหม่จะทำรายการในวันทำการถัดไป", action: null }
const suitability: Notice = { status: "caution-major", hierarchy: "primary", title: "แบบประเมินความเสี่ยงใกล้หมดอายุ", description: "ทำใหม่ภายใน 30 วันเพื่อลงทุนต่อ", action: { label: "ทำแบบประเมิน" } }
const profile: Notice = { status: "caution-minor", hierarchy: "primary", title: "ข้อมูลที่อยู่ยังไม่ครบ", description: "เพิ่มเลขไปรษณีย์เพื่อรับเอกสาร", action: null }
export const notices = { one: [rebalance], several: [rebalance, debit, holiday], each: [debit, rebalance, suitability, profile, holiday, onPlan] }

// Each period's change is given, as an app's service would give it: what it counts (money moved
// in and out, fees) is the service's to define, so no section works it out from the points.
const span: Record<Period, [days: number, from: number, amount: number, percent: number, name: string]> = {
  "1D": [1, 410333.7, 2046.8, 0.5, "วันนี้"], "1W": [7, 409150, 3230.5, 0.79, "1 สัปดาห์ล่าสุด"], "1M": [30, 405120, 7260.5, 1.79, "1 เดือนล่าสุด"],
  "3M": [91, 425900, -13519.5, 3.17, "3 เดือนล่าสุด"], "6M": [182, 389700, 22680.5, 5.82, "6 เดือนล่าสุด"], YTD: [355, 356200, 56180.5, 15.77, "ตั้งแต่ต้นปี"],
  "1Y": [365, 351800, 60580.5, 17.22, "1 ปีล่าสุด"], "3Y": [1095, 298400, 113980.5, 38.2, "3 ปีล่าสุด"], MAX: [1826, 250000, 162380.5, 64.95, "ตั้งแต่เริ่มลงทุน"],
}
const wave = (i: number) => Math.sin(i * 0.55) + 0.6 * Math.sin(i * 1.3 + 1) + 0.35 * Math.sin(i * 2.9)
const N = 60
const tick = (days: number) => (t: number) => (days <= 91 ? thai(t, { day: "numeric", month: "short" }) : days <= 366 ? thai(t, { month: "short" }) : String(new Date(t).getUTCFullYear() + 543))
export const line = Object.fromEntries(Object.entries(span).map(([key, [days, from, amount, percent, name]]) => {
  const at = (i: number) => LAST - days * DAY * (1 - i / N), end = header.value
  // A day's points are times: market hours, half past nine to half past four.
  const clock = (i: number) => { const m = Math.round(570 + 420 * (i / N)); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")} น.` }
  const points = Array.from({ length: N + 1 }, (_, i) => ({ date: days === 1 ? clock(i) : date(at(i)), value: i === N ? end : from + (end - from) * (i / N) + end * 0.012 * Math.sin((i / N) * Math.PI) * Math.min(1, days / 90 + 0.1) * wave(i) }))
  return [key, { points, amount, percent, name, ticks: [0, N / 2, N].map(days === 1 ? clock : (i) => tick(days)(at(i))) } satisfies LineData]
})) as Record<Period, LineData>

const totals = line["1Y"].points
const share = (now: number, before: number) => totals.map((p, i) => (p.value * (before + (now - before) * (i / N))) / 100)
export const stacked: StackedData = {
  dates: totals.map((p) => p.date), max: 500000, ticks: line["1Y"].ticks,
  series: [{ asset: "equity", values: share(65, 57) }, { asset: "fixed-income", values: share(15, 21) }, { asset: "gold", values: share(20, 22) }],
}

const grow = (k: number) => Array.from({ length: 11 }, (_, i) => header.value * (1 + (k - 1) * (i / 10) ** 1.2))
export const forecast: ForecastData = {
  years: Array.from({ length: 11 }, (_, i) => String(2569 + i)), better: grow(2.3), usual: grow(1.75), worse: grow(1.1), worst: grow(0.62), median: grow(1.45),
  shares: { better: "00%", usual: "00%", worse: "00%" }, target: 800000, max: 1200000, ticks: ["2569", "2574", "2579"], source: "ตัวอย่างการประมาณการ ใส่ที่มาและสมมติฐานจริงตรงนี้",
}

export const groups: Group[] = [
  { name: "การลงทุน", portfolios: [{ id: "global", name: "พอร์ตหุ้นโลก", value: 677136, percent: 6.79 }, { id: "monthly", name: "พอร์ตลงทุนรายเดือนสำหรับเป้าหมายระยะยาว", value: 186420.75, percent: -1.69 }, { id: "own", name: "พอร์ตจัดเอง", value: 206463.2, percent: 8.69 }] },
  { name: "เกษียณ", portfolios: [{ id: "ssf", name: "พอร์ต SSF", value: 180000, percent: 4.8 }, { id: "rmf", name: "พอร์ต RMF", value: 334996.35, percent: 0 }] },
  { name: "เงินสด", portfolios: [{ id: "cash", name: "บัญชีเงินสด", value: 84250, percent: null }] },
  { name: "กลุ่มที่ยังไม่มีพอร์ต", portfolios: [] },
]
export const allPortfolios = { label: "มูลค่ารวมทุกพอร์ต", value: 1669266.3, delta: { amount: 6120.4, percent: 0.37, period: "วันนี้" } }
export const mix: Record<string, Share[]> = {
  global: [{ asset: "equity", weight: 60 }, { asset: "fixed-income", weight: 30 }, { asset: "gold", weight: 10 }], monthly: [{ asset: "equity", weight: 45 }, { asset: "fixed-income", weight: 40 }, { asset: "gold", weight: 15 }],
  own: allocation, ssf: [{ asset: "equity", weight: 100 }], rmf: [{ asset: "fixed-income", weight: 64.18 }, { asset: "gold", weight: 35.82 }], cash: [{ asset: "cash", weight: 100 }],
}
