import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SECTIONS, readSet } from '../../examples/sections/options.ts';

const read = (path) => readFile(new URL(`../../${path}`, import.meta.url), 'utf8');
const reference = await read('skills/neon-create/references/sections.md');

test('the reference lists the options the example takes, defaults first', () => {
  const listed = {};
  for (const [, section, option, values] of reference.matchAll(/^\| `([\w-]+)` \| `(\w+)` \| ([^|]+) \|/gm)) (listed[section] ??= {})[option] = [...values.matchAll(/`([\w-]+)`/g)].map((m) => m[1]);
  assert.deepEqual(listed, SECTIONS);
});

test('the reference keeps the rules an agent cannot see in the code', () => {
  assert.match(reference, /`\.elyx` file, place the whole section/);
  assert.match(reference, /never write a chance of reaching a goal/i);
  assert.match(reference, /These replace \[page anatomy\]/);
});

test('saved sets are read with their defaults, in the reference and the example', async () => {
  const shown = JSON.parse(reference.match(/```json\n([\s\S]*?)```/)[1]), shipped = JSON.parse(await read('examples/sections/neon.sections.json'));
  for (const file of [shown, shipped]) for (const name of Object.keys(file.sets)) assert.ok(readSet(file, name).length);
  assert.deepEqual(readSet(shown, 'หน้าพอร์ตลดหย่อนภาษี')[0], { section: 'value-header', options: { actions: 'one', change: 'show' } });
  assert.deepEqual(readSet({ version: 1, sets: { a: [{ section: 'performance-chart' }] } }, 'a')[0].options, { type: 'line', period: '1Y' });
});

test('a saved set with anything unknown stops and names what is valid', () => {
  const file = (entry, extra) => ({ version: 1, sets: { a: [entry] }, ...extra });
  const cases = [
    [{ version: 2, sets: {} }, 'a', /unknown version 2.*Valid versions: 1/],
    [file({}), 'b', /Unknown set "b".*"a"/],
    [file({}), 'toString', /Unknown set "toString"/],
    [file({ section: 'hero' }), 'a', /unknown section "hero".*"value-header"/],
    [file({ section: 'constructor' }), 'a', /unknown section "constructor"/],
    [file({ section: 'value-header', options: { color: 'red' } }), 'a', /unknown key "color".*"actions", "change"/],
    [file({ section: 'value-header', options: { actions: 'three' } }), 'a', /unknown actions "three".*"one", "two", "two-cart", "none"/],
    [file({ section: 'performance-chart', options: { type: 'stacked', period: '1Y' } }), 'a', /"period" works only with type "line"/],
    [file({ section: 'value-header' }, { customer: 'x' }), 'a', /unknown key "customer"/],
  ];
  for (const [input, name, message] of cases) assert.throws(() => readSet(input, name), message);
});

test('each fixed color is the Core token or palette step it names, and section code holds none', async () => {
  const css = await read('examples/sections/sections.css'), theme = JSON.parse(await read('core/theme.json')), palette = JSON.parse(await read('theme/tokens/colors.json'));
  const blocks = Object.fromEntries([...css.matchAll(/^:root(?:\[data-theme="(\w+)"\])? \{\n([\s\S]*?)^\}/gm)].map(([, mode = 'light', source]) => [mode, source]));
  assert.deepEqual(Object.keys(blocks), ['light', 'dark', 'ash', 'onyx']);
  for (const [mode, source] of Object.entries(blocks)) {
    const colors = [...source.matchAll(/^\s+--[\w-]+: (#[0-9a-f]+); \/\* (.+) \*\/$/gm)];
    assert.equal(colors.length, 25);
    for (const [, hex, token] of colors) {
      const [hue, step] = token.split('/'), value = theme[token]?.[mode].hex ?? palette[hue][step].value;
      assert.equal((hex + 'ff').slice(0, 9), (value + 'ff').slice(0, 9).toLowerCase(), `${token} in ${mode}`);
    }
  }
  for (const name of ['ValueHeader', 'StatusBanner', 'PerformanceChart', 'AllocationSummary', 'HoldingsList', 'GroupedAssetList', 'parts', 'charts', 'Sections']) {
    assert.doesNotMatch(await read(`examples/sections/${name}.tsx`), /#[0-9a-f]{6}\b|\brgba?\(/i, name);
  }
});
