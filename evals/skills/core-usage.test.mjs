// The sync's list of registry items to retune: a rebind is named, a value that moved is not.
import test from 'node:test';
import assert from 'node:assert/strict';
import { usageChanges, usageReport } from '../../scripts/lib/core-usage.mjs';

const theme = { 'Layer/layer-01': {}, 'Layer/layer-02': {}, 'Icon/icon-negative': {} };
const bind = (value, when = '{{Size=*}}{{State=Error}}') => ({ sets: [{ name: 'Field', bindings: [{ layer: 'Glyph', property: 'fills.0', when, value }], variables: { 'Field/Height': 56 } }] });
const usage = (values, doc = '') => ({ theme, index: { input: { counterpart: 'Field', doc: 'field.md', values: 'field.json' }, label: { counterpart: 'Field', doc: 'field.md', values: 'field.json' }, dialog: { counterpart: 'Alert', doc: 'alert.md' }, tag: { counterpart: null } }, files: { 'field.md': { doc: '', values }, 'alert.md': { doc, values: null } } });

test('a part bound to another token names every item of the Counterpart, its state and both tokens', () => {
  const changed = usageChanges(usage(bind('Theme/Support/support-error')), usage(bind('Theme/Icon/icon-negative')));
  assert.deepEqual(changed, [{ counterpart: 'Field', items: ['input', 'label'], lines: ['Field: Glyph fills.0 at State=Error: Support/support-error → Icon/icon-negative'] }]);
  assert.match(usageReport(changed).join('\n'), /input, label \(Core's Field\)/);
});

test('a new state, a dropped one and a size are named', () => {
  const after = bind('Theme/Support/support-error', '{{State=Hover}}');
  after.sets[0].variables['Field/Height'] = 48;
  assert.deepEqual(usageChanges(usage(bind('Theme/Support/support-error')), usage(after))[0].lines, [
    'Field: Glyph fills.0 at State=Hover: now Support/support-error', 'Field/Height: 56 → 48', 'Field: Glyph fills.0 at State=Error: no longer Support/support-error',
  ]);
});

test('a Counterpart that is a doc alone is compared by the tokens it names', () => {
  const lines = usageChanges(usage(bind('x'), 'On `Layer/layer-01`.'), usage(bind('x'), 'On `Layer/layer-02`, 12 px.'))[0].lines;
  assert.deepEqual(lines, ['its doc now names Layer/layer-02', 'its doc no longer names Layer/layer-01']);
});

test('nothing rebound, or no snapshot before, lists no item', () => {
  assert.deepEqual(usageChanges(usage(bind('x')), usage(bind('x'))), []);
  assert.deepEqual(usageChanges(null, usage(bind('x'))), []);
  assert.match(usageReport([])[0], /^No registry item to retune/);
});
