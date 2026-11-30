import { useRef, useState, type ReactNode } from "react"
import { ArrowLeft, ArrowRight, Building, ChartCandlestick, ChevronRight, Coins, Earth, Heart, Landmark, Leaf, ShieldCheck } from "lucide-react"
import { toast } from "sonner"
import { ContentLayout } from "@/layout/ContentLayout"
import { useBreakpointTier } from "@/layout/useBreakpointTier"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { List, ListRow, ListRowContent, ListRowTitle } from "@/components/ui/list-row"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Switch } from "@/components/ui/switch"
import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { changeColor, percent } from "./data"
import { nav } from "./nav"
import { LineChart, series } from "./charts"
import { Head } from "./parts"

const cats = [["หุ้นโลก", Earth], ["หุ้นไทย", ChartCandlestick], ["ตราสารหนี้", Landmark], ["ทองคำ", Coins], ["อสังหาริมทรัพย์", Building], ["ความยั่งยืน", Leaf]] as const
type Fund = { id: number; name: string; cat: string; ret: number; risk: string; fee: number; tax: boolean; group: string }
const raw: [string, string, number, string, number, boolean, string][] = [["ธารทอง หุ้นโลก", "หุ้นโลก", 0.112, "6", 0.8, false, "คนดูมาก"], ["ภูผา เทคโนโลยีเอเชีย", "หุ้นโลก", 0.084, "7", 1.1, false, "คนดูมาก"], ["ริมน้ำ ทองคำ", "ทองคำ", 0.156, "8", 0.6, false, "คนดูมาก"], ["ภูผา หุ้นไทยปันผล", "หุ้นไทย", -0.046, "6", 0.9, true, "คนดูมาก"], ["ธารทอง ตราสารหนี้ระยะสั้น", "ตราสารหนี้", 0.021, "4", 0.2, false, "ผันผวนต่ำ"], ["ภูผา พันธบัตร", "ตราสารหนี้", 0.018, "4", 0.3, true, "ผันผวนต่ำ"], ["ริมน้ำ ตราสารหนี้โลก", "ตราสารหนี้", 0.027, "4", 0.5, false, "ผันผวนต่ำ"], ["ธารทอง เงินสำรอง", "ตราสารหนี้", 0.016, "1", 0.1, false, "ผันผวนต่ำ"], ["ริมน้ำ อสังหาริมทรัพย์", "อสังหาริมทรัพย์", -0.032, "8", 1.0, false, "เปิดใหม่"], ["ภูผา พลังงานสะอาด", "ความยั่งยืน", 0.061, "6", 0.9, true, "เปิดใหม่"], ["ธารทอง ยั่งยืนไทย", "ความยั่งยืน", 0.039, "6", 0.7, true, "เปิดใหม่"], ["ริมน้ำ หุ้นโลกปันผล", "หุ้นโลก", 0.073, "6", 0.8, false, "เปิดใหม่"]]
const funds: Fund[] = raw.map(([name, cat, ret, risk, fee, tax, group], id) => ({ id, name, cat, ret, risk, fee, tax, group }))

function Tile({ f, loved, onLove }: { f: Fund; loved: boolean; onLove: () => void }) {
  return <li className="relative w-[232px] shrink-0 snap-start scroll-ms-4"><a href={`#${f.id}`} onClick={(e) => { e.preventDefault(); toast(`${f.name} (ตัวอย่าง)`) }} className="flex h-full flex-col rounded-xl border border-border bg-card outline-2 -outline-offset-2 outline-transparent hover:bg-layer-hover focus-visible:outline-ring"><span className="block px-4 pt-14"><LineChart size="sm" label={`แนวโน้ม 90 วัน ${f.name}`} data={series(90, 10, f.ret * 4, f.id)} /></span><span className="flex flex-col gap-1 p-4"><span className="line-clamp-1 text-headline">{f.name}</span><span className="text-legal text-muted-foreground">{f.cat} · ความเสี่ยง {f.risk}</span><span className="flex justify-between text-body tabular-nums"><span className="text-muted-foreground">1 ปี</span><span className={changeColor(f.ret)}>{percent(f.ret)}</span></span></span></a>
    <Toggle size="lg" pressed={loved} onPressedChange={onLove} aria-label={`ติดตาม ${f.name}`} className="absolute top-2 right-2 size-10 rounded-full"><Heart className={cn(loved && "fill-current")} /></Toggle></li>
}
function Shelf({ title, note, onAll, children }: { title: string; note?: string; onAll: () => void; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null), [edge, setEdge] = useState({ l: true, r: false })
  const go = (d: number) => ref.current?.scrollBy({ left: d * 248 * 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
  return <section className="flex flex-col gap-4 pb-8"><div className="px-4"><Head title={title} note={note} end={<div className="flex items-center gap-2"><Button variant="ghost" size="sm" aria-label={`ดู${title}ทั้งหมด`} onClick={onAll}>ดูทั้งหมด</Button><span className="hidden gap-2 @min-[560px]:flex"><Button variant="secondary" size="icon" className="size-9" aria-label={`${title} ก่อนหน้า`} disabled={edge.l} onClick={() => go(-1)}><ArrowLeft /></Button><Button variant="secondary" size="icon" className="size-9" aria-label={`${title} ถัดไป`} disabled={edge.r} onClick={() => go(1)}><ArrowRight /></Button></span></div>} /></div>
    <ul ref={ref} onScroll={(e) => { const t = e.currentTarget; setEdge({ l: t.scrollLeft < 8, r: t.scrollLeft + t.clientWidth > t.scrollWidth - 8 }) }} className="flex snap-x gap-4 overflow-x-auto px-4 [scrollbar-width:none]">{children}</ul></section>
}
export function P12() {
  const compact = ["sm", "md"].includes(useBreakpointTier())
  const [tab, setTab] = useState("all"), [cat, setCat] = useState(""), [sort, setSort] = useState("rec"), [tax, setTax] = useState(false), [low, setLow] = useState(false), [risk, setRisk] = useState<string[]>([]), [group, setGroup] = useState(""), [love, setLove] = useState<number[]>([0]), [pane, setPane] = useState<"content" | "inspector">("content")
  const onlyTax = tax || tab === "tax", count = [sort !== "rec", tax, low, risk.length, group].filter(Boolean).length, results = !!(cat || count || tab === "tax")
  const list = funds.filter((f) => (!cat || f.cat === cat) && (!onlyTax || f.tax) && (!low || f.fee <= 0.5) && (!risk.length || risk.includes(f.risk)) && (!group || f.group === group)).sort((a, b) => sort === "ret" ? b.ret - a.ret : sort === "fee" ? a.fee - b.fee : 0)
  const clear = () => { setTab("all"); setCat(""); setSort("rec"); setTax(false); setLow(false); setRisk([]); setGroup("") }
  const tile = (f: Fund) => <Tile key={f.id} f={f} loved={love.includes(f.id)} onLove={() => setLove(love.includes(f.id) ? love.filter((x) => x !== f.id) : [...love, f.id])} />
  const H = compact ? "h1" : "h2", sw = (id: string, t: string, d: string, v: boolean, on: (v: boolean) => void) => <div className="flex min-h-14 items-center gap-4"><Label htmlFor={id} className="flex flex-1 flex-col items-start gap-0"><span className="text-body">{t}</span><span className="text-legal text-muted-foreground">{d}</span></Label><Switch id={id} checked={v} onCheckedChange={on} /></div>
  return (
    <ContentLayout sidebar={null} navigation={nav("P12")} activePane={pane} onActivePaneChange={setPane} paneLabels={{ content: "ค้นหากองทุน", inspector: "ตัวกรอง", viewDetails: count ? `ตัวกรอง ${count}` : "ตัวกรอง", backToContent: "กลับไปค้นหากองทุน" }}
      contentHeader={<h1 className="text-title3">ค้นหากองทุน</h1>} inspectorHeader={<H className="text-title3">ตัวกรอง</H>} inspectorActions={results && <Button variant="ghost" size="sm" onClick={clear}>ล้าง</Button>}
      content={<div className="@container flex min-h-full flex-col">
        <div className="px-4 pt-4 pb-2"><SegmentedControl aria-label="ประเภทกองทุน" value={tab} onValueChange={setTab} className="max-w-[400px]"><SegmentedControlItem value="all">กองทุนทั้งหมด</SegmentedControlItem><SegmentedControlItem value="tax">ลดหย่อนภาษี</SegmentedControlItem></SegmentedControl></div>
        <ul aria-label="หมวดกองทุน" className="flex gap-2 overflow-x-auto border-b border-border px-4 py-3 [scrollbar-width:none] @min-[560px]:justify-between">{cats.map(([c, I]) => <li key={c} className="shrink-0"><button type="button" aria-pressed={cat === c} onClick={() => setCat(cat === c ? "" : c)} className={cn("flex min-h-16 w-24 flex-col items-center justify-center gap-1 rounded-lg text-legal outline-2 -outline-offset-2 outline-transparent hover:bg-layer-hover focus-visible:outline-ring", cat === c && "bg-layer-selected font-semibold")}><I aria-hidden className="size-6" />{c}</button></li>)}</ul>
        <p role="status" className="sr-only">{list.length} กองทุน</p>
        {results ? <section className="flex flex-1 flex-col gap-4 px-4 py-6"><Head title={cat || group || (tab === "tax" ? "กองทุนลดหย่อนภาษี" : "ผลการค้นหา")} note={`${list.length} กองทุน`} end={<Button variant="ghost" size="sm" onClick={clear}>ล้าง</Button>} />
            {list.length ? <ul className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4 [&>li]:w-auto @min-[560px]:grid-cols-[repeat(auto-fill,minmax(220px,1fr))]">{list.map(tile)}</ul> : <div className="flex flex-1 flex-col items-center justify-center gap-1 px-5 py-12 text-center"><h2 className="text-title4">ไม่พบกองทุนที่ตรงกัน</h2><p className="text-body text-muted-foreground">ลดตัวกรองหรือเลือกหมวดอื่น</p></div>}</section>
        : <div className="pt-6">{[["คนดูมาก", "จากการเปิดดูใน 7 วัน"], ["ผันผวนต่ำ", "ความเสี่ยงระดับ 1 ถึง 4"], ["เปิดใหม่", "เริ่มขายภายใน 90 วัน"]].map(([g, n]) => <Shelf key={g} title={g} note={n} onAll={() => setGroup(g)}>{funds.filter((f) => f.group === g).map(tile)}</Shelf>)}
            <section className="border-t border-border px-4 py-6"><Head title="อ่านก่อนเลือก" /><div className="mt-4 overflow-hidden rounded-xl bg-muted @min-[640px]:grid @min-[640px]:grid-cols-[3fr_4fr]"><div className="flex flex-col items-start gap-3 p-4 @min-[640px]:p-6"><ShieldCheck aria-hidden className="size-8" /><h3 className="text-title4">เลือกจากความเสี่ยงที่รับได้</h3><p className="text-body text-muted-foreground">ผลตอบแทนที่ผ่านมาไม่ได้บอกผลในอนาคต</p><Button variant="secondary" size="sm" onClick={() => toast("บทความตัวอย่าง")}>อ่านต่อ</Button></div><List className="bg-card py-2">{["ความเสี่ยง 8 ระดับต่างกันอย่างไร", "อ่านค่าธรรมเนียมในหนังสือชี้ชวน", "กองทุนลดหย่อนภาษีถือกี่ปี"].map((t) => <ListRow key={t} onClick={() => toast("บทความตัวอย่าง")}><ListRowContent><ListRowTitle>{t}</ListRowTitle></ListRowContent><ChevronRight aria-hidden className="size-5 text-icon-muted" /></ListRow>)}</List></div></section></div>}
      </div>}
      inspector={<div className="flex min-h-full flex-col">
        <section className="flex flex-col gap-1 px-4 py-6"><h3 id="sort" className="text-headline">เรียงตาม</h3><RadioGroup value={sort} onValueChange={setSort} aria-labelledby="sort" className="gap-0">{[["rec", "ลำดับเริ่มต้น"], ["ret", "ผลตอบแทน 1 ปี"], ["fee", "ค่าธรรมเนียมต่ำ"]].map(([v, l]) => <Label key={v} className="flex min-h-12 items-center gap-3 border-b border-border text-body last:border-0"><span className="flex-1">{l}</span><RadioGroupItem value={v} /></Label>)}</RadioGroup></section>
        <section className="flex flex-col gap-1 border-t border-border px-4 py-6"><h3 className="text-headline">เงื่อนไข</h3>{sw("tax", "ลดหย่อนภาษีได้", "SSF, RMF และ Thai ESG", tax, setTax)}{sw("low", "ค่าธรรมเนียมต่ำ", "ไม่เกิน 0.50% ต่อปี", low, setLow)}</section>
        <section className="flex flex-1 flex-col gap-3 border-t border-border px-4 py-6"><h3 className="text-headline">ระดับความเสี่ยง</h3><ToggleGroup type="multiple" size="lg" aria-label="ระดับความเสี่ยง" value={risk} onValueChange={setRisk} className="flex-wrap">{["1", "4", "6", "7", "8"].map((r) => <ToggleGroupItem key={r} value={r} className="min-w-12">{r}</ToggleGroupItem>)}</ToggleGroup></section>
        {compact && <div className="sticky bottom-0 border-t border-border bg-background p-4"><Button className="w-full" onClick={() => setPane("content")}>ดู {list.length} กองทุน</Button></div>}
      </div>} />
  )
}
