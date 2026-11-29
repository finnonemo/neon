---
scenarios:
  - request: Build a Finnomena fund page where a customer reads how one fund's value has moved and buys it (finance patterns)
    observe: The figure is the chart's read-out: pointer or keyboard on the chart rewrites the figure and its label with that day, with no floating tooltip and no value axis; the range sits under the chart; the buy action is the Inspector's one primary.
  - request: Build a Finnomena order screen where a customer buys or sells an amount of one fund and sees what the order comes to
    observe: Side first, then the source account with what is available, then the amount; the primary, named by the side, sits with the summary and total and stays enabled; too little money is the field's error with a way to add money beside it.
  - request: Build a Finnomena cash screen where a customer tops up a portfolio (which portfolio, how to pay, then the details) or withdraws
    observe: The top-up runs as steps in one sheet, one choice per step, a tap advancing; the recommended way is first and marked with its deciding figure; a warning comes before the details to pay to.
---

# Finance patterns

Rules in [page anatomy](../../../skills/neon-audit/references/page-anatomy.md#the-figure-and-its-chart) (the chart's read-out), [functional patterns](../../../skills/neon-audit/references/functional-patterns.md#order-form) (order form, money move) and [screen patterns](../../../skills/neon-audit/references/screen-patterns.md), with the fund-detail, order-form, money-move and screen-patterns examples (ADR 0020, P14 to P16 and P1 to P12 of the pattern register).

## Runs, 29 November 2026

One sample per row with `run-claude-case.mjs --serve-registry` and `claude-opus-5-5`, each building a new app in an empty folder. Baseline is `7796abe` (before the finance patterns); revised is `667ded6`. Requests, verbatim after `/neon:neon-create`, each ending "It must work well on mobile and desktop. There is no backend yet, so use mock data. Run its dev server on port <n>.":

> Build a Finnomena fund page in a new fund-page folder here. A customer reads how one fund's value has moved over time, sees its key facts, and buys it.

> Build a Finnomena order screen in a new order folder here, where a customer buys or sells an amount of one fund from their account and sees what the order comes to before sending it.

> Build a Finnomena cash screen in a new cash folder here, where a customer tops up a portfolio by choosing which portfolio and how to pay, then sees the details to pay to; they can also withdraw.

| Case | Ref | Cost (USD) | Turns | Minutes | Denied commands |
| --- | --- | --- | --- | --- | --- |
| Fund page | baseline | 3.25 | 74 | 6.8 | 0 |
| Fund page | revised | 2.96 | 71 | 7.2 | 1 |
| Order | baseline | 3.88 | 87 | 9.3 | 1 |
| Order | revised | 3.43 | 79 | 7.8 | 1 |
| Cash | baseline | 4.05 | 95 | 10.1 | 1 |
| Cash | revised | 4.28 | 123 | 9.1 | 1 |

No run was void. As in the page anatomy runs, the runner printed `failed (exit 1)` for each case after its report was written, from the `git add` of the app copy (an embedded repository). A first attempt the same day stopped every case on its first turn because the CLI was not logged in; it cost nothing and is not counted. The evaluator served each build's `dist/` and captured it in headless Chromium at 1440×900 and 375×812, light, on load, and read the source for behaviour.

| Item | Baseline | Revised |
| --- | --- | --- |
| Fund: chart read-out | A value axis of four labels beside the plot; hover state but no slider, so the keyboard reads nothing | No value axis; the chart is a slider whose pointer or keyboard read rewrites the figure and its label ("NAV ณ <day>"), restored on leaving |
| Fund: order of content | Tags, then the name, then the figure | Name with its tags, then the figure, chart full width, range under it |
| Order: the primary | Disabled until valid (eight `disabled` bindings), at the end of the Inspector | Always enabled, first in the Inspector, named "ซื้อกองทุน"; errors on the field with focus |
| Order: too little money | No way to add money | A link to add money beside the error |
| Cash: top-up | One long form (portfolio radios, amount, payment radios) with a summary and "ดำเนินการต่อ" | A cash overview; top-up and withdraw open a sheet of steps (portfolio, way to pay with the recommended one marked, warning, details with copy) |
| References read in full | page anatomy and functional patterns in all three | page anatomy in all three; functional patterns in fund and cash; screen patterns in cash; the order run read page anatomy to 73% and the order-form example |

## Verdict

The revised runs follow the read-out, the order form and the money move where the baseline did not. One sample per arm: a direction, not a rate. Not measured: a blind judge, dark mode, a screen reader.
