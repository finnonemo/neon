export type Status = "pending" | "done" | "failed"
export const statusLabel: Record<Status, string> = { pending: "กำลังดำเนินการ", done: "สำเร็จ", failed: "ไม่สำเร็จ" }
export const statusTag = { pending: "warning", done: "positive", failed: "negative" } as const

export type Holding = { id: string; name: string; kind: string; cost: number; value: number; previous: number }
export const holdings: Holding[] = [
  { id: "h1", name: "ธารทอง หุ้นโลก", kind: "หุ้นต่างประเทศ", cost: 120000, value: 138420.5, previous: 137560.25 },
  { id: "h2", name: "ธารทอง ตราสารหนี้ระยะสั้น", kind: "ตราสารหนี้", cost: 90000, value: 91875.2, previous: 91860.1 },
  { id: "h3", name: "ภูผา หุ้นไทยปันผล", kind: "หุ้นไทย", cost: 80000, value: 76340, previous: 76910.4 },
  { id: "h4", name: "ภูผา เทคโนโลยีเอเชีย", kind: "หุ้นต่างประเทศ", cost: 60000, value: 67215.75, previous: 66820 },
  { id: "h5", name: "ริมน้ำ ทองคำ", kind: "สินทรัพย์ทางเลือก", cost: 30000, value: 33480, previous: 33480 },
  { id: "h6", name: "ริมน้ำ อสังหาริมทรัพย์", kind: "สินทรัพย์ทางเลือก", cost: 25000, value: 24110.3, previous: 24230 },
]

export type Order = { id: string; side: "ซื้อ" | "ขาย"; fund: string; amount: number; date: string; status: Status; account: string; note?: string }
export const orders: Order[] = [
  { id: "OR-24816", side: "ซื้อ", fund: "ธารทอง หุ้นโลก", amount: 5000, date: "2026-11-20", status: "pending", account: "ออมทรัพย์ •• 4821" },
  { id: "OR-24809", side: "ขาย", fund: "ภูผา หุ้นไทยปันผล", amount: 8000, date: "2026-11-19", status: "pending", account: "ออมทรัพย์ •• 4821" },
  { id: "OR-24771", side: "ซื้อ", fund: "ภูผา เทคโนโลยีเอเชีย", amount: 3000, date: "2026-11-16", status: "failed", account: "ออมทรัพย์ •• 7730", note: "ยอดเงินในบัญชีไม่พอ ยังไม่มีการหักเงิน" },
  { id: "OR-24702", side: "ซื้อ", fund: "ธารทอง ตราสารหนี้ระยะสั้น", amount: 10000, date: "2026-11-10", status: "done", account: "ออมทรัพย์ •• 4821" },
  { id: "OR-24688", side: "ซื้อ", fund: "ริมน้ำ ทองคำ", amount: 2000, date: "2026-11-06", status: "done", account: "ออมทรัพย์ •• 4821" },
  { id: "OR-24613", side: "ขาย", fund: "ริมน้ำ อสังหาริมทรัพย์", amount: 4500, date: "2026-10-30", status: "done", account: "ออมทรัพย์ •• 7730" },
  { id: "OR-24590", side: "ซื้อ", fund: "ธารทอง หุ้นโลก", amount: 5000, date: "2026-10-20", status: "done", account: "ออมทรัพย์ •• 4821" },
  { id: "OR-24511", side: "ซื้อ", fund: "ภูผา เทคโนโลยีเอเชีย", amount: 3000, date: "2026-10-16", status: "done", account: "ออมทรัพย์ •• 7730" },
  { id: "OR-24467", side: "ซื้อ", fund: "ธารทอง ตราสารหนี้ระยะสั้น", amount: 10000, date: "2026-10-09", status: "done", account: "ออมทรัพย์ •• 4821" },
  { id: "OR-24402", side: "ขาย", fund: "ภูผา หุ้นไทยปันผล", amount: 6000, date: "2026-10-02", status: "failed", account: "ออมทรัพย์ •• 4821", note: "ส่งคำสั่งหลังเวลาปิดรับ หน่วยลงทุนยังอยู่ครบ" },
]
const sum = (k: "cost" | "value" | "previous") => holdings.reduce((t, h) => t + h[k], 0)
export const totals = { cost: sum("cost"), value: sum("value"), previous: sum("previous") }

const m2 = new Intl.NumberFormat("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const money = (n: number) => m2.format(n)
const s2 = new Intl.NumberFormat("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero" })
export const signed = (n: number) => s2.format(n)
export const percent = (n: number) => s2.format(n * 100) + "%"
export const day = (d: string) => new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(d))
export const changeColor = (n: number) => (n > 0 ? "text-positive" : n < 0 ? "text-negative" : "text-muted-foreground")
