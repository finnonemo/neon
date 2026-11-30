import { useEffect, useRef, useState, type FormEvent } from "react"
import { Check } from "lucide-react"
import { toast } from "sonner"
import { SimpleLayout } from "@/layout/SimpleLayout"
import { useBreakpointTier } from "@/layout/useBreakpointTier"
import { Button } from "@/components/ui/button"
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { List, ListRow, ListRowContent, ListRowDescription, ListRowTitle } from "@/components/ui/list-row"
import { RadioGroup } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { nav } from "./nav"
import { Chips, Flow, Head, RadioTile, Steps } from "./parts"

const steps = ["เลือกเป้าหมาย", "ข้อมูลของคุณ", "ตรวจสอบ"]
const goals = { retire: "เกษียณ", home: "ซื้อบ้าน", reserve: "เงินสำรอง" }
const points: Record<string, string[]> = { retire: ["ลงทุนยาวถึงอายุที่คุณเลือก", "ปรับสัดส่วนให้เสี่ยงน้อยลงทุกปี", "หยุดหรือแก้แผนได้ทุกเมื่อ"], home: ["กำหนดวันที่ต้องใช้เงินได้", "ลดความเสี่ยงเมื่อใกล้วันใช้เงิน", "ถอนบางส่วนได้"], reserve: ["ถอนได้ทุกวันทำการ", "เน้นตราสารหนี้ระยะสั้น", "ไม่มีขั้นต่ำในการถือ"] }

export function P2() {
  const compact = ["sm", "md"].includes(useBreakpointTier())
  const [at, setAt] = useState(0), [goal, setGoal] = useState("retire"), [touched, setTouched] = useState(false)
  const [v, setV] = useState({ name: "", phone: "", province: "กรุงเทพมหานคร", zip: "", contact: "phone" })
  const set = (k: keyof typeof v) => (x: string) => setV({ ...v, [k]: x })
  const errors = { name: !v.name.trim() && "ใส่ชื่อและนามสกุล", phone: !/^\d{10}$/.test(v.phone) && "ใส่เบอร์โทร 10 หลัก", zip: !/^\d{5}$/.test(v.zip) && "ใส่รหัสไปรษณีย์ 5 หลัก" }
  const head = useRef<HTMLHeadingElement>(null), form = useRef<HTMLFormElement>(null), first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } head.current?.focus(); head.current?.scrollIntoView({ block: "center" }) }, [at])
  const next = (e: FormEvent) => {
    e.preventDefault()
    if (at === 1) { setTouched(true); const bad = (Object.keys(errors) as (keyof typeof errors)[]).find((k) => errors[k]); if (bad) return form.current?.querySelector<HTMLElement>(`[name=${bad}]`)?.focus() }
    if (at === 2) return void toast("ส่งข้อมูลแล้ว")
    setAt(at + 1)
  }
  const field = (k: keyof typeof errors, label: string, props: React.ComponentProps<typeof Input>, note?: string) => (
    <Field><FieldLabel>{label}</FieldLabel><FieldControl><Input name={k} value={v[k]} {...props} onChange={(e) => set(k)(e.target.value)} /></FieldControl>{touched && errors[k] ? <FieldError>{errors[k]}</FieldError> : note && <FieldDescription>{note}</FieldDescription>}</Field>)
  return (
    <SimpleLayout sidebar={null} navigation={compact ? [] : nav("P2")} content={
      <form ref={form} onSubmit={next} noValidate className="flex min-h-full flex-1 flex-col *:flex-1">
        <Flow back={at > 0 ? <Button type="button" variant="ghost" onClick={() => setAt(at - 1)}>ย้อนกลับ</Button> : <Button asChild variant="ghost"><a href="/?example=fund-detail">ยกเลิก</a></Button>} primary={<Button type="submit">{at === 2 ? "ส่งข้อมูล" : "ถัดไป"}</Button>}>
          <div className="px-4 pt-6 pb-8 @min-[600px]:max-w-[720px]"><h1 className="pb-6 text-title2">เริ่มแผนตามเป้าหมาย</h1><Steps steps={steps} at={at} /></div>
          <div className="flex flex-col gap-8 px-4 @min-[600px]:max-w-[720px]">
            <div><h2 ref={head} tabIndex={-1} className="text-title4 outline-none">{["เป้าหมายของเงินก้อนนี้", "ข้อมูลสำหรับเปิดแผน", "ตรวจก่อนส่ง"][at]}</h2><p className="text-body text-muted-foreground">{["เลือกหนึ่งข้อ เปลี่ยนได้ภายหลัง", "ใช้ติดต่อและส่งเอกสารเท่านั้น", "แตะแถวที่ต้องการแก้"][at]}</p></div>
            {at === 0 && <><RadioGroup value={goal} onValueChange={setGoal} aria-label="เป้าหมาย" className="grid gap-4 @min-[560px]:grid-cols-3"><RadioTile value="retire" title="เกษียณ" note="10 ปีขึ้นไป" /><RadioTile value="home" title="ซื้อบ้าน" note="3 ถึง 7 ปี" /><RadioTile value="reserve" title="เงินสำรอง" note="ใช้ได้ทุกเมื่อ" /></RadioGroup>
              <section className="flex flex-col gap-3"><h3 className="text-headline">แผน{goals[goal as keyof typeof goals]}ได้อะไร</h3><ul className="flex flex-col gap-3">{points[goal].map((p) => <li key={p} className="flex items-center gap-3 text-body"><Check aria-hidden className="size-5 shrink-0" />{p}</li>)}</ul></section></>}
            {at === 1 && <><div className="flex flex-col gap-4">{field("name", "ชื่อและนามสกุล", { autoComplete: "name" }, "ตรงกับบัตรประชาชน")}
                <div className="grid gap-4 @min-[560px]:grid-cols-[2fr_1fr]"><Field><FieldLabel>จังหวัด</FieldLabel><Select value={v.province} onValueChange={set("province")}><FieldControl><SelectTrigger className="w-full"><SelectValue /></SelectTrigger></FieldControl><SelectContent>{["กรุงเทพมหานคร", "เชียงใหม่", "ขอนแก่น", "สงขลา"].map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select></Field>{field("zip", "รหัสไปรษณีย์", { inputMode: "numeric", maxLength: 5 })}</div></div>
              <section className="flex flex-col gap-4 border-t border-border pt-6"><Head level="h3" title="ช่องทางติดต่อ" />{field("phone", "เบอร์โทร", { type: "tel", autoComplete: "tel", maxLength: 10 })}<div className="flex flex-col gap-2"><p className="text-label2">ติดต่อทาง</p><Chips label="ติดต่อทาง" value={v.contact} onChange={set("contact")} options={[["phone", "โทรศัพท์"], ["sms", "SMS"], ["mail", "อีเมล"]]} /></div></section></>}
          </div>
          {at === 2 && <List className="pt-4">{([["เป้าหมาย", goals[goal as keyof typeof goals], 0], ["ชื่อและนามสกุล", v.name, 1], ["ที่อยู่", `${v.province} ${v.zip}`, 1], ["เบอร์โทร", v.phone, 1]] as const).map(([l, x, s]) => <ListRow key={l} onClick={() => setAt(s)}><ListRowContent><ListRowDescription>{l}</ListRowDescription><ListRowTitle>{x}</ListRowTitle></ListRowContent><span className="text-label2">แก้ไข</span></ListRow>)}</List>}
        </Flow>
      </form>} />
  )
}
