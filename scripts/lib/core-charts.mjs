// The chart colors Neon ships (ADR 0023): theme/css/chart-colors.css, the chart-colors registry item's file. It is
// written whole from the Core snapshot: the Charts library's colors (core/charts.json) and the Theme's Domain sets
// (core/theme.json), each as a custom property with a value in Core's four themes. checkCoreCharts is the repository
// check that refuses the file when it no longer equals the snapshot.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { cssColor } from './colors.mjs';
import { SNAPSHOT_DIR } from './core-snapshot.mjs';

export const CHART_COLORS = 'theme/css/chart-colors.css';
const SNAPSHOT_CHARTS = `${SNAPSHOT_DIR}/charts.json`;
const SNAPSHOT_THEME = `${SNAPSHOT_DIR}/theme.json`;

/** A Core color's custom property: `Chart/chart-line-01` is `--chart-line-01`, `Domain/Tax saving/ssf` `--domain-tax-saving-ssf`. */
export const chartProperty = token => `--${token.replace(/^Chart\//, '').replace(/[\s/]+/g, '-').toLowerCase()}`;

/** The stylesheet, from the snapshot's charts and Theme. A color that aliases another one of these gets no property of its own. */
export function chartColors(charts, theme) {
  const tokens = Object.entries({ ...charts, ...Object.fromEntries(Object.entries(theme).filter(([name]) => name.startsWith('Domain/'))) })
    .filter(([, modes]) => !modes.light.via);
  const seen = new Map();
  for (const [token] of tokens) {
    const property = chartProperty(token);
    if (seen.has(property)) throw new Error(`${token} and ${seen.get(property)} would both be ${property} in ${CHART_COLORS}.`);
    seen.set(property, token);
  }
  const lines = (mode, indent) => tokens.map(([token, modes]) => {
    if (!modes[mode]) throw new Error(`${token} has no ${mode} color in the Core snapshot, so ${CHART_COLORS} cannot give it one.`);
    return `${indent}${chartProperty(token)}: ${cssColor(modes[mode].hex)};`;
  }).join('\n');
  // The OS-preference block also matches a page on Ash or Onyx, so the blocks that name a theme come after it, as in theme.css.
  return `/**
 * Core's chart colors in its four themes: the Charts library's (--chart-*, --mutual-fund-*, --dividend-*) and the
 * Theme's domain sets (--domain-*). Written whole by Neon's Core sync: edit nothing here. Which part of a chart takes
 * which color is in the skills' core-rules.md, "Color a chart".
 */
:root {
${lines('light', '  ')}
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
${lines('dark', '    ')}
  }
}
${['dark', 'ash', 'onyx'].map(mode => `
:root[data-theme='${mode}'] {
${lines(mode, '  ')}
}
`).join('')}`;
}

async function fromSnapshot(root) {
  const json = async path => JSON.parse(await readFile(join(root, path), 'utf8'));
  const charts = await json(SNAPSHOT_CHARTS).catch(error => {
    if (error.code !== 'ENOENT') throw error;
    throw new Error(`The Core snapshot has no ${SNAPSHOT_CHARTS}: its Core commit is from before the compile wrote the chart colors. Sync a newer one.`);
  });
  return chartColors(charts, await json(SNAPSHOT_THEME));
}

/** Writes the chart colors from the Core snapshot in `root`. Returns the properties it added, removed or changed. */
export async function writeCoreCharts(root) {
  const css = await fromSnapshot(root);
  const values = text => {
    const found = {};
    for (const [, property, value] of text.matchAll(/^\s+(--[\w-]+): (.+);$/gm)) found[property] = [...(found[property] ?? []), value];
    return found;
  };
  const [was, is] = [values(await readFile(join(root, CHART_COLORS), 'utf8').catch(() => '')), values(css)];
  await writeFile(join(root, CHART_COLORS), css);
  return [...new Set([...Object.keys(was), ...Object.keys(is)])].filter(property => String(was[property]) !== String(is[property]));
}

/** Refuses chart colors that do not equal the Core snapshot's. */
export async function checkCoreCharts(root) {
  if (await readFile(join(root, CHART_COLORS), 'utf8') !== await fromSnapshot(root)) {
    throw new Error(`${CHART_COLORS} does not equal the Core snapshot's chart colors. Re-run node scripts/sync-core.mjs --from-snapshot; the file is not edited by hand.`);
  }
}
