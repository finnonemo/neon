// grouped-asset-list: many portfolios in one list, in place of holdings-list on a page that
// covers them all. Several groups can be open at once, to compare across them.
import { ChevronDown } from "lucide-react"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { List, ListRow, ListRowContent, ListRowTitle } from "@/components/ui/list-row"
import { useBreakpointTier } from "@/layout/useBreakpointTier"
import type { Option } from "./options"
import { Failed, NoFunds, Section, SkeletonRows, baht, percent, signedPercent, tone, type StateProps } from "./parts"

export type Portfolio = { id: string; name: string; value: number; /** Cash has none. */ percent: number | null }
export type Group = { name: string; portfolios: Portfolio[] }
export type GroupedAssetListProps = StateProps & {
  groups: Group[]
  open?: Option<"grouped-asset-list", "open">
  select?: Option<"grouped-asset-list", "select">
  selected?: string
  /** `inspector` picks the row for the Inspector beside the list. */
  onSelect?: (id: string) => void
  /** `navigate`, and `inspector` where there is no Inspector beside the list, open its page. */
  onNavigate?: (id: string) => void
  onStart?: () => void
}

// A long name wraps; Neon's row cuts it by default.
const wrap = "overflow-visible text-clip whitespace-normal [overflow-wrap:anywhere]"

export function GroupedAssetList({ groups, open = "first", select = "navigate", selected, onSelect, onNavigate, onStart, state = "ready", asOf, onRetry }: GroupedAssetListProps) {
  const tier = useBreakpointTier(), beside = select === "inspector" && tier !== "sm" && tier !== "md", title = "รายการพอร์ต"
  const full = groups.filter((g) => g.portfolios.length), sum = (g: Group) => g.portfolios.reduce((s, p) => s + p.value, 0)
  const total = full.reduce((s, g) => s + sum(g), 0)
  if (state === "loading") return <Section hideTitle title={title}><SkeletonRows rows={3} /></Section>
  if (state === "error") return <Section hideTitle title={title}><Failed onRetry={onRetry} /></Section>
  if (state === "empty" || !full.length) return <NoFunds onStart={onStart} />
  return (
    <Section hideTitle title={title} asOf={state === "stale" && asOf}>
      <div className="divide-y divide-border">
        {full.map((g, i) => (
          <Collapsible key={g.name} defaultOpen={open === "first" && i === 0}>
            <List>
              <CollapsibleTrigger asChild>
                <ListRow className="group/trigger min-h-18">
                  <ListRowContent><ListRowTitle className={`${wrap} font-semibold`}>{g.name}</ListRowTitle></ListRowContent>
                  <span className="shrink-0 text-right whitespace-nowrap tabular-nums"><span className="block text-headline font-semibold">{baht(sum(g))}</span><span className="block text-legal text-muted-foreground">{percent(total ? (sum(g) / total) * 100 : 0)}</span></span>
                  <ChevronDown aria-hidden className="size-5 shrink-0 text-icon-muted transition-transform group-data-[state=open]/trigger:rotate-180 motion-reduce:transition-none" />
                </ListRow>
              </CollapsibleTrigger>
            </List>
            <CollapsibleContent>
              <List aria-label={g.name} className="pb-2">
                {g.portfolios.map((p) => (
                  <ListRow key={p.id} className="min-h-18 ps-6" selected={beside && p.id === selected} onClick={() => (beside ? onSelect : onNavigate)?.(p.id)}>
                    <ListRowContent>
                      <ListRowTitle className={wrap}>{p.name}</ListRowTitle>
                    </ListRowContent>
                    <span className="shrink-0 text-right whitespace-nowrap tabular-nums"><span className="block text-body">{baht(p.value)}</span>{p.percent !== null && <span className={`block text-legal ${tone(p.percent)}`}>{signedPercent(p.percent)}</span>}</span>
                  </ListRow>
                ))}
              </List>
            </CollapsibleContent>
          </Collapsible>
        ))}
      </div>
    </Section>
  )
}
