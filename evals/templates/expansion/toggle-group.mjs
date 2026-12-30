// toggle-group → Core's Selection tag in Secondary Navy. Each size's pressed and unpressed items
// (box, padding, type, fill and the ring inside), the check a pressed one adds, the 8px
// between items, a disabled group's tokens and a vertical group's full-width items. toggle, a
// Supporting item, is measured here through toggle-group's items and has no screen of its own.
// The CDS selectors (a ButtonGroup of Buttons) stay for the CDS target and for the widths and
// gaps, which Core's Selection tag does not give.
import { coreBaseline } from '../core-baseline.mjs';
import { selectionTagCell, selectionTagCheck, selectionTagFocusRing } from '../core/selection-tag.mjs';

const at = (hook) => `[data-measure=toggle-group-${hook}]`;
const neon = (hook, n) => `${at(hook)} [data-slot=toggle-group-item]:nth-child(${n})`;
const item = (hook, n, check, cell) => ({ cds: `${at(hook)} li:nth-child(${n}) > button`, neon: neon(hook, n), check, core: selectionTagCell(cell) });
// CDS's buttons have no ring, so the baseline holds none: the ring is held to Core alone.
const ring = (hook, n, cell) => ({ neon: neon(hook, n), check: ['border'], core: selectionTagCell(cell) });
const check = (hook, n, cell) => ({ neon: `${neon(hook, n)} [data-slot=toggle-check]`, check: ['color'], core: selectionTagCheck(cell) });
const look = ['h', 'w', 'pad', 'radius', 'font', 'color', 'bg'];
const pressed = (cell) => ({ ...cell, Selected: 'True' });
const [sm, lg, off] = [{ Size: 'Small' }, { Size: 'Large' }, { State: 'Disabled' }];

export const screens = [
  {
    targets: {
      defaultPressed: item('default', 1, look, pressed({})),
      defaultUnpressed: item('default', 2, look, {}),
      defaultPressedLast: item('default', 3, ['h', 'w', 'bg'], pressed({})),
      defaultPressedCheck: check('default', 1, {}),
      disabledPressedCheck: check('disabled', 1, off),
      defaultPressedRing: ring('default', 1, pressed({})),
      defaultUnpressedRing: ring('default', 2, {}),
      smPressed: item('sm', 2, look, pressed(sm)),
      smUnpressed: item('sm', 1, look, sm),
      smUnpressedLast: item('sm', 3, ['h', 'w'], sm),
      smPressedRing: ring('sm', 2, pressed(sm)),
      smUnpressedRing: ring('sm', 1, sm),
      lgPressed: item('lg', 1, look, pressed(lg)),
      lgUnpressed: item('lg', 2, look, lg),
      lgPressedRing: ring('lg', 1, pressed(lg)),
      lgUnpressedRing: ring('lg', 2, lg),
      disabledPressed: item('disabled', 1, ['h', 'color', 'bg', 'opacity'], pressed(off)),
      disabledUnpressed: item('disabled', 2, ['h', 'color', 'bg', 'opacity'], off),
      disabledPressedRing: ring('disabled', 1, pressed(off)),
      disabledUnpressedRing: ring('disabled', 2, off),
      verticalPressed: item('vertical', 1, ['h', 'w', 'bg'], pressed({})),
      verticalUnpressed: item('vertical', 2, ['h', 'w', 'bg'], {}),
    },
    gaps: [
      ['defaultPressed', 'defaultUnpressed', 'x'],
      ['defaultUnpressed', 'defaultPressedLast', 'x'],
      ['smUnpressed', 'smPressed', 'x'],
      ['lgPressed', 'lgUnpressed', 'x'],
      ['disabledPressed', 'disabledUnpressed', 'x'],
      ['verticalPressed', 'verticalUnpressed', 'y'],
      ['defaultPressed', 'smUnpressed', 'y'],
    ],
  },
];

// Radix's keyboard model: one Tab stop per group, which lands on its first
// pressed item; arrows move focus without pressing, Space and Enter press. Single mode is a radio group, so pressing
// one item releases the other; multiple mode is a toolbar of aria-pressed
// buttons, each pressed on its own. Keyboard focus keeps the tag's look and
// draws Core's Focus ring round it, 2px wide with a 2px gap.
export function a11y({ test, expect, gotoExpansion, keyboardFocus, focusColor }) {
  test("a toggle reached from the keyboard shows Core's Focus ring outside its own", async ({ page }) => {
    await gotoExpansion(page);
    const assets = page.getByRole('toolbar', { name: 'สินทรัพย์ / Assets' }).getByRole('button', { name: 'หุ้น' });
    const period = page.getByRole('radiogroup', { name: 'ช่วงเวลา / Period' }).getByRole('radio', { name: 'สัปดาห์ / 1W' });
    const view = page.getByRole('radiogroup', { name: 'มุมมอง / View' }).getByRole('radio', { name: 'รายการ / List' });
    // The ring is a pseudo-element: the tag's outline is already the ring inside it.
    const focusRing = (toggle) => toggle.evaluate((el) => {
      const ring = getComputedStyle(el, '::after');
      if (ring.content === 'none') return null;
      return { inset: [ring.top, ring.right, ring.bottom, ring.left].map(parseFloat), radius: parseFloat(ring.borderTopLeftRadius), border: { width: parseFloat(ring.borderTopWidth), color: ring.borderTopColor } };
    });
    for (const [toggle, Size] of [[assets, 'Medium'], [period, 'Small'], [view, 'Large']]) {
      expect(await focusRing(toggle), `${Size} at rest`).toBeNull();
      const focus = await keyboardFocus(page, toggle);
      await expect(toggle).toBeFocused();
      expect(focus.focusVisible).toBe(true);
      const core = await coreBaseline(selectionTagFocusRing({ Size }), 'light');
      expect(await focusRing(toggle), Size).toEqual({ inset: [-4, -4, -4, -4], radius: core.radius, border: { width: core.border.width, color: await focusColor(page) } });
      // The ring inside stays and still tells pressed from not: 2px in the tag's ink.
      expect(focus.after, `${Size}'s own ring`).toBe(focus.before);
      await expect(toggle).toHaveCSS('outline-width', '2px');
      await expect(toggle).toHaveCSS('outline-offset', '-2px');
    }
  });

  test("a pressed toggle shows Core's check in the leading icon's place, and an icon alone keeps its icon", async ({ page }) => {
    await gotoExpansion(page);
    const check = (toggle) => toggle.locator('[data-slot=toggle-check]');
    const width = async (toggle) => (await toggle.boundingBox()).width;
    for (const [group, role, on, off, size, gap] of [
      ['สินทรัพย์ / Assets', 'button', 'หุ้น', 'กองทุน', 18, 8],
      ['ช่วงเวลา / Period', 'radio', 'สัปดาห์ / 1W', 'เดือน / 1M', 16, 4],
      ['มุมมอง / View', 'radio', 'รายการ / List', 'ตาราง / Grid', 20, 12],
    ]) {
      const items = page.getByRole(role === 'radio' ? 'radiogroup' : 'toolbar', { name: group });
      const [pressed, unpressed] = [on, off].map((name) => items.getByRole(role, { name, exact: true }));
      await expect(check(pressed)).toBeVisible();
      await expect(check(unpressed)).toBeHidden();
      const box = await check(pressed).boundingBox();
      expect([box.width, box.height], group).toEqual([size, size]);
      const before = await width(unpressed);
      await unpressed.click();
      await expect(check(unpressed)).toBeVisible();
      expect(await width(unpressed) - before, `${group}: wider by the check and its gap`).toBeCloseTo(size + gap, 0);
    }
    const icons = page.getByRole('toolbar', { name: 'ตัวกรอง / Icons' });
    const labelled = icons.getByRole('button', { name: 'ถือครอง / Held' });
    const alone = icons.getByRole('button', { name: 'ติดตาม / Follow' });
    for (const [toggle, icon, checked] of [[labelled, 'wallet', true], [alone, 'heart', false]]) {
      const own = toggle.locator(`.lucide-${icon}`);
      await expect(own).toBeVisible();
      await expect(check(toggle)).toBeHidden();
      const before = await width(toggle);
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      await expect(own).toBeVisible({ visible: !checked });
      await expect(check(toggle)).toBeVisible({ visible: checked });
      expect(await width(toggle), `${icon}: the same width`).toBeCloseTo(before, 1);
      await toggle.click();
      await expect(own, 'the icon comes back').toBeVisible();
    }
  });

  test('single mode: arrows move focus, Space and Enter choose one item and release the other', async ({ page }) => {
    await gotoExpansion(page);
    const group = page.getByRole('radiogroup', { name: 'ช่วงเวลา / Period' });
    const [day, week, month] = ['วัน / 1D', 'สัปดาห์ / 1W', 'เดือน / 1M'].map((name) => group.getByRole('radio', { name }));
    await expect(week).toBeChecked();
    await week.focus();
    await page.keyboard.press('ArrowRight');
    await expect(month).toBeFocused();
    await expect(week, 'an arrow moves focus only').toBeChecked();
    await page.keyboard.press('Space');
    await expect(month).toBeChecked();
    await expect(week).not.toBeChecked();
    await page.keyboard.press('ArrowRight');
    await expect(day, 'focus wraps round the group').toBeFocused();
    await page.keyboard.press('Enter');
    await expect(day).toBeChecked();
    await expect(month).not.toBeChecked();
  });

  test('multiple mode: arrows move focus, Space and Enter press each item on its own', async ({ page }) => {
    await gotoExpansion(page);
    const group = page.getByRole('toolbar', { name: 'สินทรัพย์ / Assets' });
    const [stock, fund, gold] = ['หุ้น', 'กองทุน', 'ทอง'].map((name) => group.getByRole('button', { name }));
    await expect(stock).toHaveAttribute('aria-pressed', 'true');
    await expect(fund).toHaveAttribute('aria-pressed', 'false');
    await stock.focus();
    await page.keyboard.press('ArrowRight');
    await expect(fund).toBeFocused();
    await page.keyboard.press('Space');
    for (const pressed of [stock, fund, gold]) await expect(pressed).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('ArrowLeft');
    await expect(stock).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(stock).toHaveAttribute('aria-pressed', 'false');
    await expect(fund).toHaveAttribute('aria-pressed', 'true');
  });

  test('a row of toggles wraps with 8px down when it runs out of room', async ({ page }) => {
    await gotoExpansion(page);
    const group = page.getByRole('toolbar', { name: 'สินทรัพย์ / Assets' });
    await group.evaluate((el) => { el.style.width = '150px'; });
    const boxes = await group.locator('[data-slot=toggle-group-item]').evaluateAll((items) => items.map((el) => el.getBoundingClientRect().toJSON()));
    expect(boxes.at(-1).top - boxes[0].bottom).toBeCloseTo(8, 1);
    expect(boxes.at(-1).left).toBeCloseTo(boxes[0].left, 1);
  });

  test('a disabled group takes no presses', async ({ page }) => {
    await gotoExpansion(page);
    const group = page.getByRole('toolbar', { name: 'ความเสี่ยง / Risk' });
    for (const name of ['ต่ำ / Low', 'สูง / High']) await expect(group.getByRole('button', { name })).toBeDisabled();
    await expect(group.getByRole('button', { name: 'ต่ำ / Low' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('Thai and English labels stay on one line inside the group at 375 and 1440', async ({ page }) => {
    for (const width of [375, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await gotoExpansion(page);
      await page.evaluate(() => document.fonts.ready);
      const rows = await page.locator('[data-measure=toggle-group] [data-slot=toggle-group]').evaluateAll((groups) => groups.map((group) => {
        const box = group.getBoundingClientRect();
        return [...group.children].map((el) => {
          const item = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          const text = item.height - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
          return { label: el.textContent, lines: Math.round(text / parseFloat(style.lineHeight)), inside: item.right <= box.right + 0.5 && el.scrollWidth <= el.clientWidth };
        });
      }).flat());
      for (const row of rows) {
        expect(row.lines, `${width}px ${row.label}`).toBe(1);
        expect(row.inside, `${width}px ${row.label}`).toBe(true);
      }
    }
  });
}
