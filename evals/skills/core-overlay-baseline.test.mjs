// The overlay items' property tables against Core's documented values, from
// core/components/<name>.md at the pinned commit. Each expected value is the doc's, never read
// back through the table.
// Colors are named by their Core Theme token; the tokens' values are held by core/theme.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import { coreBaseline } from '../templates/core-baseline.mjs';
import { tooltipCell } from '../templates/core/tooltip.mjs';
import { snackbarAction, snackbarCell } from '../templates/core/snackbar.mjs';
import { bannerCell } from '../templates/core/banner.mjs';
import { alertCell } from '../templates/core/alert.mjs';
import { sheetCell } from '../templates/core/sheet.mjs';
import { popoverCell } from '../templates/core/popover.mjs';
import { menuCell } from '../templates/core/menu.mjs';
import { docValue, readCoreDoc } from '../../scripts/lib/core-cell.mjs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));

const tokens = (cell, names) => coreBaseline(cell, 'token', names);
const NONE = 'rgba(0, 0, 0, 0)';

// Tooltip: the tip's Surface is Background/background-inverse with 8px corners, padded 16 at its
// sides and 2, 8 or 16 above and below by Size; its Label is Subheadline in Text/text-inverse.
test('a tooltip is Core\'s _Tooltip item: an inverse Surface with 8px corners, padded 2, 8 or 16 by Size', async () => {
  const surface = (y) => ({ pad: [y, 16, y, 16], radius: 8, bg: 'Background/background-inverse' });
  assert.deepEqual(await tokens(tooltipCell('surface', { size: 'sm' })), surface(2));
  assert.deepEqual(await tokens(tooltipCell('surface')), surface(8));
  assert.deepEqual(await tokens(tooltipCell('surface', { size: 'lg' })), surface(16));
  assert.deepEqual(await tokens(tooltipCell('label')), { font: { size: 15, lineHeight: 24 }, color: 'Text/text-inverse' });
  assert.throws(() => tooltipCell('surface', { size: 'xl' }), /no xl size/);
});

test('a toast is Core\'s Snackbar: an inverse Container at least 56px tall with 16px corners, padded 16 at its sides and 4 beside its action', async () => {
  const container = (right) => ({ h: 56, pad: [0, right, 0, 16], radius: 16, bg: 'Background/background-inverse' });
  assert.deepEqual(await tokens(snackbarCell('container')), container(16));
  assert.deepEqual(await tokens(snackbarCell('container', { leading: true, action: true })), container(4));
  assert.deepEqual(await tokens(snackbarCell('text')), { color: 'Text/text-inverse' });
  assert.deepEqual(await tokens(snackbarCell('icon', { leading: true })), { h: 24, w: 24, color: 'Icon/icon-inverse' });
  assert.deepEqual(await tokens(snackbarAction, ['h', 'pad', 'bg', 'color', 'font']), {
    h: 48, pad: [12, 24, 12, 24], bg: NONE, color: 'Text/text-inverse', font: { size: 15, lineHeight: 24, weight: 500 },
  });
});

test('an alert is Core\'s In-line banner in Primary: its Status\'s fill under primary text and a primary icon', async () => {
  const box = (Status) => ({ h: 80, pad: [16, 16, 16, 16], radius: 16, bg: `Banner/${Status}/Primary/background` });
  assert.deepEqual(await tokens(bannerCell('box')), box('Info'));
  assert.deepEqual(await tokens(bannerCell('box', 'success')), box('Success'));
  assert.deepEqual(await tokens(bannerCell('box', 'warning')), box('Warning'));
  assert.deepEqual(await tokens(bannerCell('box', 'error')), box('Error'));
  assert.deepEqual(await tokens(bannerCell('icon', 'error')), { color: 'Banner/Error/Primary/icon' });
  for (const text of ['title', 'message']) {
    assert.deepEqual(await tokens(bannerCell(text, 'warning')), { font: { size: 15, lineHeight: 24 }, color: 'Banner/Warning/Primary/text' });
  }
  assert.throws(() => bannerCell('box', 'promotional'), /no Status for the promotional alert/);
});

// The Counterparts the snapshot holds as a doc alone (Alert, Sheet, Popover, Menu): a table names
// the Theme token, Scale step or text style the doc gives each part, and states the doc's raw numbers.

test('an alert dialog is Core\'s Alert at iOS=False: a 300px card on Layer/layer-01 with 16px corners, over the overlay', async () => {
  assert.deepEqual(await tokens(alertCell('card')), { w: 300, pad: [16, 16, 16, 16], radius: 16, bg: 'Layer/layer-01' });
  assert.deepEqual(await tokens(alertCell('overlay')), { bg: 'Miscellaneous/overlay' });
  assert.deepEqual(await tokens(alertCell('text')), { pad: [8, 8, 24, 8] });
  for (const part of ['title', 'message']) {
    assert.deepEqual(await tokens(alertCell(part)), { font: { size: 17, lineHeight: 24 }, color: 'Text/text-primary' });
  }
  // dialog is matched to the same Alert.
  assert.deepEqual(await tokens(alertCell('card', 'dialog'), ['bg']), { bg: 'Layer/layer-01' });
});

test('a sheet is Core\'s Sheet at iOS=False: Layer/layer-01 with 16px top corners, padded 16 above, under a 48 by 4 grabber', async () => {
  assert.deepEqual(await tokens(sheetCell('surface')), { pad: [16, 0, 0, 0], radii: [16, 16, 0, 0], bg: 'Layer/layer-01', border: { width: 0, color: NONE } });
  assert.deepEqual(await tokens(sheetCell('grabber')), { h: 4, w: 48, radius: 2, bg: 'Border/border-subtle', opacity: 1 });
  assert.deepEqual(await tokens(sheetCell('overlay')), { bg: 'Miscellaneous/overlay' });
});

test('a popover is Core\'s Popover at iOS=False: 352px on Layer/layer-01 with 12px corners, a 1px subtle border and 16px padding', async () => {
  assert.deepEqual(await tokens(popoverCell()), { w: 352, pad: [16, 16, 16, 16], radius: 12, bg: 'Layer/layer-01', border: { width: 1, color: 'Border/border-subtle' } });
});

test('a dropdown menu is Core\'s Menu at iOS=False: 238px on Layer/layer-01 with 12px corners, 48px pill rows in Body', async () => {
  assert.deepEqual(await tokens(menuCell('surface')), { w: 238, pad: [10, 0, 10, 0], radius: 12, bg: 'Layer/layer-01', border: { width: 0, color: NONE } });
  assert.deepEqual(await tokens(menuCell('item')), { h: 48, pad: [12, 8, 12, 6], radius: 24, font: { size: 17, lineHeight: 24 }, color: 'Text/text-primary' });
  assert.deepEqual(await tokens(menuCell('selectionItem')), { h: 48, pad: [12, 8, 12, 36], radius: 24, font: { size: 17, lineHeight: 24 }, color: 'Text/text-primary' });
  assert.deepEqual(await tokens(menuCell('checkmark')), { w: 24, h: 24, color: 'Icon/icon-primary' });
  assert.deepEqual(await tokens(menuCell('danger')), { font: { size: 17, lineHeight: 24 }, color: 'Text/text-negative' });
  assert.deepEqual(await tokens(menuCell('disabled')), { color: 'Text/text-disabled', opacity: 1 });
  assert.deepEqual(await tokens(menuCell('sectionTitle')), { h: 32, pad: [4, 8, 8, 6], font: { size: 13, lineHeight: 20 }, color: 'Text/text-secondary' });
  assert.deepEqual(await tokens(menuCell('separator')), { h: 1, bg: 'Border/border-subtle' });
});

test('a doc table cannot name a token, a step or a text style its Counterpart\'s doc does not', async () => {
  const core = await readCoreDoc(root, 'popover');
  assert.equal(docValue(core, 'Radius/radius-md').value, 12);
  const { kind, token } = docValue(core, 'Layer/layer-01');
  assert.deepEqual({ kind, token }, { kind: 'color', token: 'Layer/layer-01' });
  assert.throws(() => docValue(core, 'Text/text-negative'), /Core's Popover doc does not name Text\/text-negative/);
  assert.throws(() => docValue(core, 'Radius/radius-xl'), /Core's Popover doc does not name Radius\/radius-xl/);
  await assert.rejects(readCoreDoc(root, 'card'), /no Counterpart/);
  assert.equal(docValue(await readCoreDoc(root, 'dropdown-menu'), 'Body/Body').lineHeight, 24);
});
