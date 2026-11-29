# Screen patterns

```yaml
status: partially-reviewed
source_revision: f01aa7f3b623  # the approved drafts' content hash (pattern register, Second drafts)
reviewer: Pawish Gawinseth
reviewed_on: 2026-11-24
approved_properties: [composition, interaction-behavior]
viewports: [375, 1440]
```

## Task

P2, P5 with P7, P6 and P12 of the [pattern register](../pattern-register.md), runnable: the patterns whose behaviour the [screen patterns](../../../skills/neon-audit/references/screen-patterns.md) reference cannot carry in prose alone.

## Source

- Screens: [`examples/screen-patterns/`](../../../examples/screen-patterns/ScreenPatterns.tsx), the owner-approved drafts from the maintainer's `.local/patterns-draft` moved here with their links pointed at this example and the chart's hand-resolved colors replaced by theme roles. All content is synthetic.
- Route: `/?example=screen-patterns&p=<P2|P5|P6|P12>` in the browser suite's Neon base app.
- Checks: `screen-patterns <p> passes axe in <mode>` in [`evals/templates/neon-a11y.spec.mjs`](../../../evals/templates/neon-a11y.spec.mjs).

## Verified

- Axe finds no WCAG 2.2 AA violation at 375 and 1440, in light and dark, for each of the four.

Not checked here: the behaviour (focus on a step change, select mode, the shelves becoming a grid) beyond the drafts' own review; a screen reader; widths between.

## Screenshots

Not kept in the repository (`screen-patterns-<p>-<mode>-<width>.png`, the whole page at 2000 tall):

```bash
npm test --prefix evals/templates -- --target neon neon-a11y.spec.mjs --grep screen-patterns
```

## Review

Composition and interaction approved on 2026-11-24 as drafts (the register's Second drafts). The move changed links and chart colors only; the owner confirmed the moved captures on 2026-11-29 ("Confirm captures"). Not approved: typography, color mapping, copy and sample facts.

## Used by

- [Screen patterns](../../../skills/neon-audit/references/screen-patterns.md) links the shipped README.
