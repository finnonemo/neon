# Sections

Six page sections with fixed options, for a page about what a customer holds. Rules and options are in the [sections reference](../../skills/neon-create/references/sections.md); this is each section as a component, to copy into an app and give its data. All content is synthetic.

| File | Section | Built from | Drawn here, as Neon has no item yet |
| --- | --- | --- | --- |
| [ValueHeader.tsx](ValueHeader.tsx) | `value-header` | `button` | Core's Large Title value; the 56px icon button |
| [StatusBanner.tsx](StatusBanner.tsx) | `status-banner` | `alert`, `button` | Core's Caution statuses, Secondary hierarchy and a button under the text |
| [PerformanceChart.tsx](PerformanceChart.tsx) | `performance-chart` | `segmented-control` | The three charts and their legend |
| [AllocationSummary.tsx](AllocationSummary.tsx) | `allocation-summary` | | Allocation bar and donut |
| [HoldingsList.tsx](HoldingsList.tsx) | `holdings-list` | `toggle-group`, `tag`, `button` | The rows, the empty state |
| [GroupedAssetList.tsx](GroupedAssetList.tsx) | `grouped-asset-list` | `list-row`, `collapsible` | |

To copy a section, take its file with [parts.tsx](parts.tsx), [options.ts](options.ts) and [sections.css](sections.css), and [charts.tsx](charts.tsx) for a chart or an allocation. `sections.css` takes its chart and asset colors from the `chart-colors` item, so add that too. [Sections.tsx](Sections.tsx) shows how pages place them, [data.ts](data.ts) the shape of their data and [neon.sections.json](neon.sections.json) two saved sets, which `readSet` in `options.ts` checks.

| `?page=` | View |
| --- | --- |
| `one` | One portfolio in `SimpleLayout`, built from the set `?set=` names. `&several` gives the banner three notices |
| `all` | Every portfolio in `ContentLayout`, the picked one in the Inspector |
| `board` | Every option and state; `&section=<id>` keeps one section |

`&state=loading`, `empty`, `error` or `stale` puts a page in that state.

## What can vary

The sections a page uses, their options, labels and data. The order inside a section, its spacing, its button widths and its states don't vary.

Before customers see it: a change (`amount`, `percent`) must come from the service with a definition the investment team has confirmed, and `forecast` needs their method and Compliance's wording. Its shares read `00%` here so they can't pass for real ones.

## Verified

Axe finds no WCAG 2.2 AA violation in either page or the board at 375 and 1440, in light and dark. Every option and state fits at 320, 375, 500, 988 and 1440. The chart, the periods, the filter's way back, the grouped banner and picking a portfolio are tested in the browser. Not checked: a screen reader, a phone.
