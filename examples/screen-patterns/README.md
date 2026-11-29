# Screen patterns

Four of the owner-approved [screen patterns](../../skills/neon-audit/references/screen-patterns.md), runnable in the starter's layouts, for the ones whose behaviour prose carries poorly. `?p=` picks one in [ScreenPatterns.tsx](ScreenPatterns.tsx). Use them as references for the groups inside a pane and how they behave, not as templates: the content is synthetic.

| `?p=` | Pattern | Layout | What to look at |
| --- | --- | --- | --- |
| `P5` | Find one record and read it, with the record's detail ([P5.tsx](P5.tsx)) | AppShell, list and detail | Tabs with counts; one row of menu filter and search; the result count; rows by month with a tag only on an exception. The detail's order: figure and status, identity with copy, alert with its action, a band of figures, tabs over history, items and documents, a chart marked at the record's day. On narrow a tap on a row opens the record. |
| `P2` | Finish a task with a real sequence ([P2.tsx](P2.tsx)) | SimpleLayout | Progress steps first; one heading per step, which takes focus on a step change; a choice shows what it brings; the review's rows go back to their step with the answers kept; back and continue in the dock. |
| `P6` | Act on records one by one or in bulk ([P6.tsx](P6.tsx)) | SimpleLayout | The alert with its action first; status with counts and search in one row; rows with the time left and one secondary action; select mode with its own bar, a count and a confirmation; an undo in the toast. |
| `P12` | Choose among many things worth seeing ([P12.tsx](P12.tsx)) | ContentLayout | A segmented control and a category row first; shelves whose arrows reach their ends; tiles with a small chart and a follow toggle; an editorial block beside its links; the Inspector's sort, switches and chips, any of which turns the shelves into one grid. |

[charts.tsx](charts.tsx) draws Core's Line chart in SVG with the theme's positive, negative, muted and border roles ([chart.css](chart.css)); [data.ts](data.ts) holds the sample records; [parts.tsx](parts.tsx) the small pieces the screens share (a dock, a section header, tiles, chips, steps).

## What can vary

The records, labels and number of groups follow the task. The order of the groups, where the actions sit and the behaviour above don't vary.

## Verified

Axe finds no WCAG 2.2 AA violation in any of the four at 375 and 1440, in light and dark. The composition and interaction are the owner's approved drafts (2026-11-24), moved here unchanged apart from their links and chart colors.
