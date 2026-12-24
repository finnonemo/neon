# Screen patterns

Read when a new functional screen's task matches one below: the owner-approved composition of the groups inside its panes. Each is a default, not a template: [page anatomy](page-anatomy.md) gives the layout and pane roles, [functional patterns](functional-patterns.md) the parts (rows, actions, overlays, states), and Core's docs the components. Under `composition: 'preserve'` a miss is an observation. Groups are in reading order.

## Set up one thing with sensible defaults (value-row form)

Simple layout. A title and one line of help, with a way to save a draft in the title row. The name field first; its optional part sits behind a small action. Then rows of icon, label and current value, each editing in a bottom sheet and returning its value to the row. A choice that needs a sentence to decide takes tiles. A split dock; on narrow it shows two actions.

## Finish a task with a real sequence (stepped form)

Simple layout. Progress steps first. One heading per step, which takes focus when the step changes. A choice shows what it brings under it. Fields in groups. The last step is a review whose rows each go back to their step, with the answers kept. Back and continue in the dock. The reviewed [screen patterns](../../../examples/screen-patterns/README.md) example runs it (`?p=P2`).

## Enter much related information (long form)

Simple layout. Numbered sections, each with one header row. A choice of few takes tiles; an unavailable tile stays visible, disabled, with its reason. A repeatable group (people, items) folds each entry to one line with its share, shows the sum in the section's header and puts its add action under the group. Checkbox groups run in columns that follow the pane. Files show their progress. The dock holds the one primary.

## Check the result while filling in (form with summary)

Content layout. A segmented control first when the form has kinds. Rows that carry their own change action; amount chips that fill the field, with the figure in the section's header; date choices as tiles; optional settings fold to their current value. The Inspector holds the one primary, then live facts and the total; on narrow the total sits over the primary in the dock. The [order form](../../../examples/order-form/README.md) is this pattern with money.

## Find one record and read it (filtered list and detail)

Detailed layout. List: tabs with counts; menu filters and search in one row that stays in view; the result count; rows grouped by period, with a tag only on an exception. Detail: the figure and status first, the record's identity with a copy action, an alert with its action when something needs one, a band of figures, then tabs over its history (vertical progress with times), its line items (which open), a chart marked at the record's moment and its documents. On narrow a tap on the row opens the record; nothing else repeats that. The reviewed [screen patterns](../../../examples/screen-patterns/README.md) example runs it (`?p=P5`).

## Act on records one by one or in bulk (work queue)

Simple layout. An alert with its action first when the queue needs attention. Status with counts and search in one row that stays in view. Rows show the time left or progress and one secondary action. Selecting several swaps in a selection bar of its own, with the bulk action and a count; a bulk action that cannot be undone asks for confirmation. The reviewed [screen patterns](../../../examples/screen-patterns/README.md) example runs it (`?p=P6`).

## See where things stand (overview of figures)

Content layout. The title names the scope; the main figure first, its chart and the range under it. An alert with its action. A verdict as a heading ("2 of 3 targets met") with each criterion under its figure. A share chart whose legend is a list, each row ending in its own action or status. Tabs over a table that becomes two-line rows on narrow. Action rows in the Inspector with an icon and their state. A balance page without an Inspector puts its action row (one primary, then secondaries) right under the figure. A page about what a customer holds is built from [sections](../../neon-create/references/sections.md) instead.

## Change how something works (settings)

List and detail. List rows state their current value. Detail: tiles for a mode; a radio shows its own fields when chosen; a field of removable values; switches save at once, while an edit that needs several values opens a dialog whose Save waits for a change. A required option shows locked on, not hidden.

## Loading, nothing, failure (screen states)

The skeleton keeps the final geometry, a faded chart included. An empty result under filters keeps the filters live and adds no action. First use offers one action; an error offers one way back.

## Decide or edit without leaving (dialog)

A sheet or dialog keeps its heading and actions fixed while its content scrolls. Long text; steps; or a band of figures over a checkbox tree whose selected count is in the primary's label.

## Choose among many things worth seeing (browsing)

Content layout. A segmented control and a category row first. Shelves, each with arrows that reach its ends and a way to the full set. Tiles that carry a small line chart and a follow toggle. An editorial block beside its links. The Inspector holds sort, switches and filter chips; any of them turns the shelves into one grid. The reviewed [screen patterns](../../../examples/screen-patterns/README.md) example runs it (`?p=P12`).

## Finance pages

An item page with a live chart, an order form and a money move are in [page anatomy](page-anatomy.md#the-figure-and-its-chart) and [functional patterns](functional-patterns.md#order-form), with their examples.
