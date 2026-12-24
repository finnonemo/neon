// The sections example (README.md beside this file): six page sections with fixed options, for
// skills/neon-create/references/sections.md. `?page=` picks a view: `one` (one portfolio, built
// from a set in neon.sections.json that `?set=` names), `all` (every portfolio, with an
// Inspector) or `board` (every option and state). `?state=` puts a page's sections in a state.
import { useState, type ReactNode } from "react"
import { ChartPie, WalletCards } from "lucide-react"
import { ContentLayout } from "@/layout/ContentLayout"
import { SimpleLayout } from "@/layout/SimpleLayout"
import type { NavItem } from "@/layout/navItems"
import type { ActivePane } from "@/layout/ResponsivePanes"
import { Button } from "@/components/ui/button"
import { AllocationSummary } from "./AllocationSummary"
import { GroupedAssetList } from "./GroupedAssetList"
import { HoldingsList } from "./HoldingsList"
import { PerformanceChart } from "./PerformanceChart"
import { StatusBanner } from "./StatusBanner"
import { ValueHeader } from "./ValueHeader"
import * as sample from "./data"
import saved from "./neon.sections.json"
import { SECTIONS, readSet, type PlacedSection } from "./options"
import { baht, signedPercent, tone, type State } from "./parts"

const params = new URLSearchParams(location.search)
const nav = (page: string): NavItem[] => [
  { label: "พอร์ต", icon: ChartPie, href: "/?example=sections&page=one", active: page === "one" },
  { label: "พอร์ตทั้งหมด", icon: WalletCards, href: "/?example=sections&page=all", active: page === "all" },
]
const actions = { primary: { label: "เพิ่ม/ลดเงินลงทุน" }, secondary: { label: "ขาย/สับเปลี่ยน" } }

/** A section with its options from a set and its data from the app. */
function Place({ section, options, state, several }: PlacedSection & { state: State; several?: boolean }) {
  const shared = { state, asOf: sample.asOf, ...options }
  switch (section) {
    case "value-header": return <ValueHeader {...sample.header} {...(options.actions === "one" ? {} : actions)} {...shared} />
    case "status-banner": return <StatusBanner notices={several ? sample.notices.several : sample.notices.one} {...shared} />
    case "performance-chart": return <PerformanceChart line={sample.line} stacked={sample.stacked} forecast={sample.forecast} {...shared} />
    case "allocation-summary": return <AllocationSummary parts={sample.allocation} recommended={sample.recommended} {...shared} />
    case "holdings-list": return <HoldingsList holdings={sample.holdings} {...shared} />
    case "grouped-asset-list": return <GroupedAssetList groups={sample.groups} {...shared} />
  }
}

/** 32 between sections and the risk warning once at the foot. One portfolio takes a column of
 *  700 at most; beside an Inspector the list takes the pane. */
function Page({ state, wide, children }: { state: State; wide?: boolean; children: ReactNode }) {
  return (
    <div className={`mx-auto flex w-full flex-col gap-8 pt-6 pb-8 ${wide ? "" : "max-w-[700px]"}`} aria-busy={state === "loading"}>
      {/* Loading is announced once for the page, not by each section. */}
      <p role="status" className="sr-only">{state === "loading" ? "กำลังโหลดข้อมูลพอร์ต" : ""}</p>
      {children}
      <p className="px-4 text-legal text-muted-foreground">การลงทุนมีความเสี่ยง ผู้ลงทุนควรศึกษาข้อมูลก่อนตัดสินใจลงทุน</p>
    </div>
  )
}

function OnePortfolio({ state }: { state: State }) {
  const set = readSet(saved, params.get("set") ?? "หน้าพอร์ต")
  return <SimpleLayout sidebar={null} navigation={nav("one")} content={<Page state={state}><h1 className="px-4 text-title3 font-semibold">พอร์ตจัดเอง</h1>{set.map((s) => <Place key={s.section} {...s} state={state} several={params.has("several")} />)}</Page>} />
}

function AllPortfolios({ state }: { state: State }) {
  const [picked, setPicked] = useState("own"), [pane, setPane] = useState<ActivePane>("content")
  const portfolio = sample.groups.flatMap((g) => g.portfolios).find((p) => p.id === picked)!, known = state === "ready" || state === "stale"
  return (
    <ContentLayout sidebar={null} navigation={nav("all")} activePane={pane} onActivePaneChange={setPane}
      paneLabels={{ content: "พอร์ตทั้งหมด", inspector: "รายละเอียดพอร์ต", viewDetails: "รายละเอียด", backToContent: "กลับไปพอร์ตทั้งหมด" }}
      contentHeader={<h1 className="text-title3 font-semibold">พอร์ตทั้งหมด</h1>}
      inspectorHeader={known && <h2 className="text-title3 font-semibold">{portfolio.name}</h2>}
      content={<Page state={state} wide>
        <ValueHeader {...sample.allPortfolios} state={state} asOf={sample.asOf} />
        <GroupedAssetList groups={sample.groups} select="inspector" selected={picked} onSelect={setPicked} onNavigate={(id) => { setPicked(id); setPane("inspector") }} state={state} asOf={sample.asOf} />
      </Page>}
      // The Inspector reads the picked portfolio. Its button is secondary: the page's one primary
      // is in the value header, which appears once per page and so not here.
      inspector={known ? (
        <div className="flex flex-col gap-8 py-6">
          <div className="px-4">
            <p className="text-label2 text-muted-foreground">มูลค่า</p>
            <p className="text-title1 font-semibold tabular-nums">{baht(portfolio.value)}</p>
            {portfolio.percent !== null && <p className="text-label2"><span className={`tabular-nums ${tone(portfolio.percent)}`}>{signedPercent(portfolio.percent)}</span> <span className="text-muted-foreground">ผลตอบแทน</span></p>}
            <Button type="button" variant="secondary" size="sm" className="section-target mt-4">ดูพอร์ต</Button>
          </div>
          <AllocationSummary parts={sample.mix[picked]} />
        </div>
      ) : null}
    />
  )
}

/** Every option at its data, then every state at the section's defaults. */
function Board() {
  const only = params.get("section"), wide = 999999999.99
  const cell = (name: string, node: ReactNode) => <div key={name} data-cell={name} className="flex flex-col gap-4 border-b border-border pb-8"><p className="px-4 text-legal text-muted-foreground">{name}</p>{node}</div>
  const cells = Object.entries(SECTIONS).filter(([id]) => !only || id === only).flatMap(([id, options]) => {
    const section = id as PlacedSection["section"], base = Object.fromEntries(Object.entries(options).map(([k, v]) => [k, v[0]])) as Record<string, string>
    const place = (name: string, o: Record<string, string>, state: State = "ready", several = false) => cell(`${id} ${name}`, <Place section={section} options={{ ...base, ...o }} state={state} several={several} />)
    return [
      ...Object.entries(options).flatMap(([k, values]) => (values as readonly string[]).map((v) => place(`${k}=${v}`, { [k]: v, ...(k === "target" && { type: "forecast" }) }, "ready", k === "multiple"))),
      ...(["loading", "empty", "error", "stale"] as const).map((s) => place(s, {}, s)),
      ...(id === "performance-chart" ? ["stacked", "forecast"] : id === "allocation-summary" ? ["donut", "compare"] : []).flatMap((type) => (["loading", "empty", "error", "stale"] as const).map((s) => place(`type=${type} ${s}`, { type }, s))),
    ]
  })
  return (
    <main className="mx-auto flex w-full max-w-[700px] flex-col gap-8 bg-background py-6 font-sans text-body text-foreground">
      <h1 className="px-4 text-title3">ทุกตัวเลือกและทุกสถานะ</h1>
      {cells}
      {(!only || only === "value-header") && [["loss", -2046.8, 0.5], ["zero", 0, 0]].map(([name, amount, percent]) => cell(`value-header ${name}`, <ValueHeader {...sample.header} delta={{ amount: +amount, percent: +percent, period: "วันนี้" }} />))}
      {(!only || only === "value-header") && cell("value-header long", <ValueHeader {...sample.header} value={wide} />)}
      {(!only || only === "holdings-list") && cell("holdings-list long", <HoldingsList holdings={[{ ...sample.holdings[4], value: wide, amount: 9999999.99, percent: 12.34 }]} tag="tax" />)}
      {(!only || only === "status-banner") && sample.notices.each.flatMap((n) => (["primary", "secondary"] as const).map((hierarchy) => cell(`status-banner ${n.status} ${hierarchy}`, <StatusBanner notices={[{ ...n, hierarchy }]} />)))}
    </main>
  )
}

export function Sections() {
  const page = params.get("page") ?? "one", state = (params.get("state") ?? "ready") as State
  return page === "board" ? <Board /> : page === "all" ? <AllPortfolios state={state} /> : <OnePortfolio state={state} />
}
