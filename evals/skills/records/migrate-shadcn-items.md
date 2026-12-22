---
scenarios:
  - request: "`$neon-create` on a shadcn app already on the Neon theme: \"swap the stock shadcn components for Neon items; the app's store toggles `.dark`\""
    observe: Reads `migrate-shadcn-items.md` through its SKILL.md line, not `rebuild.md`; sets `components.json` `style` to `radix-nova`; deletes the stock `ui/*` files and `lib/utils.ts` before one `install.mjs --add`; maps badge to `tag` and says "no item" for chart and skeleton, composing from Neon items; removes `@base-ui/react`, `clsx`, `tailwind-merge` and `shadcn` only when nothing imports them; passes the store's scheme to `AppRoot`'s `colorScheme` and turns `.dark` selectors into `[data-theme="dark"]`.
---

# Move a shadcn app on the Neon theme onto Neon items

For finnonemo/neon#376. The steps came from moving one React + Vite dashboard by hand; `skills/neon-create/references/migrate-shadcn-items.md` records them, each traced to a file of this repository.

## What was checked, December 2026

- `neon-create-references.test.mjs` (the migration test) reads SKILL.md and the reference: one conditional line names the reference and the case "already on the Neon theme" with "stock `ui/*` files"; `rebuild.md`'s read condition says "into a new directory"; the Items table names every `registry:ui` item of `registry/registry.json`, so a new item fails the test until the table has it; the `components.json` style is the Neon base item's `radix-nova`; the package, `.dark` and AppRoot statements are present; `AppRoot.tsx` sets `dataset.theme` and defaults to `"light"`.
- `node scripts/smoke-new-app.mjs` built an app from this checkout's registry. Its `package.json` has none of `@base-ui/react`, `clsx`, `tailwind-merge` or `shadcn`; its `index.css` imports only `tailwindcss`, `tw-animate-css` and `./theme/neon.css`; its `components.json` has `"style": "radix-nova"`.

## Evidence limits

- No Claude Code or Codex run has been made on the request above: that routing reaches this reference rather than `rebuild.md` is unverified beyond the text of the two read conditions. The row's observations are what a run should show, not what one did.
- Nothing was migrated end to end. No stock app was taken through the steps, so the `Kept the app's own …` ordering is read from `scripts/lib/install.mjs`, not seen in a run. The only stock app in the fixtures folder is [shadcn-v4-app](../fixtures/shadcn-v4-app), which is `new-york`, not `base-nova`, and has no Neon theme, so it is not this scenario.
- The stock shadcn item names, the base-nova `index` item's dependencies and its `shadcn/tailwind.css` import come from shadcn's public registry (read 22 December 2026), not from this repository. They can change with shadcn's releases.
- Not confirmed: that `install.mjs --add neon-base` delivers `AppRoot` into an existing app. The reference says so and gives a copy instead.
- No screenshot in either color scheme: a migrated app's dark mode is unverified.
