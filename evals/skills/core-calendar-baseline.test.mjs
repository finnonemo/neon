// The calendar's and the date picker's property tables against Core's documented values, from
// core/components/date-and-time.md, date-picker.md, date-field.md and text-field.md at the pinned
// commit. Each expected value is the doc's, never read back through the table.
// Colors are named by their Core Theme token; the tokens' values are held by core/theme.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import { coreBaseline } from '../templates/core-baseline.mjs';
import { pickersCell } from '../templates/core/date-and-time.mjs';
import { dateFieldCell, datePickerCell } from '../templates/core/date-picker.mjs';
import { docValue, readCoreDoc } from '../../scripts/lib/core-cell.mjs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const tokens = (cell, names) => coreBaseline(cell, 'token', names);

const title3 = { size: 20, lineHeight: 28 };
const none = 'rgba(0, 0, 0, 0)';

test('a calendar is Core\'s Date and time at iOS=False: a 48px Header, Footnote weekdays and weeks of 48px days', async () => {
  assert.deepEqual(await tokens(pickersCell('header')), { h: 48, pad: [0, 0, 0, 8] });
  assert.deepEqual(await tokens(pickersCell('month')), { font: { size: 17, lineHeight: 24 }, color: 'Text/text-primary' });
  assert.deepEqual(await tokens(pickersCell('arrow')), { h: 48, w: 48, bg: none });
  assert.deepEqual(await tokens(pickersCell('weekday')), { font: { size: 13, lineHeight: 20 }, color: 'Text/text-secondary' });
  assert.deepEqual(await tokens(pickersCell('week')), { h: 48 });
});

test('a calendar day is Core\'s _Day: Title 3 in a 36px round Mark, link ink and a dot on today, an inverse disc when picked', async () => {
  assert.deepEqual(await tokens(pickersCell('day')), { h: 48, w: 48, font: title3, color: 'Text/text-primary', opacity: 1 });
  assert.deepEqual(await tokens(pickersCell('today')), { font: title3, color: 'Link/link-primary' });
  assert.deepEqual(await tokens(pickersCell('selected')), { h: 48, w: 48, font: title3, color: 'Text/text-inverse' });
  assert.deepEqual(await tokens(pickersCell('disabled')), { font: title3, color: 'Text/text-disabled', opacity: 1 });
  assert.deepEqual(await tokens(pickersCell('mark')), { h: 36, w: 36, radius: 18, bg: none });
  assert.deepEqual(await tokens(pickersCell('selectedMark')), { h: 36, w: 36, radius: 18, bg: 'Layer/layer-selected-inverse' });
  assert.deepEqual(await tokens(pickersCell('dot')), { h: 4, w: 4, bg: 'Link/link-primary' });
});

test('a range\'s band is 36 tall in Miscellaneous/highlight: a whole day in the range, half of each end', async () => {
  assert.deepEqual(await tokens(pickersCell('band')), { h: 36, bg: 'Miscellaneous/highlight', w: 48 });
  assert.deepEqual(await tokens(pickersCell('bandEnd')), { h: 36, bg: 'Miscellaneous/highlight', w: 24 });
});

test('the calendar\'s table cannot name what Date and time\'s doc does not', async () => {
  const core = await readCoreDoc(root, 'calendar');
  assert.equal(core.counterpart, 'Date and time');
  // The doc writes the Mark's radius as Radius/Round, which is no step of the snapshot's Scales.
  assert.throws(() => docValue(core, 'Radius/radius-round'), /Core's Date and time doc does not name Radius\/radius-round/);
  // The arrows' ink is Icon button's, not this doc's.
  assert.throws(() => docValue(core, 'Icon/icon-primary'), /Core's Date and time doc does not name Icon\/icon-primary/);
});

const body = { size: 17, lineHeight: 24, weight: 400 };

test('a date picker\'s field is Core\'s Date field at Large: Text field\'s 56px Field, stroked only in a state', async () => {
  const box = { h: 56, pad: [0, 16, 0, 16], radius: 8, opacity: 1 };
  assert.deepEqual(await tokens(dateFieldCell('field', { filled: 'False' })), { ...box, bg: 'Field/field', border: { width: 0, color: none } });
  assert.deepEqual(await tokens(dateFieldCell('field')), await tokens(dateFieldCell('field', { filled: 'False' })));
  assert.deepEqual(await tokens(dateFieldCell('field', { State: 'Error' })), { ...box, bg: 'Background/background-primary', border: { width: 3, color: 'Support/support-error' } });
  assert.deepEqual(await tokens(dateFieldCell('field', { State: 'Disabled' })), { ...box, bg: 'Field/field-disabled', border: { width: 0, color: none } });
});

test('a date picker\'s date is Body in the primary ink, its placeholder in the placeholder ink, and its calendar glyph in Icon/icon-primary', async () => {
  assert.deepEqual(await tokens(dateFieldCell('value')), { font: body, color: 'Text/text-primary', opacity: 1 });
  assert.deepEqual(await tokens(dateFieldCell('placeholder', { filled: 'False' })), { font: body, color: 'Text/text-placeholder', opacity: 1 });
  assert.deepEqual(await tokens(dateFieldCell('icon')), { color: 'Icon/icon-primary' });
  // Disabled takes the disabled inks at full opacity.
  assert.deepEqual(await tokens(dateFieldCell('value', { State: 'Disabled' })), { font: body, color: 'Text/text-disabled', opacity: 1 });
  assert.deepEqual(await tokens(dateFieldCell('placeholder', { State: 'Disabled', filled: 'False' })), { font: body, color: 'Text/text-disabled', opacity: 1 });
  assert.deepEqual(await tokens(dateFieldCell('icon', { State: 'Disabled' })), { color: 'Icon/icon-disabled' });
});

test('a date picker\'s calendar opens 4px under the field, 370 wide, on the Pickers\' Compact surface', async () => {
  assert.deepEqual(await tokens(datePickerCell('open')), { gap: 4, w: 370 });
  assert.deepEqual(await tokens(pickersCell('compact')), { radius: 16, bg: 'Layer/layer-01' });
  // The 370 is the doc's own number, on the calendar's line of the layer tree.
  const core = await readCoreDoc(root, 'date-picker');
  assert.equal(core.counterpart, 'Date picker');
  assert.match(core.doc, /Calendar\s+Pickers `Style=Compact iOS=False`.*370 wide/);
  // A cell of the Date picker names every axis, as any Counterpart's.
  await assert.rejects(coreBaseline({ item: 'date-picker', part: 'open', cell: { Type: 'Single', Open: 'True' } }, 'light'), /Size is missing/);
});
