import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { contrast, cssColor } from '../../scripts/lib/colors.mjs';

const root = new URL('../../', import.meta.url);
const source = readFileSync(new URL('registry/lib/mark-ink.ts', root), 'utf8');
const { markInk, parseHex } = await import(`data:text/javascript,${encodeURIComponent(stripTypeScriptTypes(source))}`);

// Core's two inks, from the palette the Core sync writes.
const colors = JSON.parse(readFileSync(new URL('theme/tokens/colors.json', root), 'utf8'));
const WHITE = colors.White['100'].value;
const DARK = colors.Black['85A'].value;
const hex = (r, g, b) => `#${[r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')}`;

// The reference: scripts/lib/colors.mjs, drawing the translucent ink over the background.
const reference = (background) => {
  const bg = parseHex(background);
  const darkOver = bg.map(c => Math.round(0 * 0.851 + c * (1 - 0.851)));
  return { white: contrast(WHITE, background), dark: contrast(hex(...darkOver), background) };
};

test('the mark avatar ink is Core\'s own: White/100 or Black/85A', () => {
  assert.equal(WHITE, '#ffffff');
  assert.equal(DARK, '#000000d9');
  assert.equal(markInk('#01172b').ink, cssColor(WHITE));
  assert.equal(markInk('#ffffff').ink, cssColor(DARK));
});

test('the mark avatar picks the ink with the higher WCAG contrast, black or white by background', () => {
  assert.equal(markInk('#01172b').ink, 'rgb(255, 255, 255)', 'Core\'s Navy takes white');
  assert.equal(markInk('#ffffff').ink, 'rgba(0, 0, 0, 0.851)', 'white takes the dark ink');
  assert.equal(markInk('#ffe14d').ink, 'rgba(0, 0, 0, 0.851)', 'a yellow takes the dark ink');
  assert.equal(markInk('#7a1f1f').ink, 'rgb(255, 255, 255)', 'a dark red takes white');
  assert.equal(markInk('#fff').ink, markInk('#ffffff').ink, 'a short hex reads as its long form');
});

test('the chosen ink is the better of the two over a sweep of backgrounds, by scripts/lib/colors.mjs', () => {
  for (let r = 0; r < 256; r += 51) for (let g = 0; g < 256; g += 51) for (let b = 0; b < 256; b += 51) {
    const background = hex(r, g, b);
    const { white, dark } = reference(background);
    const picked = markInk(background);
    assert.equal(picked.ink === 'rgb(255, 255, 255)', white >= dark, background);
    assert.ok(Math.abs(picked.ratio - Math.max(white, dark)) < 0.05, `${background} ratio ${picked.ratio} vs ${Math.max(white, dark)}`);
  }
});

test('a background that is not an opaque hex has no ink to pick', () => {
  for (const value of ['red', 'var(--x)', '#12345', '#00000080', 'rgb(1,2,3)', '']) assert.equal(markInk(value), null, value);
});

test('the avatar item installs the ink file, and the default look keeps its classes', () => {
  const registry = JSON.parse(readFileSync(new URL('registry/registry.json', root), 'utf8'));
  const avatar = registry.items.find(item => item.name === 'avatar');
  assert.ok(avatar.files.some(file => file.path === 'lib/mark-ink.ts'));
  const tsx = readFileSync(new URL('registry/ui/avatar.tsx', root), 'utf8');
  assert.match(tsx, /variant = "default"/);
  assert.match(tsx, /bg-avatar text-headline text-avatar-foreground group-data-\[size=lg\]\/avatar:text-title3/);
});
