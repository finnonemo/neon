# Chart colors ship as an item of colors only

> Status: Accepted, 2026-12-30. The owner asked for Core's chart colors that day, and accepted them as an exception after being told they cross the hold in [ADR 0015](0015-neon-holds-at-bug-fixes-until-the-web-gate.md).

An app that draws a chart had to copy each chart color from Core's docs by hand, in each theme, and some had no value in any file Neon carries. Core's Charts library is apart from its Theme, and the Core sync read the Theme alone.

## Decisions

- **Core compiles its chart colors, and the snapshot holds them** in `core/charts.json`, in the shape of `core/theme.json`. A change in Core reaches Neon with the next sync.
- **The `chart-colors` item gives them as CSS variables,** in the four themes: 30 chart colors, 25 mutual fund shades, 6 dividend levels, and the 41 colors of the Theme's domain sets. The Core sync writes the file whole. An app without a chart does not install it, so the theme item does not grow.
- **Only colors with a value in every theme are in it.** Core's Monochromatic, Diverging and Alert palettes, and the Categorical ones past `Full/10`, have one value for every theme. Core checked them: most of their dark steps can't be seen on a dark page. `Categorical/Full/01` to `10` are the comparison lines under another name, so they get no variable of their own.
- **There is still no chart component.** Issue #377 chose a documented pattern over an item, and that stands.
- **No Tailwind utilities.** A chart takes its colors as SVG attributes or JS props, which read a CSS variable.

## Considered

- **Put them in the theme item:** rejected. Every app would carry about 500 more lines for charts it may not have.
- **Read Core's chart files in Neon's sync, with no change in Core:** rejected. A change to them would start no sync, and Neon would hold a second reading of Core's files.
- **Ship every palette:** rejected, for the dark themes above.
