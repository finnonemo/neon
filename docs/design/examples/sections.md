# Sections

```yaml
status: partially-reviewed
source_revision: draft of 2026-12-24, kept outside this repository
reviewer: Pawish Gawinseth
reviewed_on: 2026-12-24
approved_properties: [composition, interaction-behavior]
viewports: [375, 1440]
```

## Task

Build the parts of a page about what a customer holds the same way each time, from fixed options, and let an employee save their own sets of them.

## Source

- Screens: [`examples/sections/`](../../../examples/sections/Sections.tsx). All content is synthetic.
- Route: `/?example=sections&page=<one|all|board>` in the browser suite's Neon base app; `&state=` and `&set=` as its [README](../../../examples/sections/README.md) says.
- Checks: `sections <page> passes axe in <mode>` in [`evals/templates/neon-a11y.spec.mjs`](../../../evals/templates/neon-a11y.spec.mjs), layout and behaviour in [`evals/templates/sections.spec.mjs`](../../../evals/templates/sections.spec.mjs), and the option table, saved sets and fixed colors in [`evals/skills/sections.test.mjs`](../../../evals/skills/sections.test.mjs).

## Verified

- Axe finds no WCAG 2.2 AA violation in the three views at 375 and 1440, in light and dark.
- Every option and state stays inside its section with no cut text at 320, 375, 500, 988 and 1440.

Not checked: a screen reader, a phone, 200% text, widths from 1920.

## Screenshots

Not kept in the repository (`sections-<page>-<mode>-<width>.png`):

```bash
npm test --prefix evals/templates -- --target neon neon-a11y.spec.mjs --grep "sections (one|all|board)"
```

## Review

The owner approved composition and interaction on 2026-12-24 ("อนุมัติตามที่แนะนำ") from an HTML draft shown at 375 and 1440 with its states. The coded captures have not been reviewed. Not approved: typography, color mapping, copy and sample facts, and what the draft did not show: `stack`, a failed or loading Inspector, and widths from 1920.

Where the code differs from the draft:

- A neutral line has no area under it, as Core names no value for one.
- The filter and the periods are Neon's items, so their size and shape are theirs. `two` stacks at 375, because its labels do not fit side by side at the Button's own padding.

Open: what a change counts (money added and withdrawn, fees), and the forecast's method, shares and wording. The investment team and Compliance decide both.

## Used by

- [Sections](../../../skills/neon-create/references/sections.md), which neon-create links.
