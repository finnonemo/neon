// The controls' property tables against Core's documented values, from core/components/<name>.md
// at the pinned commit: text-field, text-area, select, checkbox, radio, toggle,
// segmented-control and selection-tag. Each expected value is the doc's, never read back through the table.
// Colors are named by their Core Theme token; the tokens' values are held by core/theme.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { coreBaseline, withCoreBaseline } from '../templates/core-baseline.mjs';
import { cssColor } from '../../scripts/lib/colors.mjs';
import { fieldCell } from '../templates/core/text-field.mjs';
import { textAreaCell } from '../templates/core/text-area.mjs';
import { selectCell } from '../templates/core/select.mjs';
import { checkboxCell } from '../templates/core/checkbox.mjs';
import { radioCell } from '../templates/core/radio.mjs';
import { toggleCell } from '../templates/core/toggle.mjs';
import { segmentedCell, segmentCell } from '../templates/core/segmented-control.mjs';
import { selectionTagCell, selectionTagCheck, selectionTagFocusRing } from '../templates/core/selection-tag.mjs';

const NONE = 'rgba(0, 0, 0, 0)';
const tokens = (cell, names) => coreBaseline(cell, 'token', names);
const theme = JSON.parse(await readFile(new URL('../../core/theme.json', import.meta.url), 'utf8'));
const css = (token, mode) => cssColor(theme[token][mode].hex);

// Text field: a 56px Field, 16px sides, 8px corners, on Field/field with no stroke until a state draws one.
test('an enabled input is Core\'s Text field at Large: a filled field with no stroke', async () => {
  const box = { h: 56, pad: [0, 16, 0, 16], radius: 8, border: { width: 0, color: NONE }, opacity: 1 };
  assert.deepEqual(await tokens(fieldCell('input', 'field')), { ...box, bg: 'Field/field' });
});

test('a field state draws its stroke inside the field: Focus 3px, Error 3px on the page background, Read-only 2px', async () => {
  const look = async (State) => tokens(fieldCell('input', 'field', { State }), ['bg', 'border']);
  assert.deepEqual(await look('Focus'), { bg: 'Field/field', border: { width: 3, color: 'Focus/focus' } });
  assert.deepEqual(await look('Error'), { bg: 'Background/background-primary', border: { width: 3, color: 'Support/support-error' } });
  assert.deepEqual((await look('Read-only')).border.width, 2);
  assert.deepEqual(await look('Pressed'), { bg: 'Field/field-hover', border: { width: 0, color: NONE } });
});

test('a disabled field dims by Core\'s disabled tokens, not by opacity', async () => {
  assert.deepEqual(await tokens(fieldCell('input', 'field', { State: 'Disabled' }), ['bg', 'border', 'opacity']), { bg: 'Field/field-disabled', border: { width: 0, color: NONE }, opacity: 1 });
  assert.deepEqual(await tokens(fieldCell('input', 'text', { State: 'Disabled' }), ['color', 'opacity']), { color: 'Text/text-disabled', opacity: 1 });
});

// Headline is Medium and everything else Regular (Core's architecture doc, Type weight).
test('a field\'s texts are Core\'s: Headline title, Body input, Subheadline helper and error', async () => {
  const look = async (item, part, State) => tokens(fieldCell(item, part, { State }), ['font', 'color']);
  assert.deepEqual(await look('label', 'title'), { font: { size: 17, lineHeight: 24, weight: 500 }, color: 'Text/text-secondary' });
  assert.deepEqual(await look('input', 'text'), { font: { size: 17, lineHeight: 24, weight: 400 }, color: 'Text/text-primary' });
  assert.deepEqual(await look('field', 'helper'), { font: { size: 15, lineHeight: 24, weight: 400 }, color: 'Text/text-helper' });
  assert.deepEqual(await look('field', 'error', 'Error'), { font: { size: 15, lineHeight: 24, weight: 400 }, color: 'Text/text-negative' });
  assert.deepEqual(await tokens(fieldCell('field', 'errorIcon', { State: 'Error' }), ['color']), { color: 'Icon/icon-negative' });
});

test('a table with parts needs the part named, and refuses one it does not have', async () => {
  await assert.rejects(coreBaseline({ item: 'input', cell: fieldCell('input', 'field').cell }, 'light'), /input's property table has parts: name one of field, text/);
  await assert.rejects(coreBaseline({ ...fieldCell('input', 'field'), part: 'thumb' }, 'light'), /no part thumb/);
  await assert.rejects(coreBaseline({ item: 'button', part: 'field', cell: {} }, 'light'), /button's property table has no parts/);
});

test('a target held to a part takes that part\'s properties only', async () => {
  const cds = { elements: { control: { h: 56, radius: 8, border: { width: 1, color: 'rgb(91, 97, 110)' }, bg: 'rgb(255, 255, 255)' } }, gaps: {} };
  const targets = { control: { check: ['h', 'radius', 'border', 'bg'], core: fieldCell('input', 'field', { State: 'Error' }) } };
  const expected = await withCoreBaseline(cds, targets, 'light');
  assert.deepEqual(expected.elements.control, { h: 56, radius: 8, border: { width: 3, color: css('Support/support-error', 'light') }, bg: css('Background/background-primary', 'light') });
});

// Text area: 104 tall at every Size, 16px all round.
test('a textarea is Core\'s Text area: 104 tall, 16px padding, no stroke until a state draws one', async () => {
  assert.deepEqual(await tokens(textAreaCell('field')), {
    h: 104, pad: [16, 16, 16, 16], radius: 8, bg: 'Field/field', border: { width: 0, color: NONE }, opacity: 1,
  });
  assert.deepEqual(await tokens(textAreaCell('field', { State: 'Focus' }), ['border']), { border: { width: 3, color: 'Focus/focus' } });
  assert.deepEqual(await tokens(textAreaCell('text'), ['font', 'color']), { font: { size: 17, lineHeight: 24, weight: 400 }, color: 'Text/text-primary' });
});

// Select: the Text field's Field; Active is the open state.
test('a select trigger is Core\'s Select: the field, and Active when open', async () => {
  assert.deepEqual(await tokens(selectCell('field')), {
    h: 56, pad: [0, 16, 0, 16], radius: 8, bg: 'Field/field', border: { width: 0, color: NONE }, opacity: 1,
  });
  assert.deepEqual(await tokens(selectCell('field', { State: 'Active' }), ['bg', 'border']), { bg: 'Background/background-primary', border: { width: 3, color: 'Border/border-strong' } });
  assert.deepEqual(await tokens(selectCell('value'), ['font', 'color']), { font: { size: 17, lineHeight: 24, weight: 400 }, color: 'Text/text-primary' });
  assert.deepEqual(await tokens(selectCell('chevron', { State: 'Disabled' }), ['color']), { color: 'Icon/icon-disabled' });
});

// Checkbox: the glyph in a 24 × 24 Box that paints nothing, in Icon/icon-primary whatever the
// Selection; the Value beside it is Body. Icon/Large is 17px type, and a square glyph is 448 of
// its 512 em: 14.875px.
test('a checkbox is Core\'s Checkbox: a square 24px box with no paint, the glyph in the icon ink in every Selection', async () => {
  assert.deepEqual(await tokens(checkboxCell('box')), { h: 24, w: 24, radius: 0, bg: NONE, border: { width: 0, color: NONE }, opacity: 1 });
  assert.deepEqual(await tokens(checkboxCell('box', { State: 'Disabled', Selection: 'Checked' })), { h: 24, w: 24, radius: 0, bg: NONE, border: { width: 0, color: NONE }, opacity: 1 });
  for (const Selection of ['Unchecked', 'Checked', 'Indeterminate']) {
    assert.deepEqual(await tokens(checkboxCell('glyph', { Selection })), { h: 14.875, w: 14.875, color: 'Icon/icon-primary', opacity: 1 }, Selection);
    assert.deepEqual(await tokens(checkboxCell('glyph', { State: 'Disabled', Selection }), ['color', 'opacity']), { color: 'Icon/icon-disabled', opacity: 1 }, Selection);
  }
  assert.deepEqual(await tokens(checkboxCell('value', { Selection: 'Checked' })), { font: { size: 17, lineHeight: 24, weight: 400 }, color: 'Text/text-primary', opacity: 1 });
  assert.deepEqual(await tokens(checkboxCell('value', { State: 'Disabled', Selection: 'Indeterminate' }), ['color', 'opacity']), { color: 'Text/text-disabled', opacity: 1 });
});

// Radio: the glyph in a 24 × 24 Box, in Icon/icon-primary; the Value beside it is Body.
test('a radio is Core\'s Radio: a 24px box with no paint, the glyph in the icon ink', async () => {
  assert.deepEqual(await tokens(radioCell('box')), { h: 24, w: 24, radius: 12, bg: NONE, border: { width: 0, color: NONE }, opacity: 1 });
  assert.deepEqual(await tokens(radioCell('glyph', { Selection: 'Selected' }), ['h', 'w', 'color']), { h: 17, w: 17, color: 'Icon/icon-primary' });
  assert.deepEqual(await tokens(radioCell('glyph', { State: 'Disabled' }), ['color', 'opacity']), { color: 'Icon/icon-disabled', opacity: 1 });
  assert.deepEqual(await tokens(radioCell('value'), ['font', 'color', 'opacity']), { font: { size: 17, lineHeight: 24, weight: 400 }, color: 'Text/text-primary', opacity: 1 });
  assert.deepEqual(await tokens(radioCell('value', { State: 'Disabled' }), ['color']), { color: 'Text/text-disabled' });
});

// Toggle: a 48 × 24 track (an 18px thumb in 3px of padding), grey off; on, the track is black under a
// white thumb, and white under a dark thumb in dark.
test('a switch is Core\'s Toggle: a 48 by 24 track, toggle-off and layer-selected-inverse, an 18px icon-inverse thumb', async () => {
  const track = { h: 24, w: 48, pad: [3, 3, 3, 3], radius: 12, opacity: 1 };
  assert.deepEqual(await tokens(toggleCell('track', { Toggled: 'False' })), { ...track, bg: 'Miscellaneous/toggle-off' });
  assert.deepEqual(await tokens(toggleCell('track', { Toggled: 'True' }), ['bg']), { bg: 'Layer/layer-selected-inverse' });
  assert.deepEqual(await tokens(toggleCell('thumb')), { h: 18, w: 18, radius: 9, bg: 'Icon/icon-inverse', border: { width: 0, color: NONE }, opacity: 1 });
  assert.deepEqual(await tokens(toggleCell('thumb', { Toggled: 'True' }), ['bg']), { bg: 'Icon/icon-inverse' });
  assert.deepEqual(await tokens(toggleCell('track', { State: 'Disabled' }), ['bg', 'opacity']), { bg: 'Button/button-disabled', opacity: 1 });
  assert.deepEqual(await tokens(toggleCell('thumb', { State: 'Disabled' }), ['bg']), { bg: 'Icon/icon-on-color-disabled' });
});

// Segmented control at Floating=False: a 12px-cornered track with no fill; the chosen segment is button-secondary with no stroke.
test('a segmented control is Core\'s at each Size: 48, 36 and 56 tall', async () => {
  const at = async (Size) => tokens(segmentedCell({ Size }), ['h', 'pad', 'radius', 'bg', 'opacity']);
  const track = { radius: 12, bg: NONE, opacity: 1 };
  assert.deepEqual(await at('Medium'), { h: 48, pad: [6, 6, 6, 6], ...track });
  assert.deepEqual(await at('Small'), { h: 36, pad: [4, 4, 4, 4], ...track });
  assert.deepEqual(await at('Large'), { h: 56, pad: [4, 4, 4, 4], ...track });
  assert.deepEqual(await tokens(segmentedCell({ State: 'Disabled' }), ['bg', 'opacity']), { bg: NONE, opacity: 0.5 });
});

test('a chosen segment is button-secondary with no stroke; the others are bare and secondary', async () => {
  const item = { h: 36, pad: [0, 8, 0, 8], radius: 8, font: { size: 15, lineHeight: 24, weight: 400 } };
  assert.deepEqual(await tokens(segmentCell({ Selected: 'True' })), { ...item, bg: 'Button/button-secondary', border: { width: 2, color: 'Transparent' }, color: 'Text/text-primary' });
  assert.deepEqual(await tokens(segmentCell({ Selected: 'False' })), { ...item, bg: 'Transparent', border: { width: 2, color: 'Transparent' }, color: 'Text/text-secondary' });
  const sizes = async (Size) => coreBaseline(segmentCell({ Selected: 'False', Size }), 'light', ['h', 'pad', 'font']);
  assert.deepEqual(await sizes('Small'), { h: 28, pad: [0, 2, 0, 2], font: { size: 15, lineHeight: 24, weight: 400 } });
  assert.deepEqual(await sizes('Large'), { h: 48, pad: [0, 8, 0, 8], font: { size: 17, lineHeight: 24, weight: 400 } });
});

// Selection tag, Secondary Navy: 40, 32 and 24 tall; the ring is 1px, 2px when selected.
test('a toggle is Core\'s Selection tag in Secondary Navy at Large, Medium and Small', async () => {
  const at = async (Size) => coreBaseline(selectionTagCell({ Size }), 'light', ['h', 'pad', 'radius', 'font']);
  assert.deepEqual(await at('Large'), { h: 40, pad: [10, 8, 10, 8], radius: 8, font: { size: 17, lineHeight: 24, weight: 400 } });
  assert.deepEqual(await at('Medium'), { h: 32, pad: [6, 8, 6, 8], radius: 8, font: { size: 15, lineHeight: 24, weight: 400 } });
  assert.deepEqual(await at('Small'), { h: 24, pad: [2, 6, 2, 6], radius: 4, font: { size: 13, lineHeight: 20, weight: 400 } });
});

test('a pressed toggle\'s check takes the tag\'s ink, and its disabled ink when disabled', async () => {
  assert.deepEqual(await tokens(selectionTagCheck()), { color: 'Tag/Navy/Secondary/color' });
  assert.deepEqual(await tokens(selectionTagCheck({ State: 'Disabled' })), { color: 'Tag/Navy/Secondary/color-disabled' });
});

test('a focused toggle keeps its look and takes a 2px Focus ring whose corners are the tag\'s plus 4', async () => {
  for (const [Size, radius] of [['Large', 12], ['Medium', 12], ['Small', 8]]) {
    assert.deepEqual(await tokens(selectionTagFocusRing({ Size })), { radius, border: { width: 2, color: 'Focus/focus' } });
  }
  const look = ['bg', 'color', 'border'];
  for (const Selected of ['False', 'True']) {
    assert.deepEqual(await tokens(selectionTagCell({ Selected, State: 'Focus' }), look), await tokens(selectionTagCell({ Selected }), look));
  }
});

test('a pressed toggle keeps its fill and takes the 2px ring in the tag\'s ink; a disabled one takes the disabled tokens', async () => {
  const look = async (cell) => tokens(selectionTagCell(cell), ['bg', 'color', 'border', 'opacity']);
  const rest = { bg: 'Tag/Navy/Secondary/background', color: 'Tag/Navy/Secondary/color', opacity: 1 };
  assert.deepEqual(await look({ Selected: 'False' }), { ...rest, border: { width: 1, color: 'Tag/Navy/Tertiary/border' } });
  assert.deepEqual(await look({ Selected: 'True' }), { ...rest, border: { width: 2, color: 'Tag/Navy/Secondary/border' } });
  assert.deepEqual(await look({ Selected: 'True', State: 'Disabled' }), {
    bg: 'Tag/Navy/Secondary/background-disabled', color: 'Tag/Navy/Secondary/color-disabled', border: { width: 2, color: 'Tag/Navy/Secondary/border-disabled' }, opacity: 1,
  });
});
