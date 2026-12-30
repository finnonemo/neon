#!/usr/bin/env node
// Writes the Core snapshot (GLOSSARY, ADR 0009) from a Core checkout into core/:
//   node scripts/sync-core.mjs --from <Core checkout> [--at <commit or ref>] [--compiler <Core checkout>] [--dry-run] [--subjects]
//   node scripts/sync-core.mjs --from-snapshot
// Core's repository compiles its docs for the web (ADR 0012): this runs the checkout's Web compile, as sync-block
// runs Block's bundle build, copies what it wrote and records the commit and the look the compile names and each
// file's hash. A compile that prints no look is from a Core commit too old to sync, and is refused.
// The compile refuses a checkout whose docs are not committed.
// --at compiles that commit in a temporary worktree of the checkout and removes it after, so the checkout's own
// working tree and branch stay as they are, and the snapshot is pinned to the commit named, not to what the checkout
// has checked out when the sync runs.
// --compiler runs another Core checkout's compile on the --from checkout, for a Core commit older than the compile;
// the snapshot then records the compiler's commit beside the docs'.
// Which Core doc each registry item matches is Neon's own table, registry/core-counterparts.json. The snapshot is
// never edited by hand: the repository check compares each file with the hash the sync recorded.
// It prints how far Core moved since the snapshot it replaces and the files that changed. Core's repository is
// private: its commits are named by hash, and --subjects adds their subjects, to read and not to paste.
// It prints each color role whose value the run changed, per mode: the pull request names each and its contrast.
// It names each registry item whose Counterpart changed what a part uses (scripts/lib/core-usage.mjs): the sync moves
// values, and an item's own code is retuned by hand. A dry run writes no snapshot to compare, so it leaves this out.
// It writes the palette, theme/tokens/colors.json, from Core's record of the Colors library at the commit it compiled
// (scripts/lib/core-palette.mjs), records its hash in the manifest, and prints each primitive whose value moved.
// --dry-run compiles, refuses what a sync refuses and prints the same, and writes nothing.
// --from-snapshot takes the snapshot as checked in, with no Core checkout: it writes core/index.json again from the
// Counterpart table, then all that follows the snapshot below. It is what a change to the Counterpart table, the
// Role table or the Type role table alone needs, and what settles a merge conflict in the index or the manifest.
// It takes no other flag.
// The same run writes what follows the snapshot's Theme: the Theme token export
// and the CSS adapter's colors (scripts/lib/core-theme.mjs); and what follows its
// text styles: the adapter's type sizes and line heights (scripts/lib/core-type.mjs); and the chart colors, whole
// (scripts/lib/core-charts.mjs). It also rewrites the fixed colors
// of examples/sections/sections.css from the token or palette step each one names.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { syncCore, indexCore, movedReport, SNAPSHOT_DIR, COUNTERPARTS_FILE } from './lib/core-snapshot.mjs';
import { PALETTE_FILE, paletteChanges, paletteReport, paletteCount } from './lib/core-palette.mjs';
import { writeCoreTheme, writeSectionColors, changedRolesReport, SECTION_COLORS, THEME_EXPORT, ADAPTER } from './lib/core-theme.mjs';
import { writeCoreCharts, CHART_COLORS } from './lib/core-charts.mjs';
import { writeCoreType } from './lib/core-type.mjs';
import { readUsage, usageChanges, usageReport } from './lib/core-usage.mjs';
import { registryComponents } from './lib/registry.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const option = name => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const from = option('--from');
const fromSnapshot = args.includes('--from-snapshot');
const dryRun = args.includes('--dry-run');
// --from-snapshot compiles no Core checkout: it refuses the sync's flags rather than ignore them.
const syncFlags = ['--from', '--at', '--compiler', '--dry-run', '--subjects'];
if (fromSnapshot ? syncFlags.some(flag => args.includes(flag)) : !from) {
  console.error('Usage: node scripts/sync-core.mjs --from <Core checkout> [--at <commit or ref>] [--compiler <Core checkout>] [--dry-run] [--subjects]\n       node scripts/sync-core.mjs --from-snapshot');
  process.exit(2);
}
try {
  const snapshot = {
    out: resolve(root, SNAPSHOT_DIR),
    items: await registryComponents(root),
    counterparts: JSON.parse(await readFile(resolve(root, COUNTERPARTS_FILE), 'utf8')),
  };
  if (fromSnapshot) {
    const index = await indexCore(snapshot);
    console.log(index.changed
      ? `Wrote ${SNAPSHOT_DIR}/index.json from ${COUNTERPARTS_FILE}, and its hash and the seal in ${SNAPSHOT_DIR}/snapshot.json.`
      : `${SNAPSHOT_DIR}/index.json already follows ${COUNTERPARTS_FILE}: it is as it was.`);
  } else {
    const before = await readUsage(snapshot.out);
    const { commit, compiler, look, files, leftOut, moved, palette } = await syncCore({
      ...snapshot,
      from: resolve(from),
      at: option('--at'),
      compiler: option('--compiler') && resolve(option('--compiler')),
      write: !dryRun,
    });
    if (dryRun) console.log(`Dry run: nothing is written. The Theme export and the adapter are not written or checked.`);
    console.log(`${dryRun ? 'Would write' : 'Wrote'} ${files.length} files to ${SNAPSHOT_DIR}/ from Core ${commit}${compiler ? `, compiled by Core ${compiler}` : ''}.`);
    console.log(`Core compiled it at the look iOS=${look.iOS ? 'True' : 'False'}, text size ${look.textSize}.`);
    for (const line of movedReport(moved, commit, { subjects: args.includes('--subjects') })) console.log(line);
    if (!dryRun) for (const line of usageReport(usageChanges(before, await readUsage(snapshot.out)))) console.log(line);
    const byStanding = Object.groupBy(Object.keys(leftOut), name => leftOut[name]);
    for (const [standing, names] of Object.entries(byStanding)) console.log(`Left out, ${standing}: ${names.join(', ')}.`);
    const held = await readFile(resolve(root, PALETTE_FILE), 'utf8').catch(() => null);
    if (!dryRun) await writeFile(resolve(root, PALETTE_FILE), palette);
    for (const line of paletteReport(paletteChanges(held, palette), { count: paletteCount(palette), written: !dryRun })) console.log(line);
    if (dryRun) process.exit(0);
  }
  const { changed } = await writeCoreTheme(root);
  await writeCoreType(root);
  console.log(`Wrote ${THEME_EXPORT} and the colors of ${ADAPTER} from the snapshot's Theme, and its type sizes and line heights from the snapshot's text styles. Rebuild the registry: node scripts/build-registry.mjs`);
  for (const line of changedRolesReport(changed)) console.log(line);
  const charts = await writeCoreCharts(root);
  console.log(charts.length ? `Wrote ${CHART_COLORS} from the snapshot's chart colors. Changed: ${charts.join(', ')}.` : `No color of ${CHART_COLORS} changed.`);
  if (await writeSectionColors(root)) console.log(`Wrote the fixed colors of ${SECTION_COLORS} from the tokens and palette steps it names.`);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
