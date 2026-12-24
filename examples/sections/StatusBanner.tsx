// status-banner: what the customer has to know or do, under the value header; nothing to say,
// nothing drawn. It is Neon's alert, which announces politely, with what alert has no prop for
// drawn over it: Core's Caution statuses, its Secondary hierarchy and a button under the text.
import { useId, useState } from "react"
import { ChevronDown, CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import type { Option } from "./options"
import type { StateProps } from "./parts"

/** Most urgent first: the order of a group, and the status it takes. */
const URGENCY = ["error", "warning", "caution-major", "caution-minor", "info", "success"] as const
export type Status = (typeof URGENCY)[number]
export type Notice = { status: Status; hierarchy: "primary" | "secondary"; title: string; description: string; action: { label: string; onClick?: () => void } | null }

const ICON = { error: CircleAlert, warning: TriangleAlert, "caution-major": TriangleAlert, "caution-minor": TriangleAlert, info: Info, success: CircleCheck }
const VARIANT = { error: "error", warning: "warning", "caution-major": "informational", "caution-minor": "informational", info: "informational", success: "success" } as const
const look = ({ status, hierarchy }: Pick<Notice, "status" | "hierarchy">) => ({
  className: hierarchy === "secondary" ? "bg-background outline-1 -outline-offset-1 outline-border" : "",
  style: hierarchy === "primary" && status.startsWith("caution") ? { background: `var(--banner-${status})` } : undefined,
})
const iconStyle = ({ status, hierarchy }: Pick<Notice, "status" | "hierarchy">) => (hierarchy === "secondary" ? { color: `var(--banner-icon-${status})` } : undefined)

const Act = ({ action }: { action: Notice["action"] }) => action && (
  <span className="col-start-2 pt-3 pb-1.5"><Button type="button" variant="secondary" size="sm" className="section-target" onClick={action.onClick}>{action.label}</Button></span>
)

function Banner({ notice, asOf }: { notice: Notice; asOf?: string | false }) {
  const Icon = ICON[notice.status]
  return (
    <Alert variant={VARIANT[notice.status]} {...look(notice)}>
      <Icon aria-hidden style={iconStyle(notice)} />
      <AlertTitle>{notice.title}</AlertTitle>
      <AlertDescription>{notice.description}{asOf && <span className="block text-legal text-muted-foreground">ข้อมูล ณ {asOf}</span>}</AlertDescription>
      <Act action={notice.action} />
    </Alert>
  )
}

/** Several notices as one banner in the most urgent one's status. The list opens in place,
 *  outside the status region, so opening it does not announce the banner again. */
function Group({ notices, asOf }: { notices: Notice[]; asOf?: string | false }) {
  const [open, setOpen] = useState(false), id = useId(), top = { status: notices[0].status, hierarchy: notices.some((n) => n.hierarchy === "primary") ? "primary" as const : "secondary" as const }
  const Icon = ICON[top.status]
  return (
    <div>
      <div className="relative">
        <Alert variant={VARIANT[top.status]} className={`pe-16 ${look(top).className}`} style={look(top).style}>
          <Icon aria-hidden style={iconStyle(top)} />
          <AlertTitle>มี {notices.length} เรื่องที่คุณควรทราบ</AlertTitle>
          <AlertDescription>{notices[0].title} และอีก {notices.length - 1} เรื่อง{asOf && <span className="block text-legal text-muted-foreground">ข้อมูล ณ {asOf}</span>}</AlertDescription>
        </Alert>
        {/* The button covers the banner, so all of it opens the list. */}
        <button type="button" aria-expanded={open} aria-controls={id} aria-label="รายการที่ควรทราบ" onClick={() => setOpen(!open)}
          className="absolute inset-0 flex items-center justify-end rounded-xl pe-5 outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">
          <ChevronDown aria-hidden className={`size-6 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
        </button>
      </div>
      <ul id={id} hidden={!open} className="pt-2">
        {notices.map((n) => {
          const Icon = ICON[n.status]
          return (
            <li key={n.title} className="grid grid-cols-[auto_1fr] gap-x-4 border-b border-border p-4 text-label2 last:border-0">
              <Icon aria-hidden className="mt-0.5 size-5" style={{ color: `var(--banner-icon-${n.status})` }} />
              <div><p className="text-label1">{n.title}</p><p>{n.description}</p></div>
              <Act action={n.action} />
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function StatusBanner({ notices, multiple = "group", state = "ready", asOf, onRetry }: StateProps & { notices: Notice[]; multiple?: Option<"status-banner", "multiple"> }) {
  // While loading there is nothing to say and no room is held for it.
  if (state === "loading" || state === "empty") return null
  // A failed check is not good news: say that the status could not be checked.
  if (state === "error") return <div className="px-4"><Banner notice={{ status: "warning", hierarchy: "primary", title: "ตรวจสอบสถานะพอร์ตไม่ได้", description: "อาจมีเรื่องที่ต้องทำซึ่งยังไม่แสดง", action: { label: "ลองอีกครั้ง", onClick: onRetry } }} /></div>
  if (!notices.length) return null
  const sorted = [...notices].sort((a, b) => URGENCY.indexOf(a.status) - URGENCY.indexOf(b.status)), stale = state === "stale" && asOf
  if (sorted.length === 1) return <div className="px-4"><Banner notice={sorted[0]} asOf={stale} /></div>
  return (
    <div className="px-4">
      {/* A stack shows three at most; more than that group, so none goes missing. */}
      {multiple === "group" || sorted.length > 3 ? <Group notices={sorted} asOf={stale} />
        : <div className="flex flex-col gap-2">{sorted.map((n) => <Banner key={n.title} notice={n} asOf={stale} />)}</div>}
    </div>
  )
}
