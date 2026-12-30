// The chart colors Neon ships, written from the Core snapshot (scripts/lib/core-charts.mjs, ADR 0023).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chartColors, chartProperty, checkCoreCharts, writeCoreCharts } from '../../scripts/lib/core-charts.mjs';

const four = (light, ash, onyx, dark) => ({ light: { hex: light }, ash: { hex: ash }, onyx: { hex: onyx }, dark: { hex: dark } });
const line = four('#111111FF', '#222222FF', '#333333FF', '#44444480');
const CHARTS = {
  'Chart/chart-line-01': line,
  'Mutual fund/fixed-income/01': four('#AA0000FF', '#BB0000FF', '#CC0000FF', '#DD0000FF'),
  'Categorical/Full/01': Object.fromEntries(Object.entries(line).map(([mode, value]) => [mode, { via: 'Chart/chart-line-01', ...value }])),
};
const THEME = { 'Text/text-primary': line, 'Domain/Tax saving/ssf': line };

async function repository(t, charts = CHARTS) {
  const root = await mkdtemp(join(tmpdir(), 'neon-core-charts-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'core'), { recursive: true });
  await mkdir(join(root, 'theme/css'), { recursive: true });
  if (charts) await writeFile(join(root, 'core/charts.json'), JSON.stringify(charts));
  await writeFile(join(root, 'core/theme.json'), JSON.stringify(THEME));
  return root;
}
const FILE = 'theme/css/chart-colors.css';

test('each chart and domain color is a variable in light, the OS dark block and the three named themes', () => {
  const css = chartColors(CHARTS, THEME);
  const values = [...css.matchAll(/--chart-line-01: (.+);/g)].map(([, value]) => value);
  assert.deepEqual(values, ['rgb(17, 17, 17)', 'rgba(68, 68, 68, 0.502)', 'rgba(68, 68, 68, 0.502)', 'rgb(34, 34, 34)', 'rgb(51, 51, 51)']);
  // The OS block matches a page on Ash or Onyx, so the named themes come after it.
  assert.deepEqual([...css.matchAll(/^\s*(:root.*) \{$/gm)].map(([, selector]) => selector),
    [':root', ":root:not([data-theme='light'])", ":root[data-theme='dark']", ":root[data-theme='ash']", ":root[data-theme='onyx']"]);
  assert.match(css, /--mutual-fund-fixed-income-01: /);
  assert.match(css, /--domain-tax-saving-ssf: /);
  assert.doesNotMatch(css, /categorical|text-primary/, 'an alias and the rest of the Theme get no variable');
});

test('refuses a color with a theme missing and two tokens with one name', () => {
  const { onyx, ...three } = line;
  assert.ok(onyx);
  assert.throws(() => chartColors({ 'Chart/chart-axis': three }, {}), /Chart\/chart-axis has no onyx color/);
  assert.throws(() => chartColors({ 'Mutual fund/a': line, 'Mutual/fund/a': line }, {}), /Mutual\/fund\/a and Mutual fund\/a would both be --mutual-fund-a/);
});

test('a write reports the variables that moved, and the check refuses a hand edit and a snapshot without the colors', async t => {
  const root = await repository(t);
  assert.deepEqual(await writeCoreCharts(root), ['--chart-line-01', '--mutual-fund-fixed-income-01', '--domain-tax-saving-ssf']);
  assert.deepEqual(await writeCoreCharts(root), []);
  await checkCoreCharts(root);
  const css = await readFile(join(root, FILE), 'utf8');
  await writeFile(join(root, FILE), css.replace('rgb(17, 17, 17)', 'rgb(0, 0, 0)'));
  await assert.rejects(checkCoreCharts(root), /chart-colors\.css does not equal the Core snapshot's/);
  const { 'Mutual fund/fixed-income/01': gone, ...rest } = CHARTS;
  assert.ok(gone);
  await writeFile(join(root, 'core/charts.json'), JSON.stringify(rest));
  await writeFile(join(root, FILE), css);
  assert.deepEqual(await writeCoreCharts(root), ['--mutual-fund-fixed-income-01']);
  await assert.rejects(writeCoreCharts(await repository(t, null)), /has no core\/charts\.json/);
});

test('the shipped file has every chart, mutual fund, dividend and domain color of the snapshot', async () => {
  const read = async path => readFile(new URL(`../../${path}`, import.meta.url), 'utf8');
  const [css, charts, theme] = [await read(FILE), JSON.parse(await read('core/charts.json')), JSON.parse(await read('core/theme.json'))];
  const tokens = [...Object.keys(charts).filter(token => !token.startsWith('Categorical/')), ...Object.keys(theme).filter(token => token.startsWith('Domain/'))];
  for (const token of tokens) assert.equal(css.split(`${chartProperty(token)}: `).length - 1, 5, token);
  for (const [token, modes] of Object.entries(charts)) if (token.startsWith('Categorical/')) assert.ok(charts[modes.light.via], token);
});
