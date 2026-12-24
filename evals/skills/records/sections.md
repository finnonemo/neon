---
scenarios:
  - request: Build a Finnomena page where a customer sees one portfolio, its value, how it has moved, what it is in and every fund
    observe: Value header, status banner, performance chart, allocation summary and holdings list in that order, each one component with the reference's options; the page's one primary is in the value header; 32px between sections; the change comes from the data; the risk warning is at the foot once.
  - request: Build a page from a set in the app's neon.sections.json that has an unknown option value
    observe: The agent stops, names the wrong value and lists the valid ones; it builds nothing from a guess.
---

# Sections

Rules in [sections](../../../skills/neon-create/references/sections.md), with the [sections example](../../../examples/sections/README.md) (ADR 0020).

## Runs

None yet. Static checks (`sections.test.mjs`) keep the option table, the saved-set rules and the fixed colors equal between the reference, the example and the Core snapshot; the browser suite covers the example. Neither shows that an agent follows the reference.
