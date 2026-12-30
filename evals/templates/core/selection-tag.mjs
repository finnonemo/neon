// toggle-group (and toggle, which it is built from) → Core's Selection tag in Secondary Navy.
// Core's default variant is White Primary; its doc calls Secondary the usual choice for filters
// beside their content and leaves Color to the category. Which Color a toggle takes is a
// question for Core.
import { padding } from './entries.mjs';

const container = (property) => ({ layer: 'Container', property });
const label = (property) => ({ layer: 'Container / Label', property });

// The Sizes the Neon toggle has a value for: lg, default and sm. Core's XSmall is not among them.
const SIZES = ['Large', 'Medium', 'Small'];

/** A measured Neon toggle's cell of Core's Selection tag: Medium, Enabled and not pressed unless said. */
export function selectionTagCell({ Size = 'Medium', State = 'Enabled', Selected = 'False' } = {}) {
  if (!SIZES.includes(Size)) throw new Error(`The Neon toggle has no size for Core's ${Size}: it has ${SIZES.join(', ')}.`);
  return { item: 'toggle-group', part: 'tag', cell: { Color: 'Navy', Hierarchy: 'Secondary', State, Size, Selected } };
}

/** Core's check on a pressed toggle: its color. Its glyph's size is the label's, which Neon draws 1.2× as large. */
export function selectionTagCheck(cell = {}) {
  return { ...selectionTagCell({ ...cell, Selected: 'True' }), part: 'check' };
}

/** Core's Focus ring round a focused toggle: its corners and stroke. It sits 4px out from the tag, which the snapshot does not state. */
export function selectionTagFocusRing(cell = {}) {
  return { ...selectionTagCell({ ...cell, State: 'Focus' }), part: 'focusRing' };
}

const set = 'Selection Tag';
const ring = (property) => ({ layer: 'Container / Focus ring', property });
const tag = {
  set,
  properties: {
    h: container('height'),
    pad: padding(container),
    radius: container('cornerRadius'),
    bg: container('fills.0'),
    // The ring is inside the tag: 1px, and 2px in the tag's ink when Selected.
    border: { strokeOf: 'Container' },
    color: label('fills.0'),
    // Body, Subheadline and Footnote are Regular (docs/architecture.md in Core, Type).
    font: { ...label('textStyleId'), weight: 400 },
    // Core binds no opacity: a Disabled tag dims by its disabled tokens.
    opacity: { literal: 1 },
  },
};

export default {
  parts: {
    tag,
    check: { set, properties: { color: { layer: 'Container / Check', property: 'fills.0' } } },
    focusRing: { set, properties: { radius: ring('cornerRadius'), border: { strokeOf: 'Container / Focus ring' } } },
  },
};
