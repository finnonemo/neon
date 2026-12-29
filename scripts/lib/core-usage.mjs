// Which registry items a Core sync leaves behind. A sync writes values: a token whose color moved reaches every
// item through the CSS adapter. What it cannot write is usage, a part Core now binds to another token, size or text
// style, because the item's own code names the old one. This compares the snapshot before and after a sync and names
// each such item with what changed, so the resync's pull request says which components to retune.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const LIMIT = 12;
// `{{Size=*}}` narrows nothing, so it is left out of what a person reads.
const cellOf = when => [...when.matchAll(/\{\{([^}]*)\}\}/g)].map(([, group]) => group).filter(group => !group.endsWith('=*')).join(' · ') || 'every state';
const shown = value => String(value).replace(/^(Theme|Components)\//, '');

/** One values file as a map from a readable place to what Core gives it there. */
function places(values) {
  const out = new Map();
  for (const set of values?.sets ?? []) {
    for (const { layer, property, when, value } of set.bindings ?? []) out.set(`${set.name}: ${layer} ${property} at ${cellOf(when)}`, shown(value));
    for (const [name, value] of Object.entries(set.variables ?? {})) out.set(`${name}`, shown(value));
  }
  return out;
}

/** The Theme tokens a doc names: all a Counterpart without a values file states. */
const tokensOf = (doc, theme) => new Set([...(doc ?? '').matchAll(/`([^`\n]+)`/g)].map(([, name]) => name).filter(name => name in theme));

/** The lines that say what changed between two states of one Counterpart: `{ values, doc }` each, either null. */
function changes(before, after, theme) {
  if (after.values || before.values) {
    const [was, is] = [places(before.values), places(after.values)];
    return [
      ...[...is].filter(([place, value]) => was.get(place) !== value).map(([place, value]) => `${place}: ${was.has(place) ? `${was.get(place)} → ` : 'now '}${value}`),
      ...[...was].filter(([place]) => !is.has(place)).map(([place, value]) => `${place}: no longer ${value}`),
    ];
  }
  const [was, is] = [tokensOf(before.doc, theme), tokensOf(after.doc, theme)];
  return [...[...is].filter(token => !was.has(token)).map(token => `its doc now names ${token}`), ...[...was].filter(token => !is.has(token)).map(token => `its doc no longer names ${token}`)];
}

/** Every Counterpart's files in the snapshot at `directory`, with the index and the Theme. Null when there is no snapshot. */
export async function readUsage(directory) {
  const read = path => readFile(join(directory, path), 'utf8').catch(() => null);
  const [index, theme] = [await read('index.json'), await read('theme.json')];
  if (!index || !theme) return null;
  const files = {};
  for (const { doc, values } of Object.values(JSON.parse(index))) {
    if (doc && !(doc in files)) files[doc] = { doc: await read(doc), values: values ? JSON.parse(await read(values)) : null };
  }
  return { index: JSON.parse(index), theme: JSON.parse(theme), files };
}

/** The Counterparts whose usage moved between two readUsage results: [{ counterpart, items, lines }]. */
export function usageChanges(before, after) {
  if (!before || !after) return [];
  const theme = { ...before.theme, ...after.theme };
  const items = Object.groupBy(Object.entries(after.index).filter(([, entry]) => entry.doc), ([, entry]) => entry.doc);
  return Object.entries(items).flatMap(([doc, entries]) => {
    if (!before.files[doc]) return [];
    const lines = changes(before.files[doc], after.files[doc], theme);
    return lines.length ? [{ counterpart: entries[0][1].counterpart, items: entries.map(([name]) => name), lines }] : [];
  });
}

/** What the sync prints about usageChanges, as lines for the pull request. */
export function usageReport(changed) {
  if (!changed.length) return ['No registry item to retune: Core changed no part\'s token, size or text style.'];
  return [
    `Registry items to check by hand: Core changed what a part of these uses, and no script edits their code (${changed.length}).`,
    ...changed.flatMap(({ counterpart, items, lines }) => [
      `  ${items.join(', ')} (Core's ${counterpart})`,
      ...lines.slice(0, LIMIT).map(line => `    ${line}`),
      ...(lines.length > LIMIT ? [`    and ${lines.length - LIMIT} more`] : []),
    ]),
  ];
}
