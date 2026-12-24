# Sections

Read when a page shows what a customer holds (a portfolio, all their portfolios, a plan's value), when the request names a section or a saved set, or when the app has a `neon.sections.json`. A **section** is one part of a page with fixed options: the same options give the same part every time. The six below are the owner-approved default at narrow and wide, not a template: say in the design thesis where a task needs something else.

The reviewed [sections](../../../examples/sections/README.md) example has each one as a component to copy and adapt. Read its README, then the files of the sections you use.

## Sections and options

The first value is the default.

| Section | Option | Values | Shows |
| --- | --- | --- | --- |
| `value-header` | `actions` | `one` · `two` · `two-cart` · `none` | How much there is, and the page's buttons |
| `value-header` | `change` | `show` · `hide` | |
| `status-banner` | `multiple` | `group` · `stack` | What the customer has to know or do |
| `performance-chart` | `type` | `line` · `stacked` · `forecast` | How the value changed, what it is made of, where it may go |
| `performance-chart` | `period` | `1Y` · `1D` · `1W` · `1M` · `3M` · `6M` · `YTD` · `3Y` · `MAX` | With `line` only; the control lists periods from short to long |
| `performance-chart` | `target` | `hide` · `show` | With `forecast` only |
| `allocation-summary` | `type` | `bar` · `donut` · `compare` | What the money is in |
| `holdings-list` | `filter` | `none` · `asset` · `tax` | Every fund in one portfolio |
| `holdings-list` | `tag` | `none` · `tax` | |
| `grouped-asset-list` | `open` | `first` · `none` | Every portfolio, by group |
| `grouped-asset-list` | `select` | `navigate` · `inspector` | |

- **One portfolio**: value header, status banner, performance chart, allocation summary, holdings list, in that order, in `SimpleLayout`. A portfolio's Overview uses `two-cart`.
- **All portfolios**: value header, then the grouped asset list in place of the holdings list, in `ContentLayout` with `select: inspector`. The Inspector shows the picked portfolio's value, its return, one secondary button to open it and an allocation summary, never a second value header.
- Leave out a section the page does not need. Ask only when the request leaves the page's purpose open; otherwise build from the defaults and name the options you chose.

## Building one

- **One section is one component** that takes the options as props, with its spacing and button widths inside it. Copy it from the example into the app and give it the app's data. `@neon` has no section item to install.
- **In a `.elyx` file, place the whole section**, never its buttons one by one: a `Button` placed there ignores `className` and does not stretch to its instance's width.
- Options are the table's and nothing else. Colors, sizes, spacing, warnings and anything the data decides (gain or loss, a banner's status, hierarchy and action) are not options.
- Asset and chart colors come from the example's `sections.css`, which names the Core token or palette step behind each ([Color a chart](../../neon-audit/references/core-rules.md#color-a-chart)), until Neon's theme has them. An asset keeps one color across the page.

## Rules every section shares

These replace [page anatomy](../../neon-audit/references/page-anatomy.md) where the two differ, on a page built from sections only; the rest of page anatomy still holds.

| Page anatomy | On a page built from sections |
| --- | --- |
| The Inspector holds the one primary | The value header holds it. Buttons elsewhere are secondary and small, and never repeat it |
| The figure is the chart's read-out, with no value axis | The chart has a read-out row of its own; `stacked` and `forecast` have a value axis from zero |
| A hairline between sections | 32px between sections, no hairline |
| An overview section previews five rows and opens the rest | The holdings list shows every fund |

- **Figures**: `412,380.50 ฿`; a change carries its sign and the percent in brackets does not, `+2,046.80 ฿ (0.50%)`. Unknown is `-- ฿`, never zero. A figure is never cut or broken across lines; a long name wraps.
- **A change is data.** Take the amount and percent from the service. Never work them out as the last value less the first: money the customer added would read as profit. What the figure counts is still with the investment team, so list it as unconfirmed in the handoff. These pages are Investment Content, so [readiness](../../neon-audit/references/readiness.md) asks for a compliance review.
- **Risk warning**: a page with returns or a forecast ends with `การลงทุนมีความเสี่ยง ผู้ลงทุนควรศึกษาข้อมูลก่อนตัดสินใจลงทุน`, once. A forecast also says beside the chart where the estimate comes from, with its own warning.
- **A forecast is not ready for customers.** Its method, its bands' shares and its wording need the investment team and Compliance. Build it with marked placeholders, never write a chance of reaching a goal, and say so in the handoff.
- Color is never the only signal, and every control takes a press in at least 48px.

## States

| State | What shows |
| --- | --- |
| Loading | Placeholders in the final shape. The page announces it once. The value header keeps its buttons; a banner shows nothing and holds no room; when a customer changes the period, the control and its focus stay |
| Empty | Value header `0.00 ฿` with no change. Holdings and grouped lists become the empty state, heading and filter included. A chart keeps its grid; an allocation its empty track or ring |
| Failed | `โหลดข้อมูลไม่สำเร็จ` and `ลองอีกครั้ง` in that section's place, its heading kept; the other sections still work. A failed banner says the status could not be checked, never that all is well |
| Old data | The last values with their date, `ข้อมูล ณ <date>`; in the value header the date takes the place of `วันนี้` |
| No match in a filter | The filter stays, with `ไม่มีกองทุนในกลุ่มนี้` and `ดูทั้งหมด`, which returns focus to the first filter |

## Each section

- **Value header**: once per page, first, centred. A button that buys, sells or moves money always has a label; only the cart is an icon. When the section is too narrow for the labels, `two` stacks; `two-cart` gives the primary a row, then the secondary with the cart.
- **Status banner**: under the value header, and absent when there is nothing to say. Several notices become one banner in the most urgent one's color, opening in place: error, warning, caution major, caution minor, info, success. `stack` is for a rebalancing page and three notices at most. Announced politely.
- **Performance chart**: read by pointer, or by the arrow keys, Home and End; letting go restores it. `stacked` takes three assets at most.
- **Allocation summary**: two to nine parts, the ninth and later folded into `อื่นๆ`; the percents shown add up to 100.00. `compare` only when there is a recommendation.
- **Holdings list**: two columns at every width, largest value first, then by code. Make rows Neon's `ListRow` when they open the fund.
- **Grouped asset list**: several groups can be open at once; an empty group is left out; cash has no return. Where the shell shows one pane, `inspector` opens the detail instead and no row is marked.

## Saved sets

An employee can name an order of sections and their options and reuse it. A **set** lives in their app, in `neon.sections.json` at the project root, never in Neon:

```json
{
  "version": 1,
  "sets": {
    "หน้าพอร์ตลดหย่อนภาษี": [
      { "section": "value-header", "options": { "actions": "one" } },
      { "section": "allocation-summary", "options": { "type": "bar" } },
      { "section": "holdings-list", "options": { "filter": "tax", "tag": "tax" } }
    ]
  }
}
```

- **Using one**: a named set is built as written. When the request names none and the file has sets, name them and Neon's default in your reply and build the default.
- **Saving one**: only when the employee asks. Add it to the file and leave the other sets as they are; ask before replacing one of the same name.
- **An unknown version, set, section, option or value stops the build**: name it and list the valid ones. Never guess the nearest. `readSet` in the example's `options.ts` does this.
- A set holds sections, their order and their options. No customer data, copy, colors or sizes go in it.
