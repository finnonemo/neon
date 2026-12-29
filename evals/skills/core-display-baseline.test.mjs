// The display items' property tables against Core's documented values, from
// core/components/<name>.md at the pinned commit. Each expected value is the doc's, never read
// back through the table.
// Colors are named by their Core Theme token; the tokens' values are held by core/theme.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import { coreBaseline } from '../templates/core-baseline.mjs';
import { dividerCell } from '../templates/core/divider.mjs';
import { progressCell } from '../templates/core/progress-bar.mjs';
import { spinnerCell } from '../templates/core/progress-circle.mjs';
import { tagCell } from '../templates/core/display-tag.mjs';
import { avatarCell } from '../templates/core/avatar.mjs';
import { listCell } from '../templates/core/list-item.mjs';
import { tableCell } from '../templates/core/table.mjs';
import { tabCell } from '../templates/core/tabs.mjs';
import { accordionCell } from '../templates/core/accordion.mjs';
import { paginationCell } from '../templates/core/pagination.mjs';
import { readFile } from 'node:fs/promises';

const NONE = 'rgba(0, 0, 0, 0)';
const tokens = (cell, names) => coreBaseline(cell, 'token', names);

// Divider: a 1px Line filled with Border/border-subtle; the line is a fill, not a stroke.
test('a separator is Core\'s Divider: a 1px line filled with Border/border-subtle, inset or not', async () => {
  const line = { h: 1, border: { width: 0, color: NONE } };
  for (const Inset of ['None', 'Start']) {
    assert.deepEqual(await tokens(dividerCell({ Inset })), { ...line, bg: 'Border/border-subtle' });
  }
});

// Progress bar: Track Fill × Fixed 2 · 4 · 8 by Size, radius 0, Layer/layer-03; the Indicator's are the Track's.
test('a progress bar is Core\'s square Track on Layer/layer-03, 2, 4 and 8px tall by Size', async () => {
  for (const [Size, h] of [['Small', 2], ['Medium', 4], ['Large', 8]]) {
    for (const part of ['track', 'indicator']) {
      assert.deepEqual(await coreBaseline(progressCell(part, { Size }), 'light', ['h', 'radius']), { h, radius: 0 }, `${Size} ${part}`);
    }
  }
  assert.deepEqual(await tokens(progressCell('track'), ['bg']), { bg: 'Layer/layer-03' });
  assert.deepEqual(await tokens(progressCell('track', { Progress: 'Indeterminate' }), ['bg']), { bg: 'Layer/layer-03' });
});

test('the progress Indicator is support-info, support-success or support-error by Status', async () => {
  const fill = async (cell) => tokens(progressCell('indicator', cell), ['bg']);
  assert.deepEqual(await fill(), { bg: 'Support/support-info' });
  assert.deepEqual(await fill({ Status: 'Success', Progress: '100%' }), { bg: 'Support/support-success' });
  assert.deepEqual(await fill({ Status: 'Error', Progress: '100%' }), { bg: 'Support/support-error' });
});

test('Core pairs a Success or Error progress bar with a full bar only', async () => {
  await assert.rejects(coreBaseline(progressCell('indicator', { Status: 'Success' }), 'light'), /excludes/);
});

// Progress circle: Ring 15 · 24 · 36 · 48 · 64, stroke 2 · 3 · 4 · 4 · 4, Track Layer/layer-03, Indicator Miscellaneous/interactive.
test('a spinner is Core\'s Progress circle: a round Ring stroked in Layer/layer-03 with an arc in Miscellaneous/interactive', async () => {
  const sizes = [['XSmall', 15, 2], ['Small', 24, 3], ['Medium', 36, 4], ['Large', 48, 4], ['XLarge', 64, 4]];
  for (const [Size, d, width] of sizes) {
    assert.deepEqual(await tokens(spinnerCell({ Size })), { h: d, w: d, radius: d / 2, border: { width, color: 'Layer/layer-03' }, color: 'Miscellaneous/interactive' }, Size);
  }
});

// Display tag: Small 24 (pad 2 · 6, radius 4, Footnote), Medium 32 (4 · 8, radius 8, Subheadline), Large 40 (8 · 8, radius 8, Body);
// Secondary is a tinted fill with its ink and no stroke.
test('a tag is Core\'s Display tag in Secondary: 24, 32 and 40px by Size, with no stroke', async () => {
  const sizes = [
    ['Small', { h: 24, pad: [2, 6, 2, 6], radius: 4, font: { size: 13, lineHeight: 20, weight: 400 } }],
    ['Medium', { h: 32, pad: [4, 8, 4, 8], radius: 8, font: { size: 15, lineHeight: 24, weight: 400 } }],
    ['Large', { h: 40, pad: [8, 8, 8, 8], radius: 8, font: { size: 17, lineHeight: 24, weight: 400 } }],
  ];
  for (const [Size, box] of sizes) {
    assert.deepEqual(await coreBaseline(tagCell({ Size }), 'light', ['h', 'pad', 'radius', 'font', 'border', 'opacity']), { ...box, border: { width: 0, color: NONE }, opacity: 1 }, Size);
  }
});

test('each tag variant takes its Color\'s Secondary fill and ink', async () => {
  for (const Color of ['Navy', 'Green', 'Orange', 'Red']) {
    assert.deepEqual(await tokens(tagCell({ Color }), ['bg', 'color']), { bg: `Tag/${Color}/Secondary/background`, color: `Tag/${Color}/Secondary/color` }, Color);
  }
});

test('a tag has no cell for a Color or a Size the Neon tag has no value for', () => {
  assert.throws(() => tagCell({ Color: 'Purple' }), /no variant/);
  assert.throws(() => tagCell({ Size: 'XSmall' }), /no size/);
});

// Avatar: Small 36 with Headline (Medium weight), Medium 48 with Title 3 Strong; Button/button-primary (Navy) under Text/text-on-color.
// Strong has no Neon type role, so the table states no weight for it.
test('an avatar is Core\'s round Avatar: 36 with a Headline initial, 48 with a Title 3 one', async () => {
  const bg = 'Button/button-primary';
  const color = 'Text/text-on-color';
  assert.deepEqual(await tokens(avatarCell('circle')), { h: 36, w: 36, radius: 18, bg });
  assert.deepEqual(await tokens(avatarCell('circle', { Size: 'Medium' })), { h: 48, w: 48, radius: 24, bg });
  assert.deepEqual(await tokens(avatarCell('label')), { font: { size: 17, lineHeight: 24, weight: 500 }, color });
  assert.deepEqual(await tokens(avatarCell('label', { Size: 'Medium' })), { font: { size: 20, lineHeight: 28 }, color });
  assert.throws(() => avatarCell('circle', { Size: 'Large' }), /no size/);
});

// List item: the row min 48, padding 0 · 8, radius 12, no fill, stroke 2 inside (Transparent, Focus/focus on Focus);
// Label + Subtitle padding 14 · 0; two lines 72; Title Headline, Subtitle Footnote in Text/text-secondary.
test('a list row is Core\'s List item: a 72px two-line row with 12px corners and no fill', async () => {
  const box = { h: 72, pad: [0, 8, 0, 8], radius: 12 };
  assert.deepEqual(await tokens(listCell('row')), { ...box, bg: NONE, border: { width: 2, color: 'Transparent' } });
  assert.deepEqual(await coreBaseline(listCell('text'), 'light'), { pad: [14, 0, 14, 0] });
  assert.deepEqual(await tokens(listCell('title')), { font: { size: 17, lineHeight: 24, weight: 500 }, color: 'Text/text-primary' });
  assert.deepEqual(await tokens(listCell('subtitle')), { font: { size: 13, lineHeight: 20, weight: 400 }, color: 'Text/text-secondary' });
});

test('a list row\'s states: Active fills it, Focus strokes it, and Disabled greys its text; a selected row takes the Active fill, no Checkmark', async () => {
  assert.deepEqual(await tokens(listCell('row', { State: 'Active' }), ['bg']), { bg: 'Layer/layer-active-01' });
  assert.deepEqual(await tokens(listCell('row', { State: 'Focus' }), ['border']), { border: { width: 2, color: 'Focus/focus' } });
  for (const part of ['title', 'subtitle']) {
    assert.deepEqual(await tokens(listCell(part, { State: 'Disabled' }), ['color']), { color: 'Text/text-disabled' }, part);
  }
});

// Table: cells min 56, padding 14 · 8; header Label Footnote Strong in Text/text-secondary on the Header row's Layer/layer-02;
// body Label Body in Text/text-primary.
test('a table is Core\'s Table at Medium: 56px rows, cells padded 14 and 8, a Footnote Strong header on Layer/layer-02', async () => {
  const cell = { h: 56, pad: [14, 8, 14, 8] };
  assert.deepEqual(await tokens(tableCell('headerCell')), { ...cell, bg: 'Layer/layer-02', font: { size: 13, lineHeight: 20, weight: 600 }, color: 'Text/text-secondary' });
  assert.deepEqual(await tokens(tableCell('bodyCell')), { ...cell, font: { size: 17, lineHeight: 24, weight: 400 }, color: 'Text/text-primary' });
  assert.deepEqual(await coreBaseline(tableCell('bodyRow'), 'light'), { h: 56 });
  // Type=Button and Type=Input cells: padding 4 · 8.
  assert.deepEqual(await coreBaseline(tableCell('controlCell'), 'light'), { h: 56, pad: [4, 8, 4, 8] });
  assert.throws(() => tableCell('footer'), /no measured part/);
});

// Tabs: _Tab min 48 × 48, Content padding 12 · 16, stroke 2 inside; Label Body/Subheadline (15 / 24) Regular,
// Text/text-secondary, Text/text-primary when selected; Line 2 tall in Border/border-strong; Track 1 tall in Border/border-subtle.
test('a tab is Core\'s _Tab: 48px, padded 12 and 16, a Subheadline label, a 2px Line when selected over a 1px Track', async () => {
  assert.deepEqual(await tokens(tabCell('tab')), { h: 48, pad: [12, 16, 12, 16], bg: 'Transparent', border: { width: 2, color: 'Transparent' }, opacity: 1 });
  const font = { size: 15, lineHeight: 24, weight: 400 };
  assert.deepEqual(await tokens(tabCell('label')), { font, color: 'Text/text-secondary' });
  assert.deepEqual(await tokens(tabCell('label', { Selected: true })), { font, color: 'Text/text-primary' });
  assert.deepEqual(await tokens(tabCell('line', { Selected: true })), { h: 2, bg: 'Border/border-strong' });
  assert.deepEqual(await tokens(tabCell('line')), { h: 2, bg: 'Transparent' });
  assert.deepEqual(await tokens(tabCell('track')), { h: 1, bg: 'Border/border-subtle' });
});

test('a tab\'s states: Active fills it, Focus strokes it, Disabled greys its label', async () => {
  assert.deepEqual(await tokens(tabCell('tab', { State: 'Active' }), ['bg']), { bg: 'Layer/layer-active-01' });
  assert.deepEqual(await tokens(tabCell('tab', { Selected: true, State: 'Focus' }), ['border']), { border: { width: 2, color: 'Focus/focus' } });
  assert.deepEqual(await tokens(tabCell('label', { State: 'Disabled' }), ['color']), { color: 'Text/text-disabled' });
  assert.throws(() => tabCell('tab', { State: 'Skeleton' }), /no Skeleton state/);
});

// Accordion header: row padding 0 · 8, radius 12, no fill, stroke 2 inside; Label block padding 14, Medium 56 tall;
// Label Headings/Headline in Text/text-primary; chevron in a 24 × 24 box in Icon/icon-secondary.
test('an accordion header is Core\'s _Accordion header at Medium: 56px with no fill at rest, a Headline title and a 24px chevron box', async () => {
  const box = { h: 56, pad: [14, 8, 14, 8], radius: 12, border: { width: 2, color: 'Transparent' } };
  for (const Expanded of [false, true]) {
    assert.deepEqual(await tokens(accordionCell('header', { Expanded })), { ...box, bg: NONE });
  }
  const font = { size: 17, lineHeight: 24, weight: 500 };
  assert.deepEqual(await tokens(accordionCell('title')), { font, color: 'Text/text-primary' });
  assert.deepEqual(await tokens(accordionCell('chevron')), { h: 24, w: 24, color: 'Icon/icon-secondary' });
});

test('an accordion header\'s states: Active fills it, Focus strokes it, Disabled greys its title and chevron', async () => {
  assert.deepEqual(await tokens(accordionCell('header', { State: 'Active' }), ['bg']), { bg: 'Layer/layer-active-01' });
  assert.deepEqual(await tokens(accordionCell('header', { State: 'Focus' }), ['border']), { border: { width: 2, color: 'Focus/focus' } });
  for (const [part, color] of [['title', 'Text/text-disabled'], ['chevron', 'Icon/icon-disabled']]) {
    assert.deepEqual(await tokens(accordionCell(part, { State: 'Disabled' }), ['color']), { color }, part);
  }
  assert.throws(() => accordionCell('header', { State: 'Skeleton' }), /no Skeleton state/);
});

// Pagination: bar min height 56, padding 16 at the sides, Layer/layer-01; a page item's Container 36 × 36, radius 8,
// Text/text-primary; Selected keeps that ink on Button/button-secondary.
test('pagination is Core\'s Numbered bar at Medium: 56px on Layer/layer-01, each page a 36px box with 8px corners', async () => {
  const bar = { h: 56, pad: [0, 16, 0, 16] };
  assert.deepEqual(await tokens(paginationCell('bar')), { ...bar, bg: 'Layer/layer-01' });
  const box = { h: 36, w: 36, pad: [0, 0, 0, 0], radius: 8 };
  assert.deepEqual(await tokens(paginationCell('page')), { ...box, bg: 'Transparent', color: 'Text/text-primary' });
  assert.deepEqual(await tokens(paginationCell('page', { Selected: true })), { ...box, bg: 'Button/button-secondary', color: 'Text/text-primary' });
  assert.deepEqual(await tokens(paginationCell('ellipsis')), { color: 'Icon/icon-primary' });
});

// Pagination, Type=Overflow: the bar is the Numbered bar's size and fill; the Range is Text/text-secondary, the Rows
// label and `of N pages` Text/text-primary, and the Dividers Border/border-subtle.
test('pagination\'s Overflow type: Layer/layer-01 bar, a text-secondary Range, text-primary labels and border-subtle Dividers', async () => {
  const bar = { h: 56, pad: [0, 16, 0, 16] };
  assert.deepEqual(await tokens(paginationCell('overflowBar')), { ...bar, bg: 'Layer/layer-01' });
  assert.deepEqual(await tokens(paginationCell('range')), { color: 'Text/text-secondary' });
  for (const part of ['rowsLabel', 'totalPages']) {
    assert.deepEqual(await tokens(paginationCell(part)), { color: 'Text/text-primary' }, part);
  }
  assert.deepEqual(await tokens(paginationCell('divider')), { bg: 'Border/border-subtle' });
});

// Core has no first or last page control, so the item builds none; the item says changing page scrolls to the top.
test('the pagination item builds Overflow and an Ellipsis control, no first or last page control, and says a page change scrolls to the top', async () => {
  const source = await readFile(new URL('../../registry/ui/pagination.tsx', import.meta.url), 'utf8');
  assert.match(source, /function PaginationOverflow/);
  assert.match(source, /Core has no first or last page control/);
  assert.match(source, /scrolls back to the top of the list/);
  assert.doesNotMatch(source, /PaginationFirst|PaginationLast/);
  assert.doesNotMatch(source, /Overflow type[^.]*have no prop|Core's Ellipsis[^.]*is not a control/);
  const core = await readFile(new URL('../../core/components/pagination.md', import.meta.url), 'utf8');
  assert.match(core, /^1\. \*\*Previous\*\*/m);
  assert.doesNotMatch(core, /^\d+\. \*\*(First|Last)/m);
});

test('a page\'s states: Hover and Pressed fill it, Disabled greys its number, and a disabled selected page keeps a fill', async () => {
  assert.deepEqual(await tokens(paginationCell('page', { State: 'Hover' }), ['bg']), { bg: 'Layer/layer-hover-01' });
  assert.deepEqual(await tokens(paginationCell('page', { State: 'Pressed' }), ['bg']), { bg: 'Layer/layer-active-01' });
  assert.deepEqual(await tokens(paginationCell('page', { State: 'Disabled' }), ['bg', 'color']), { bg: 'Transparent', color: 'Text/text-disabled' });
  assert.deepEqual(await tokens(paginationCell('page', { Selected: true, State: 'Disabled' }), ['bg']), { bg: 'Layer/layer-active-01' });
  assert.throws(() => paginationCell('page', { State: 'Skeleton' }), /no Skeleton state/);
});
