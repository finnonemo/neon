# Fund detail

```yaml
status: partially-reviewed
source_revision: 9ed8918
reviewer: Pawish Gawinseth
reviewed_on: 2026-11-28
approved_properties: [composition, interaction-behavior]
viewports: [375, 1440]
```

## Task

Pattern P14 of the [pattern register](../pattern-register.md): see how one fund is doing, then act on it. It answers where the figure, the chart, its range and the actions go on an item page.

## Source

- Screen: [`examples/fund-detail/FundDetail.tsx`](../../../examples/fund-detail/FundDetail.tsx), with its chart in [`LineChart.tsx`](../../../examples/fund-detail/LineChart.tsx), built from Neon registry items (`button`, `segmented-control`, `list-row`) in `ContentLayout`. All content is synthetic. The browser suite copies this folder into its Neon base app.
- Route: `/?example=fund-detail` in the browser suite's Neon base app.
- Checks: `fund-detail example passes axe in <mode>, and its chart reads by keyboard` in [`evals/templates/neon-a11y.spec.mjs`](../../../evals/templates/neon-a11y.spec.mjs).

## Why each part sits where it does

In the shipped [README](../../../examples/fund-detail/README.md).

## Verified

- Axe finds no WCAG 2.2 AA violation at 375 and 1440, in light and dark.
- From the keyboard, Home on the chart rewrites the figure and its label to the range's first day; leaving the chart restores the latest NAV.
- Nothing in the content pane is wider than the pane at 375 and 1440.

Not checked: a screen reader pass, widths between 375 and 1440, 200% text.

## Screenshots

Not kept in the repository. Run the browser suite and open `.local/evals/templates/neon/test-results/` (`fund-detail-<mode>-<width>.png`, the whole page at 2000 tall, and `-reading.png`, the figure while a day is read):

```bash
npm test --prefix evals/templates -- --target neon neon-a11y.spec.mjs --grep fund-detail
```

## Review

Composition and interaction approved on 2026-11-28 ("Approve P14"), from the captures above at 375 and 1440, light and dark, with a day read from the chart. Not approved: typography and color mapping (the chart's colors, first resolved by hand, now take the theme's positive, negative, muted and border roles in [chart.css](../../../examples/fund-detail/chart.css), owner's choice on 2026-11-29; the mapping itself awaits review), copy and sample facts, and what the captures did not show (widths between, a screen reader, 200% text). With the approval it may reach the skills ([ADR 0020](../../adr/0020-approved-functional-patterns-reach-skills-and-examples-before-the-gate.md)).

## Used by

- [The figure and its chart](../../../skills/neon-audit/references/page-anatomy.md#the-figure-and-its-chart) links the shipped README.
