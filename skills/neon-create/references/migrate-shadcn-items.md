# Move a shadcn app on the Neon theme onto Neon items

Read when an app that already has the Neon theme (`src/theme/`) and stock shadcn files in `src/components/ui/` is asked to take Neon items in place: same app, same routes, same directory. A request to build the app again in a new directory is a [Rebuild](rebuild.md); a request to restyle only is [neon-redesign](../../neon-redesign/SKILL.md). Add items as [Neon base](neon-base.md#add-neon-items) says: `install.mjs --add`, never `shadcn add`.

Everything below traces to this repository, except the stock shadcn names and the base-nova facts, which come from shadcn's own registry (`https://ui.shadcn.com/r/styles/base-nova/registry.json`, read 22 December 2026) and are marked.

## Order

1. Change `components.json`, then delete the stock files, then add the Neon items. `--add` keeps any file the app already has with different content and only logs `Kept the app's own …` (`scripts/lib/install.mjs`, `installAdd`), so a stock `ui/button.tsx` or `lib/utils.ts` left in place stays and nothing is migrated.
2. Run one `--add` with every item the table maps. Read its `Kept the app's own …` line: each path listed is a stock file or one the app tuned. Delete the stock ones and add again.
3. Move the color scheme to AppRoot, change the packages, then check.

## components.json

Set `"style"` from `base-nova` to `radix-nova`. The Neon base item's `config.style` is `radix-nova` (`registry/registry.json`), and `--new` runs shadcn init with `-b radix` (`scripts/lib/install.mjs`). `--add` does not touch `style`; it only adds the `registries."@neon"` entry when it is missing and refuses one that names another release. Leave the other fields: a fresh Neon app has the same `tailwind`, `iconLibrary` and `aliases` as stock.

## Items

Names are shadcn's `ui` items. Neon items are the `registry:ui` items of `registry/registry.json`; the Core doc each follows is `registry/core-counterparts.json`. Where no item fits, apply [Neon base](neon-base.md#add-neon-items): compose Neon items and plain elements styled with Neon roles, and report the gap.

| Stock item | Neon item |
| --- | --- |
| accordion, alert, alert-dialog, avatar, button, button-group, calendar, checkbox, collapsible, dialog, dropdown-menu, field, input, input-group, label, pagination, popover, progress, radio-group, select, separator, sheet, skeleton, sonner, spinner, switch, table, tabs, textarea, toggle-group, tooltip | the item of the same name |
| badge | `tag` |
| card | `card`; for records and settings, `list-row` rows ([Neon base](neon-base.md#add-neon-items)) |
| tabs used as a filter | `segmented-control` |
| toast | `sonner` (`AppRoot` holds the one `Toaster`) |
| toggle | none alone: it installs with `toggle-group`, as a Supporting item (`meta.supporting`) |
| sidebar | no item: the `layouts` item's shell (`AppShell`'s `sidebar` and `navigation`, [scaffold](scaffold.md#starter-layouts)) |
| chart | no item: delete `ui/chart.tsx`; the chart library may stay ([Rebuild](rebuild.md#build)), colored with the `chart-colors` item per [Color a chart](../../neon-audit/references/core-rules.md#color-a-chart) |
| combobox | no item: deferred, its shadcn item depends on `@base-ui/react` (ADR 0008) |
| form | no item: `field` holds the label, helper and error text; the form library stays the app's |
| aspect-ratio, breadcrumb, carousel, command, context-menu, drawer, empty, hover-card, input-otp, item, kbd, menubar, native-select, navigation-menu, resizable, scroll-area, slider, direction, and the chat items (attachment, bubble, message-scroller, questionnaire, marker, trace, code-block, message) | no item: compose from Neon items and plain elements |

Neon has items with no stock name: `date-picker`, `list-row`, `segmented-control`, `tag`, `logo`, `layouts`, `immersive-themes` and `chart-colors`. Each import path stays `@/components/ui/<item>`, but props and exports are Neon's: inspect the installed file, as [Neon base](neon-base.md#add-neon-items) says, instead of keeping the stock call sites.

## Packages

An app that `install.mjs --new` creates has none of the packages below. Remove each when nothing in the app still imports it (search the app's source and config files first).

| Remove | Why |
| --- | --- |
| `@base-ui/react` | base-nova's primitives (its `index` item depends on it, shadcn's registry). Neon items import `radix-ui` (the registry items' `dependencies`); ADR 0008 admits only Radix. |
| `clsx`, `tailwind-merge` | Not Neon dependencies. Neon's `cn` is `createCn` from the `cn` package, with the type roles in its font-size group (`registry/lib/utils.ts`). Old stock `cn` files import them. |
| `shadcn` | A dev dependency base-nova's `index` item adds for `@import "shadcn/tailwind.css"` (shadcn's registry). Neon's `index.css` imports only `tailwindcss`, `tw-animate-css` and `./theme/neon.css`, so remove that import with the package. The installer runs shadcn through `npx` at a pinned version (`SHADCN` in `scripts/lib/registry.mjs`), never as a dependency. |

Keep `cn`, `radix-ui`, `class-variance-authority`, `lucide-react` and `tw-animate-css`: the items add them. Remove `next-themes` and a `theme-provider.tsx` if present, since `AppRoot` owns the scheme (`install.mjs` removes the vite one for the same reason). Delete a stock `src/lib/utils.ts` before adding: `export { cn } from "cn"` is the bare `cn` that drops type roles, and `--add` would keep it and only warn (`installAdd`). Keep any other export in it.

## Color scheme

`AppRoot` (`src/app/AppRoot.tsx`, with `colorScheme.ts`) takes `colorScheme: "light" | "ash" | "onyx" | "dark"`, default `"light"`, and sets `data-theme` and `style.colorScheme` on `<html>` (`registry/base/app/AppRoot.tsx`). A `.dark` class is `"dark"`; offer Ash and Onyx only where the app wants them. It also holds the one `TooltipProvider` and `Toaster`.

- Where the app's store toggled the `.dark` class, pass its value as `<AppRoot colorScheme={…}>` in `main.tsx` and delete the class toggle. An app that sets neither lets `theme.css` follow `prefers-color-scheme`; `AppRoot` sets the attribute, so the OS preference no longer decides (`theme/css/theme.css`, `:root:not([data-theme='light'])`).
- Delete the app's own `TooltipProvider` and `Toaster`.
- Every CSS selector on `.dark` becomes `[data-theme="dark"]`: `.dark .x` becomes `[data-theme="dark"] .x`, or in an app that offers Ash or Onyx, `:is([data-theme="dark"], [data-theme="ash"], [data-theme="onyx"]) .x`. This includes a chart's own selector. `neon.css` defines the `dark` variant on the same attribute, for all three dark themes, so delete the stock `@custom-variant dark (&:is(.dark *))` and leave existing `dark:` classes working until removed; add none ([Neon base](neon-base.md#styling)).
- A `:root` or `.dark` block of stock slot values duplicates `neon.css`, which aliases the slots to Neon roles; compare before deleting it.
- Not confirmed: whether `install.mjs --add neon-base` delivers `AppRoot` into an existing app (`neon-base` is a `registry:base` item). If the app lacks it, copy `registry/base/app/AppRoot.tsx` and `colorScheme.ts` to `src/app/`; it imports `@/components/ui/sonner` and `tooltip`.

## Check

- Every file in `src/components/ui/` is a Neon item ([Neon base](neon-base.md#check)); no `@base-ui/react`, `clsx`, `tailwind-merge` or `shadcn` import or package; no `.dark` selector or class toggle left.
- Build, then look at each route in both schemes by passing `colorScheme="dark"`: dark stays unverified unless it was looked at.
- Report each item added, each item with no Neon equivalent, each Neon file tuned, and each package kept.
