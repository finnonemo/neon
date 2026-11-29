import { useState } from "react"
import { Search, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { SimpleLayout } from "@/layout/SimpleLayout"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Progress } from "@/components/ui/progress"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { money } from "./data"
import { nav } from "./nav"

type Job = { id: string; name: string; what: string; amount: number; left: number; stage: "review" | "wait"; done?: number }
const seed: Job[] = [
  { id: "RQ-1042", name: "คำขอซื้อ ธารทอง หุ้นโลก", what: "เกินวงเงินต่อวัน", amount: 250000, left: 4, stage: "review" },
  { id: "RQ-1041", name: "คำขอขาย ภูผา หุ้นไทยปันผล", what: "ขายทั้งหมด", amount: 76340, left: 12, stage: "review" },
  { id: "RQ-1038", name: "เปลี่ยนบัญชีรับเงิน", what: "บัญชีใหม่ •• 7730", amount: 0, left: 18, stage: "review" },
  { id: "RQ-1035", name: "คำขอซื้อ ริมน้ำ ทองคำ", what: "เสี่ยงเกินระดับที่ประเมิน", amount: 40000, left: 26, stage: "review" },
  { id: "RQ-1031", name: "คำขอโอนกองทุน", what: "รอบริษัทจัดการตอบ", amount: 120000, left: 0, stage: "wait", done: 60 },
  { id: "RQ-1027", name: "คำขอเปิดพอร์ตร่วม", what: "รอเอกสาร 1 ฉบับ", amount: 0, left: 0, stage: "wait", done: 30 },
]
export function P6() {
  const [jobs, setJobs] = useState(seed), [stage, setStage] = useState("review"), [q, setQ] = useState(""), [picking, setPicking] = useState(false), [picked, setPicked] = useState<string[]>([])
  const of = (s: string) => jobs.filter((j) => j.stage === s), k = q.trim().toLowerCase()
  const rows = of(stage).filter((j) => !k || `${j.name} ${j.id}`.toLowerCase().includes(k)), urgent = of("review").filter((j) => j.left <= 5)
  const remove = (ids: string[], said: string) => { const before = jobs; setJobs(jobs.filter((j) => !ids.includes(j.id))); setPicked([]); setPicking(false); toast(said, { action: { label: "เลิกทำ", onClick: () => setJobs(before) } }) }
  const all = rows.length > 0 && rows.every((r) => picked.includes(r.id))
  return (
    <SimpleLayout sidebar={null} navigation={nav("P6")} content={<div className="@container flex min-h-full flex-col">
      <header className="flex items-center justify-between gap-4 px-4 pt-6 pb-4"><h1 className="text-title2">คำขอวันนี้</h1><Button variant="secondary" size="sm" disabled={!rows.length} aria-pressed={picking} onClick={() => { setPicking(!picking); setPicked([]) }}>{picking ? "เสร็จ" : "เลือกหลายรายการ"}</Button></header>
      {urgent.length > 0 && <div className="px-4 pb-4"><Alert variant="warning" className="has-data-[slot=alert-action]:pr-4"><TriangleAlert aria-hidden /><AlertTitle>{urgent.length} คำขอจะหมดเวลาใน 5 นาที</AlertTitle><AlertDescription>ถ้าหมดเวลา คำขอจะถูกยกเลิก</AlertDescription><AlertAction className="static col-start-3 row-span-2 row-start-1 ms-4 self-center"><Button variant="secondary" size="sm" onClick={() => { setStage("review"); setQ(urgent[0].id) }}>ดูคำขอ</Button></AlertAction></Alert></div>}
      <div className="sticky top-0 z-10 flex flex-col gap-3 bg-background px-4 pb-3 @min-[600px]:flex-row @min-[600px]:items-center">
        <SegmentedControl aria-label="สถานะคำขอ" value={stage} onValueChange={(v) => { setStage(v); setPicked([]); setPicking(false) }} className="@min-[600px]:max-w-[400px]">{[["review", "รอตรวจ"], ["wait", "รอคนอื่น"]].map(([v, l]) => <SegmentedControlItem key={v} value={v}>{l} <span className="ms-1.5 tabular-nums">{of(v).length}</span></SegmentedControlItem>)}</SegmentedControl>
        <InputGroup className="@min-[600px]:max-w-[360px]"><InputGroupAddon><Search /></InputGroupAddon><InputGroupInput aria-label="ค้นหาคำขอ" placeholder="ชื่อหรือเลขที่คำขอ" value={q} onChange={(e) => setQ(e.target.value)} /></InputGroup>
      </div>
      <p role="status" className="sr-only">{rows.length} คำขอ</p>
      {picking && <div className="flex min-h-12 items-center justify-between gap-4 px-4"><label className="flex items-center gap-3 text-body"><Checkbox checked={all ? true : picked.length ? "indeterminate" : false} onCheckedChange={() => setPicked(all ? [] : rows.map((r) => r.id))} />เลือกทั้งหมด</label></div>}
      <ul className="flex-1 px-4">{rows.map((j) => (
        <li key={j.id} className="flex items-center gap-3 border-b border-border py-4 last:border-0">
          {picking && <Checkbox aria-label={`เลือก ${j.name}`} checked={picked.includes(j.id)} onCheckedChange={(c) => setPicked(c ? [...picked, j.id] : picked.filter((x) => x !== j.id))} />}
          <div className="grid min-w-0 flex-1 gap-x-6 gap-y-1 @min-[600px]:grid-cols-[1fr_200px] @min-[600px]:items-center">
            <div className="min-w-0"><p className="text-headline">{j.name}</p><p className="text-legal text-muted-foreground tabular-nums">{j.id} · {j.what}{j.amount > 0 && ` · ${money(j.amount)} บาท`}</p></div>
            {j.stage === "review" ? <p className={`text-body tabular-nums @min-[600px]:text-right ${j.left <= 5 ? "text-negative" : "text-muted-foreground"}`}>เหลือ {j.left} นาที</p> : <div className="flex flex-col gap-1"><p className="text-legal text-muted-foreground tabular-nums">คืบหน้า {j.done}%</p><Progress value={j.done} aria-label={`ความคืบหน้า ${j.name}`} /></div>}
          </div>
          {!picking && (j.stage === "review" ? <Button variant="secondary" size="sm" aria-label={`อนุมัติ ${j.name}`} onClick={() => remove([j.id], `อนุมัติ ${j.id} แล้ว`)}>อนุมัติ</Button> : <Button variant="secondary" size="sm" aria-label={`เตือน ${j.name}`} onClick={() => toast("ส่งข้อความเตือนแล้ว")}>เตือน</Button>)}
        </li>))}</ul>
      {!rows.length && <div className="flex flex-1 flex-col items-center justify-center gap-1 px-9 py-12 text-center"><p className="text-title4">{k ? "ไม่พบคำขอที่ตรงกัน" : "ไม่มีคำขอค้าง"}</p><p className="text-body text-muted-foreground">{k ? "ลองค้นด้วยคำอื่น" : "คำขอใหม่จะขึ้นที่นี่"}</p></div>}
      {picking && <div className="sticky bottom-0 z-10 flex items-center justify-between gap-4 border-t border-border bg-background p-4"><p className="text-body tabular-nums" aria-live="polite">เลือก {picked.length}</p>
        <div className="flex gap-2"><AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" size="md" disabled={!picked.length}>ปฏิเสธ</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>ปฏิเสธ {picked.length} คำขอ</AlertDialogTitle><AlertDialogDescription>ผู้ส่งต้องส่งคำขอใหม่ และคำขอเดิมจะหายจากรายการ</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>ยกเลิก</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={() => remove(picked, `ปฏิเสธ ${picked.length} คำขอแล้ว`)}>ปฏิเสธ</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
          <Button size="md" disabled={!picked.length} onClick={() => remove(picked, `อนุมัติ ${picked.length} คำขอแล้ว`)}>อนุมัติที่เลือก</Button></div></div>}
    </div>} />
  )
}
