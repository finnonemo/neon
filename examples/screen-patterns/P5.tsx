import { useState } from "react"
import { ChevronDown, ChevronRight, Copy, FileText, Search, TriangleAlert, X } from "lucide-react"
import { toast } from "sonner"
import { AppShell } from "@/layout/AppShell"
import { useBreakpointTier } from "@/layout/useBreakpointTier"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { List, ListRow, ListRowContent, ListRowDescription, ListRowTitle } from "@/components/ui/list-row"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tag } from "@/components/ui/tag"
import { cn } from "@/lib/utils"
import { day, money, orders, statusLabel, statusTag, type Order } from "./data"
import { nav } from "./nav"
import { LineChart, series } from "./charts"
import { Band } from "./parts"

const nav4: Record<string, number> = { "ธารทอง หุ้นโลก": 14.82, "ภูผา หุ้นไทยปันผล": 9.54, "ภูผา เทคโนโลยีเอเชีย": 11.2, "ธารทอง ตราสารหนี้ระยะสั้น": 10.21, "ริมน้ำ ทองคำ": 12.4, "ริมน้ำ อสังหาริมทรัพย์": 8.65 }
const four = (n: number) => n.toLocaleString("th-TH", { minimumFractionDigits: 4, maximumFractionDigits: 4 })
const note = <p className="text-legal text-muted-foreground">ข้อมูลตัวอย่าง</p>

function Detail({ o }: { o: Order }) {
  const nav1 = nav4[o.fund], done = o.status === "done"
  const steps: [string, string, string][] = [["09:12 น.", "ส่งคำสั่ง", "คุณ"], ["09:13 น.", "รับคำสั่งแล้ว", "ระบบ"]]
  if (o.status === "pending") steps.push(["รอ", "ส่งให้บริษัทจัดการ", "ระบบ"])
  if (done) steps.push(["14:00 น.", "บริษัทจัดการรับคำสั่ง", "บริษัทจัดการ"], ["18:30 น.", o.side === "ซื้อ" ? "ได้รับหน่วยลงทุน" : "โอนเงินเข้าบัญชี", "บริษัทจัดการ"])
  if (o.status === "failed") steps.push(["09:14 น.", "คำสั่งไม่สำเร็จ", "ระบบ"])
  const mark = { pending: "bg-warning", done: "bg-positive", failed: "bg-negative" }[o.status]
  const docs = done ? [["ใบยืนยันคำสั่ง", "PDF"], ["หนังสือชี้ชวนสรุป", "PDF"]] : [["หนังสือชี้ชวนสรุป", "PDF"]]
  const data = series(90, nav1, 0.09)
  return (
    <article className="@container flex flex-col">
      <header className="flex flex-col gap-3 px-4 py-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2"><p className="text-title1 tabular-nums">{money(o.amount)} บาท</p><Tag variant={statusTag[o.status]}>{statusLabel[o.status]}</Tag></div>
        <div className="flex items-center gap-1 text-body text-muted-foreground"><span>{o.side} · {day(o.date)} · {o.id}</span>
          <Button variant="ghost" size="icon" aria-label="คัดลอกเลขที่คำสั่ง" onClick={() => { void navigator.clipboard?.writeText(o.id); toast("คัดลอกเลขที่คำสั่งแล้ว") }}><Copy /></Button></div>
        {o.note && (
          <Alert variant="warning" className="has-data-[slot=alert-action]:pr-4">
            <TriangleAlert aria-hidden /><AlertTitle>{o.note.split(" ")[0]}</AlertTitle><AlertDescription>{o.note.split(" ").slice(1).join(" ")}</AlertDescription>
            <AlertAction className="static col-start-3 row-span-2 row-start-1 ms-4 self-center"><Button variant="secondary" size="sm" onClick={() => toast("เปิดคำสั่งใหม่พร้อมรายละเอียดเดิม (ตัวอย่าง)")}>สั่งใหม่</Button></AlertAction>
          </Alert>
        )}
      </header>
      <div className="border-y border-border"><Band cols={4} items={[
        { label: "NAV ต่อหน่วย", value: done ? four(nav1) : "—", note: done ? day(o.date) : o.status === "failed" ? "ไม่ได้ใช้" : "รอประกาศ" },
        { label: o.side === "ซื้อ" ? "หน่วยที่ได้" : "หน่วยที่ขาย", value: done ? four(o.amount / nav1) : "—" },
        { label: "ค่าธรรมเนียม", value: "0.00", note: "บาท" },
        { label: o.side === "ซื้อ" ? "หักจากบัญชี" : "รับเงินเข้าบัญชี", value: o.account.replace("ออมทรัพย์ ", ""), note: "ออมทรัพย์" },
      ]} /></div>
      <Tabs defaultValue="steps" className="gap-0">
        <div className="overflow-x-auto pt-4 [scrollbar-width:none]"><TabsList aria-label="ข้อมูลคำสั่ง"><TabsTrigger value="steps">ความคืบหน้า</TabsTrigger><TabsTrigger value="nav">ราคากองทุน</TabsTrigger><TabsTrigger value="docs">เอกสาร <span className="text-muted-foreground tabular-nums">{docs.length}</span></TabsTrigger></TabsList></div>
        <TabsContent value="steps">
          <ol className="px-4 pt-6">
            {steps.map(([t, s, by], i) => { const last = i === steps.length - 1; return (
              <li key={s} aria-current={last ? "step" : undefined} className="grid grid-cols-[72px_12px_1fr] gap-3">
                <span className="text-body text-muted-foreground tabular-nums">{t}</span>
                <span aria-hidden className="flex flex-col items-center pt-1.5"><span className={cn("size-3 shrink-0 rounded-full", last ? mark : "bg-line-heavy")} />{!last && <span className="w-px flex-1 bg-border" />}</span>
                <span className="pb-6"><span className={cn("block", last ? "text-headline" : "text-body")}>{s}</span><span className="block text-legal text-muted-foreground">{by}</span></span>
              </li>) })}
          </ol>
          <section className="border-t border-border pt-6"><h3 className="px-4 pb-2 text-title4">รายการในคำสั่ง</h3>
            <Accordion type="single" collapsible>
              <AccordionItem value="a"><AccordionTrigger><span className="flex justify-between gap-4"><span>{o.fund}</span><span className="tabular-nums">{money(o.amount)}</span></span></AccordionTrigger><AccordionContent className="text-body">{o.side === "ซื้อ" ? "ชำระเงินวันเดียวกับวันที่สั่ง" : "รับเงินหลังขาย 3 วันทำการ"}</AccordionContent></AccordionItem>
              <AccordionItem value="b"><AccordionTrigger><span className="flex justify-between gap-4"><span>ค่าธรรมเนียม</span><span className="tabular-nums">0.00</span></span></AccordionTrigger><AccordionContent className="text-body">ไม่มีค่าธรรมเนียมในคำสั่งนี้</AccordionContent></AccordionItem>
            </Accordion></section>
        </TabsContent>
        <TabsContent value="nav" className="pt-6">
          <div className="flex flex-col px-4 pb-2"><p className="text-legal text-muted-foreground">NAV ต่อหน่วย 90 วัน จุดบนเส้นคือวันที่สั่ง</p><p className="text-title3 tabular-nums">{four(nav1)}</p></div>
          <LineChart data={data} label="NAV ต่อหน่วย 90 วัน" format={four} mark={o.date} /><div className="px-4 py-4">{note}</div>
        </TabsContent>
        <TabsContent value="docs"><List className="py-2">{docs.map(([d, k]) => <ListRow key={d} onClick={() => toast("เอกสารตัวอย่าง ยังไม่มีไฟล์")}><FileText aria-hidden className="size-5 shrink-0 text-icon-muted" /><ListRowContent><ListRowTitle>{d}</ListRowTitle><ListRowDescription>{k}</ListRowDescription></ListRowContent><ChevronRight aria-hidden className="size-5 text-icon-muted" /></ListRow>)}</List></TabsContent>
      </Tabs>
    </article>
  )
}

function Chip({ label, value, options, onPick }: { label: string; value: string; options: string[]; onPick: (v: string) => void }) {
  return <DropdownMenu><DropdownMenuTrigger asChild><Button variant="secondary" size="sm" className="shrink-0" aria-label={`${label} ${value || "ทั้งหมด"}`}>{value || label}<ChevronDown aria-hidden /></Button></DropdownMenuTrigger>
    <DropdownMenuContent align="start"><DropdownMenuItem onSelect={() => onPick("")}>ทั้งหมด</DropdownMenuItem>{options.map((v) => <DropdownMenuItem key={v} onSelect={() => onPick(v)}>{v}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
}
const month = (d: string) => new Intl.DateTimeFormat("th-TH", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d))

export function P5() {
  const tier = useBreakpointTier(), compact = tier === "sm" || tier === "md"
  const DetailHeading = compact ? "h1" : "h2"
  const start = new URLSearchParams(location.search).get("id")
  const open = (o: Order) => o.status === "pending"
  const [tab, setTab] = useState(start && !open(orders.find((o) => o.id === start)!) ? "past" : "open")
  const [side, setSide] = useState(""), [result, setResult] = useState(""), [q, setQ] = useState(""), [search, setSearch] = useState(false)
  const [id, setId] = useState(start ?? orders[0].id)
  const [pane, setPane] = useState<"content" | "inspector">(start ? "inspector" : "content")
  const k = q.trim().toLowerCase()
  const inTab = (t: string) => orders.filter((o) => open(o) === (t === "open"))
  const found = inTab(tab).filter((o) => (!side || o.side === side) && (tab === "open" || !result || statusLabel[o.status] === result) && (!k || `${o.fund} ${o.id}`.toLowerCase().includes(k)))
  const selected = found.find((o) => o.id === id)
  const clear = () => { setSide(""); setResult(""); setQ(""); setSearch(false) }
  const pick = (t: string) => { setTab(t); setResult(""); setId(inTab(t)[0].id) }
  const groups = [...new Set(found.map((o) => month(o.date)))]
  return (
    <AppShell sidebar={null} navigation={nav("P5")} activePane={pane} onActivePaneChange={setPane}
      paneLabels={{ content: "คำสั่งซื้อขาย", inspector: "รายละเอียดคำสั่ง", viewDetails: "รายละเอียด", backToContent: "กลับไปคำสั่งซื้อขาย" }}
      contentHeader={<h1 className="text-title3">คำสั่งซื้อขาย</h1>}
      inspectorHeader={selected && <DetailHeading className="truncate text-title3">{selected.fund}</DetailHeading>}
      content={
        <Tabs value={tab} onValueChange={pick} className="min-h-full gap-0">
          <div className="sticky top-0 z-10 bg-background">
            <TabsList aria-label="คำสั่ง">{[["open", "กำลังดำเนินการ"], ["past", "ประวัติ"]].map(([v, l]) => <TabsTrigger key={v} value={v} className="flex-1">{l} <span className="text-muted-foreground tabular-nums">{inTab(v).length}</span></TabsTrigger>)}</TabsList>
            <div className="flex items-center gap-2 overflow-x-auto px-4 pt-4 pb-1.5 [scrollbar-width:none]">
              <Chip label="ประเภท" value={side} options={["ซื้อ", "ขาย"]} onPick={setSide} />
              {tab === "past" && <Chip label="ผลลัพธ์" value={result} options={["สำเร็จ", "ไม่สำเร็จ"]} onPick={setResult} />}
              <Button variant="secondary" size="icon" className="size-9 shrink-0" aria-label="ค้นหา" aria-expanded={search} onClick={() => { setSearch(!search); setQ("") }}><Search /></Button>
              {(side || result || k) && <Button variant="ghost" size="sm" className="shrink-0" onClick={clear}>ล้าง</Button>}
            </div>
            {search && <div className="px-4 pt-2"><InputGroup><InputGroupAddon><Search /></InputGroupAddon><InputGroupInput autoFocus aria-label="ค้นหาคำสั่ง" placeholder="ชื่อกองทุนหรือเลขที่คำสั่ง" value={q} onChange={(e) => setQ(e.target.value)} /><InputGroupAddon align="inline-end"><InputGroupButton size="icon" aria-label="ปิดการค้นหา" onClick={() => { setQ(""); setSearch(false) }}><X /></InputGroupButton></InputGroupAddon></InputGroup></div>}
            <p role="status" className="px-4 py-3 text-legal text-muted-foreground tabular-nums">{found.length} คำสั่ง</p>
          </div>
          <TabsContent value={tab} className="flex flex-col">
            {found.length ? groups.map((g) => (
              <section key={g} aria-label={g}><h2 className="px-4 pt-4 pb-1 text-caption text-muted-foreground">{g}</h2>
                <List>{found.filter((o) => month(o.date) === g).map((o) => (
                  <ListRow key={o.id} selected={!compact && o.id === id} onClick={() => { setId(o.id); setPane("inspector") }}>
                    <ListRowContent><ListRowTitle>{o.fund}</ListRowTitle><ListRowDescription>{o.side} · {day(o.date)}</ListRowDescription></ListRowContent>
                    <span className="flex shrink-0 flex-col items-end gap-1"><span className="text-body tabular-nums">{money(o.amount)}</span>{o.status === "failed" ? <Tag variant="negative">ไม่สำเร็จ</Tag> : o.status === "pending" && <Tag variant="warning">รอ</Tag>}</span>
                    {compact && <ChevronRight aria-hidden className="size-5 shrink-0 text-icon-muted" />}
                  </ListRow>))}</List></section>
            )) : <div className="flex flex-col items-center gap-1 px-9 py-12 text-center"><p className="text-title4">ไม่พบคำสั่งที่ตรงกัน</p><p className="text-body text-muted-foreground">ลองเปลี่ยนตัวกรองด้านบน</p></div>}
          </TabsContent>
        </Tabs>
      }
      inspector={selected ? <Detail key={selected.id} o={selected} /> : <div className="flex h-full items-center justify-center p-9 text-center text-body text-muted-foreground">เลือกคำสั่งเพื่อดูรายละเอียด</div>}
    />
  )
}
