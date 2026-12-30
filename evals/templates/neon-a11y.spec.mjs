// The Neon base's own accessibility: axe on every screen in both modes, tag
// contrast, the segmented control's keyboard, focus return from the overlays
// and the DatePicker's format.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { computedColor as computed, expansionItems, focusColor, gotoExpansion, keyboardFocus, settled } from './expansion.mjs';
import { coreBaseline } from './core-baseline.mjs';
import { datePickerCell } from './core/date-picker.mjs';

for (const [layout, mode] of ['approval', 'extras', 'expansion'].flatMap((layout) => ['light', 'dark'].map((mode) => [layout, mode]))) {
  test(`${layout} passes axe in ${mode}`, async ({ page }) => {
    await page.goto(`/?layout=${layout}${mode === 'dark' ? '&mode=dark' : ''}`);
    await page.evaluate(() => document.fonts.ready);
    // Colors transition into dark mode; axe reads them once they settle.
    await settled(page);
    // The role-and-color span probes cn, not a component, so axe skips it. A disabled field's helper
    // is Core's Text/text-disabled, part of an inactive control (WCAG 1.4.3 exempts it); axe exempts
    // a disabled control's label but not its description.
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .exclude('[data-measure=role-and-color]').exclude('[data-measure=field-disabled] [data-slot=field-description]').analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}

// The pane-grids example (docs/design/examples/pane-grids.md) in both modes, in AppShell's narrow
// content pane and ContentLayout's wide one; the 375 and 1440 screenshots are its review captures.
for (const [layout, mode] of ['app', 'content'].flatMap((layout) => ['light', 'dark'].map((mode) => [layout, mode]))) {
  test(`pane-grids example in ${layout} passes axe in ${mode}`, async ({ page }) => {
    for (const width of [375, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?layout=${layout}&example=pane-grids${mode === 'dark' ? '&mode=dark' : ''}`);
      await page.evaluate(() => document.fonts.ready);
      await settled(page);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(violations.map((v) => `${width}px ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      await page.screenshot({ path: test.info().outputPath(`pane-grids-${layout}-${mode}-${width}.png`) });
    }
  });
}

// The fund-detail example (docs/design/examples/fund-detail.md), pattern P14, in both modes; the
// 375 and 1440 screenshots, full page, are its review captures. The chart is a slider a keyboard
// reads: moving it rewrites the figure above it, and leaving it restores the latest NAV.
for (const mode of ['light', 'dark']) {
  test(`fund-detail example passes axe in ${mode}, and its chart reads by keyboard`, async ({ page }) => {
    for (const width of [375, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?example=fund-detail${mode === 'dark' ? '&mode=dark' : ''}`);
      await page.evaluate(() => document.fonts.ready);
      await settled(page);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(violations.map((v) => `${width}px ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      // The content pane scrolls inside the shell, so a tall viewport captures the whole page.
      await page.setViewportSize({ width, height: 2000 });
      await page.screenshot({ path: test.info().outputPath(`fund-detail-${mode}-${width}.png`) });
      await page.setViewportSize({ width, height: 900 });
      const figure = page.locator('section[aria-label] .text-title1');
      const latest = await figure.textContent();
      await page.getByRole('slider').focus();
      await page.keyboard.press('Home');
      await expect(figure).not.toHaveText(latest);
      await expect(page.getByText(/^NAV ณ /)).toBeVisible();
      await page.screenshot({ path: test.info().outputPath(`fund-detail-${mode}-${width}-reading.png`) });
      await page.getByRole('slider').blur();
      await expect(figure).toHaveText(latest);
      // Nothing in the content pane is wider than the pane.
      const overflow = await page.evaluate(() => [...document.querySelectorAll('[data-slot], section, dl')].some((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'auto'));
      expect(overflow).toBe(false);
    }
  });
}

// The order-form example (docs/design/examples/order-form.md), pattern P15: the primary stays
// enabled, and pressing it with too much money shows the error on the field and the way to add
// money beside it. Captures: empty, then the error, at 375 and 1440 in both modes.
for (const mode of ['light', 'dark']) {
  test(`order-form example passes axe in ${mode}, and shows too little money on the field`, async ({ page }) => {
    for (const width of [375, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?example=order-form${mode === 'dark' ? '&mode=dark' : ''}`);
      await page.evaluate(() => document.fonts.ready);
      await settled(page);
      const axe = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations.map((v) => `${width}px ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
      expect(await axe()).toEqual([]);
      await page.screenshot({ path: test.info().outputPath(`order-form-${mode}-${width}.png`) });
      await page.getByLabel('จำนวนเงิน (บาท)').fill('20000');
      const buy = page.getByRole('button', { name: 'ซื้อกองทุน' }).first();
      await expect(buy).toBeEnabled();
      await buy.click();
      await expect(page.getByText('ยอดเงินในบัญชีไม่พอ')).toBeVisible();
      await expect(page.getByRole('button', { name: 'โอนเงินเข้าบัญชี' })).toBeVisible();
      await expect(page.getByLabel('จำนวนเงิน (บาท)')).toBeFocused();
      expect(await axe()).toEqual([]);
      await page.screenshot({ path: test.info().outputPath(`order-form-${mode}-${width}-error.png`) });
    }
  });
}

// The money-move example (docs/design/examples/money-move.md), pattern P16: a top-up runs in one
// sheet (a tap on a row advances, back returns, a warning before the details), and a withdrawal
// with nothing to withdraw says why and offers the fix. One capture per step.
for (const mode of ['light', 'dark']) {
  test(`money-move example passes axe in ${mode} at every step`, async ({ page }) => {
    for (const width of [375, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?example=money-move${mode === 'dark' ? '&mode=dark' : ''}`);
      await page.evaluate(() => document.fonts.ready);
      await settled(page);
      const step = async (name) => {
        await settled(page);
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
        expect(violations.map((v) => `${width}px ${name} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
        await page.screenshot({ path: test.info().outputPath(`money-move-${mode}-${width}-${name}.png`) });
      };
      await page.getByRole('button', { name: 'เติมเงิน' }).click();
      await expect(page.getByRole('heading', { name: 'เติมเงินเข้าพอร์ตไหน' })).toBeVisible();
      await step('1-port');
      await page.getByRole('button', { name: /พอร์ตหลัก/ }).click();
      await expect(page.getByRole('heading', { name: 'เติมเงินด้วยวิธีไหน' })).toBeVisible();
      await step('2-way');
      await page.getByRole('button', { name: 'ย้อนกลับ' }).click();
      await expect(page.getByRole('heading', { name: 'เติมเงินเข้าพอร์ตไหน' })).toBeVisible();
      await page.getByRole('button', { name: /พอร์ตหลัก/ }).click();
      await page.getByRole('button', { name: /พร้อมเพย์ QR/ }).click();
      await expect(page.getByRole('heading', { name: 'ตรวจสอบก่อนโอน' })).toBeVisible();
      await step('3-warning');
      await page.getByRole('button', { name: 'เข้าใจแล้ว' }).click();
      await expect(page.getByRole('heading', { name: 'เติมเงินเข้าพอร์ตหลัก' })).toBeVisible();
      await step('4-pay');
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: 'ถอนเงิน' }).click();
      await expect(page.getByRole('heading', { name: 'ยังไม่มีเงินให้ถอน' })).toBeVisible();
      await step('empty');
      await page.keyboard.press('Escape');
    }
  });
}

// The sections example (docs/design/examples/sections.md): its two pages and the board of every
// option and state, in both modes; the page screenshots, 2000 tall, are its review captures.
for (const [page, mode] of ['one', 'all', 'board'].flatMap((page) => ['light', 'dark'].map((mode) => [page, mode]))) {
  test(`sections ${page} passes axe in ${mode}`, async ({ page: tab }) => {
    for (const width of [375, 1440]) {
      await tab.setViewportSize({ width, height: page === 'board' ? 900 : 2000 });
      await tab.goto(`/?example=sections&page=${page}${mode === 'dark' ? '&mode=dark' : ''}`);
      await tab.evaluate(() => document.fonts.ready);
      await settled(tab);
      const { violations } = await new AxeBuilder({ page: tab }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(violations.map((v) => `${width}px ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      await tab.screenshot({ path: test.info().outputPath(`sections-${page}-${mode}-${width}.png`), fullPage: page === 'board' });
    }
  });
}

// The screen-patterns example (docs/design/examples/screen-patterns.md): four approved patterns,
// each in both modes at 375 and 1440; the screenshots, the whole page, are its review captures.
for (const [p, mode] of ['P2', 'P5', 'P6', 'P12'].flatMap((p) => ['light', 'dark'].map((mode) => [p, mode]))) {
  test(`screen-patterns ${p} passes axe in ${mode}`, async ({ page }) => {
    for (const width of [375, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?example=screen-patterns&p=${p}${mode === 'dark' ? '&mode=dark' : ''}`);
      await page.evaluate(() => document.fonts.ready);
      await settled(page);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(violations.map((v) => `${width}px ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      await page.setViewportSize({ width, height: 2000 });
      await page.screenshot({ path: test.info().outputPath(`screen-patterns-${p}-${mode}-${width}.png`) });
    }
  });
}

// The campaign-sections example (docs/design/examples/campaign-sections.md): the rules a Campaign
// Page can be measured on, and its booking flow. The screenshots are its review captures.
for (const width of [375, 768, 1024, 1440]) {
  test(`campaign-sections example holds at ${width}px`, async ({ page }) => {
    const height = width === 375 ? 812 : 900;
    await page.setViewportSize({ width, height });
    await page.goto('/?example=campaign-sections');
    await page.evaluate(() => document.fonts.ready);
    const shot = (state) => page.screenshot({ path: test.info().outputPath(`campaign-sections-${state}-${width}.png`), fullPage: true });
    const axe = async (state) => {
      await settled(page);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(violations.map((v) => `${state} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      await shot(state);
    };
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const cta = await page.getByRole('link', { name: 'จองที่นั่งฟรี' }).boundingBox();
    expect(cta.y + cta.height).toBeLessThanOrEqual(height);
    // Every headline: two rendered lines or fewer.
    for (const heading of await page.locator('h1, h2').all()) {
      const lines = await heading.evaluate((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
      });
      expect(lines, await heading.textContent()).toBeLessThanOrEqual(2);
    }
    // Every visible Pattern is drawn whole: its box keeps the file's ratio, never a strip.
    for (const image of await page.locator('main img:visible').all()) {
      const { box, file } = await image.evaluate((node) => ({ box: node.offsetWidth / node.offsetHeight, file: node.naturalWidth / node.naturalHeight }));
      expect(Math.abs(box - file)).toBeLessThan(0.02);
    }
    await axe('start');
    await page.getByRole('button', { name: 'ไม่เคยลงทุนเลย เรียนได้ไหม' }).press('Enter');
    await expect(page.getByText('ได้ คลาสเริ่มจากศูนย์')).toBeVisible();
    await page.getByRole('button', { name: 'จองที่', exact: true }).press('Enter');
    const accept = page.getByRole('checkbox', { name: 'ฉันอ่านและยอมรับเงื่อนไข' });
    await expect(accept).toBeFocused();
    await expect(accept).toHaveAttribute('aria-invalid', 'true');
    await expect(accept).toHaveAccessibleDescription('ยอมรับเงื่อนไขก่อนจองที่');
    await axe('error');
    await accept.press('Space');
    await page.getByRole('button', { name: 'จองที่', exact: true }).press('Enter');
    await expect(page.getByRole('heading', { name: 'จองที่แล้ว' })).toBeFocused();
    await axe('booked');
  });
}

// The screens themselves reflow too: at a 320 phone the page never scrolls sideways. A Table
// scrolls inside its own container, so it is not counted.
for (const layout of ['approval', 'extras', 'expansion']) {
  test(`${layout}: the screen fits a 320px viewport`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`/?layout=${layout}`);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => [...document.body.querySelectorAll('*')]
      .filter((el) => el.getBoundingClientRect().right > innerWidth + 1 && !el.closest('[data-slot=table-container]') && getComputedStyle(el).position !== 'fixed')
      .map((el) => `${el.tagName.toLowerCase()}.${(el.getAttribute('class') ?? '').split(' ').slice(0, 3).join('.')} right ${Math.round(el.getBoundingClientRect().right)}`))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
}

// WCAG 1.4.10 Reflow: an item fits a 320 CSS px phone, 288 inside its 16 gutters. The fixture screens
// hold items in fixed frames, so each outermost item is given a 288 box itself and nothing in it may
// run past that box. A part inside a box that clips or scrolls on its own (a Table, a Progress
// indicator) is exempt, as two-dimensional content is.
const PHONE = 288;
for (const layout of ['approval', 'extras', 'expansion']) {
  test(`${layout}: every item fits a 320px phone`, async ({ page }) => {
    await page.goto(`/?layout=${layout}`);
    await page.evaluate(() => document.fonts.ready);
    const past = await page.evaluate((width) => {
      const outermost = [...document.querySelectorAll('[data-slot]')].filter((el) => !el.parentElement.closest('[data-slot]') && el.getBoundingClientRect().width > 0);
      for (const el of outermost) Object.assign(el.style, { width: `${width}px`, minWidth: '0', maxWidth: `${width}px`, flexShrink: '0' });
      const found = [];
      for (const el of outermost) {
        const box = el.getBoundingClientRect();
        const clipped = (part) => {
          for (let up = part.parentElement; up && el.contains(up); up = up.parentElement) if (getComputedStyle(up).overflowX !== 'visible') return true;
          return false;
        };
        const over = [el, ...el.querySelectorAll('*')].filter((part) => {
          const r = part.getBoundingClientRect();
          return r.width > 0 && r.right > box.left + width + 0.5 && !clipped(part);
        });
        if (over.length) found.push([el.dataset.slot, Math.round(Math.max(...over.map((part) => part.getBoundingClientRect().right)) - box.left)]);
      }
      return found;
    }, PHONE);
    expect([...new Set(past.map(([slot, needs]) => `${slot}: ${needs}px`))]).toEqual([]);
  });
}

// Axe reads each overlay open, which the screen pass above cannot. An alert dialog and a sheet
// read theirs in their own expansion files.
const overlays = [
  ['dialog', 'click', '[data-measure=actions] button:nth-of-type(1)', '[data-slot=dialog-content]'],
  ['popover', 'click', '[data-measure=core-popover] button', '[data-slot=popover-content]'],
  ['date picker', 'click', '[data-measure=date] [data-slot=date-picker]', '[data-slot=popover-content]'],
  ['menu', 'click', '[data-measure=core-menu] button', '[data-slot=dropdown-menu-content]'],
  ['menu with selection', 'click', '[data-measure=core-menu-selection] button', '[data-slot=dropdown-menu-content]'],
  ['tooltip', 'focus', '[data-measure=help] button', '[data-slot=tooltip-content]'],
  ['toast', 'click', '[data-measure=toast-action] button', '[data-sonner-toast]'],
];
for (const [name, action, trigger, surface] of overlays) for (const mode of ['light', 'dark']) {
  test(`an open ${name} passes axe in ${mode}`, async ({ page }) => {
    await page.goto(`/?layout=extras${mode === 'dark' ? '&mode=dark' : ''}`);
    await page.evaluate(() => document.fonts.ready);
    await page.locator(trigger)[action]();
    await expect(page.locator(surface)).toBeVisible();
    await settled(page);
    const { violations } = await new AxeBuilder({ page }).include(surface).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}

test('every tag reads at 4.5:1 or more on its wash in light', async ({ page }) => {
  await page.goto('/?layout=approval');
  const ratios = await page.$$eval('[data-slot=tag]', (tags) => {
    const luminance = (rgb) => {
      const [r, g, b] = rgb.match(/[\d.]+/g).slice(0, 3).map((v) => { const c = Number(v) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    return tags.map((tag) => {
      const style = getComputedStyle(tag);
      const [a, b] = [luminance(style.color), luminance(style.backgroundColor)].sort((x, y) => y - x);
      return { variant: tag.dataset.variant, ratio: Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100 };
    });
  });
  expect(new Set(ratios.map((r) => r.variant))).toEqual(new Set(['warning', 'positive', 'negative']));
  for (const { variant, ratio } of ratios) expect(ratio, `${variant} tag`).toBeGreaterThanOrEqual(4.5);
});

// Core's List item: Focus turns the row's 2px stroke Focus/focus and hides its Divider.
for (const mode of ['light', 'dark']) test(`${mode}: a list row reached from the keyboard draws Core's Focus stroke inside it and hides its Divider`, async ({ page }) => {
  await page.goto(`/?layout=approval${mode === 'dark' ? '&mode=dark' : ''}`);
  const item = page.locator('[data-measure=list] li:nth-child(2)');
  const divider = item.locator('[data-slot=list-row-divider]');
  await expect(divider).toBeVisible();
  const focus = await keyboardFocus(page, item.locator('[data-slot=list-row]'));
  expect(focus.focusVisible).toBe(true);
  expect(focus.after).toBe(`outline 2px ${await focusColor(page)} -2px`);
  await expect(divider).toBeHidden();
});

test('a selected list row shows by its fill alone, one line is 56px and the last row has no Divider', async ({ page }) => {
  await page.goto('/?layout=approval');
  const rows = page.locator('[data-measure=list] [data-slot=list-row]');
  await expect(rows.first()).toHaveAttribute('aria-current', 'true');
  // The owner's call: no trailing Checkmark; the selected row's fill differs from its neighbour's.
  await expect(page.locator('[data-measure=list] li:nth-child(1) svg.lucide-check')).toHaveCount(0);
  const fill = (row) => row.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await fill(rows.first())).not.toBe(await fill(rows.nth(1)));
  await expect(page.locator('[data-measure=list] li:last-child [data-slot=list-row-divider]')).toBeHidden();
  await page.goto('/?layout=extras');
  const oneLine = page.locator('[data-measure=core-list] li:nth-child(2) [data-slot=list-row]');
  expect((await oneLine.boundingBox()).height).toBe(56);
  await expect(page.locator('[data-measure=core-list] li:nth-child(1) [data-slot=list-row]')).toBeDisabled();
});

// Core's Trailing Button: an action on the row's record sits inside its row, which spans the list.
test('a list row action sits inside its row, which spans the list', async ({ page }) => {
  await page.goto('/?layout=extras');
  const item = page.locator('[data-measure=core-list] li:nth-child(3)');
  const box = item.locator('[data-slot=list-row-box]');
  const action = box.locator('[data-slot=list-row-action] button');
  await expect(action).toBeVisible();
  // Its own button, never nested in the row's.
  await expect(item.locator('[data-slot=list-row] button')).toHaveCount(0);
  const [li, row, act, plain] = await Promise.all([item, box, action, page.locator('[data-measure=core-list] li:nth-child(2) [data-slot=list-row]')].map((l) => l.boundingBox()));
  // The row with an action is as wide as a row without one, and the action ends inside it.
  expect(row.width).toBe(plain.width);
  expect(row.x + row.width).toBeLessThanOrEqual(li.x + li.width);
  expect(act.x + act.width).toBeLessThanOrEqual(row.x + row.width);
  expect(act.x).toBeGreaterThan(row.x);
});

// Core's Table: Hover is a Body row's.
test('a table row fills on hover in the body only', async ({ page }) => {
  await page.goto('/?layout=extras');
  const hover = await computed(page, 'var(--layer-hover)');
  const fill = async (row) => { await row.hover(); await settled(page); return row.evaluate((el) => getComputedStyle(el).backgroundColor); };
  expect(await fill(page.locator('[data-measure=table] tbody tr').first())).toBe(hover);
  expect(await fill(page.locator('[data-measure=table] thead tr'))).not.toBe(hover);
});

test('the segmented control is one radio group the arrow keys move through', async ({ page }) => {
  await page.goto('/?layout=approval');
  const group = page.getByRole('radiogroup', { name: 'สถานะ / Status' });
  await group.getByRole('radio', { name: 'ทั้งหมด' }).focus();
  // Radix checks the radio its focus lands on only while the arrow is still down.
  await page.keyboard.down('ArrowRight');
  await expect(group.getByRole('radio', { name: 'รอ' })).toBeChecked();
  await page.keyboard.up('ArrowRight');
  await expect(group.getByRole('radio', { name: 'รอ' })).toBeFocused();
  await expect(page.locator('[data-measure=list] [data-slot=tag]')).toHaveText(Array(4).fill('รออนุมัติ'));
});

// Core's Focus state: the stroke inside the control turns Focus/focus, 3px on a field and 2px on a segment.
// A focused text field on the web is being edited, so it takes State=Focus, not Core's ring outside a field at rest.
for (const mode of ['light', 'dark']) test(`${mode}: a field and a segment reached from the keyboard draw Core's Focus stroke inside them`, async ({ page }) => {
  const dark = mode === 'dark' ? '&mode=dark' : '';
  await page.goto(`/?layout=approval${dark}`);
  const inside = async (control, width) => {
    const focus = await keyboardFocus(page, control);
    expect(focus.focusVisible).toBe(true);
    expect(focus.after).toBe(`outline ${width}px ${await focusColor(page)} -${width}px`);
  };
  await inside(page.locator('[data-measure=search] input'), 3);
  await inside(page.getByRole('radiogroup', { name: 'สถานะ / Status' }).getByRole('radio', { name: 'ทั้งหมด' }), 2);
  await page.goto(`/?layout=approval&pane=inspector${dark}`);
  await inside(page.locator('[data-measure=notes] textarea'), 3);
  await page.goto(`/?layout=extras${dark}`);
  await inside(page.locator('[data-measure=select] [data-slot=select-trigger]'), 3);
  await inside(page.locator('[data-measure=date] [data-slot=date-picker]'), 3);
  await inside(page.locator('[data-measure=core-dates] [data-date=invalid] [data-slot=date-picker]'), 3);
  // Focus shows over invalid, and a read-only field's 2px stroke grows to the 3px Focus stroke.
  await inside(page.locator('[data-measure=core-fields] [data-field=invalid] input'), 3);
  await inside(page.locator('[data-measure=core-fields] [data-field=read-only] input'), 3);
});

test('the dialog and the row menu return focus to their triggers', async ({ page }) => {
  await page.goto('/?layout=extras');
  const reject = page.getByRole('button', { name: 'ปฏิเสธคำขอ' });
  await reject.click();
  const dialog = page.getByRole('dialog', { name: 'ยืนยันการปฏิเสธ' });
  await expect(dialog).toBeVisible();
  // Radix hides the page behind the dialog from assistive technology, and keeps
  // every live region reachable: the toaster's, and the month heading of each
  // calendar on the screen (react-day-picker's aria-live). So it hides the
  // sections beside the calendars' rather than main (the trigger's own, and the
  // one after the calendars), and in a calendar everything but that heading.
  await expect(page.locator('[data-measure=actions]')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('[data-measure=core-buttons]')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('[data-measure=core-calendar] [data-calendar=date] [role=grid]')).toHaveAttribute('aria-hidden', 'true');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(reject).toBeFocused();

  const more = page.getByRole('button', { name: 'ตัวเลือก Somchai Jaidee' });
  await more.click();
  await expect(page.getByRole('menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toBeHidden();
  await expect(more).toBeFocused();
});

test('a menu row fills Layer/layer-hover-01 under the pointer and draws the Focus/focus stroke, with no fill, from the keyboard', async ({ page }) => {
  for (const mode of ['light', 'dark']) {
    await page.goto(`/?layout=extras${mode === 'dark' ? '&mode=dark' : ''}`);
    const trigger = page.locator('[data-measure=core-menu] button');
    const row = page.getByRole('menuitem', { name: 'แก้ไข' });
    const drawn = () => row.evaluate((el) => {
      const style = getComputedStyle(el);
      return { bg: style.backgroundColor, outline: `${style.outlineWidth} ${style.outlineColor}` };
    });
    const clear = 'rgba(0, 0, 0, 0)';
    // The pointer: the hover fill and no stroke, then the pressed fill; the press picks the row and closes the menu.
    await trigger.click();
    await row.hover();
    await settled(page);
    expect(await drawn(), `${mode} pointer`).toEqual({ bg: await computed(page, 'var(--color-bgElevation1Hover)'), outline: `2px ${clear}` });
    await page.mouse.down();
    await settled(page);
    expect((await drawn()).bg, `${mode} pressed`).toBe(await computed(page, 'var(--color-bgElevation1Active)'));
    await page.mouse.up();
    await expect(page.getByRole('menu')).toBeHidden();
    await expect(trigger).toBeFocused();

    // Opened from the keyboard, Radix moves focus to the first row: the stroke, and no fill.
    await page.mouse.move(0, 0);
    await page.keyboard.press('Enter');
    await expect(row).toBeFocused();
    await settled(page);
    expect(await drawn(), `${mode} keyboard`).toEqual({ bg: clear, outline: `2px ${await focusColor(page)}` });
    // A disabled row is skipped: the next key lands on the row after it.
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'ลบ' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toBeHidden();
    await expect(trigger).toBeFocused();
  }
});

test('a popover is a dialog its trigger opens, and Escape or a press outside closes it with focus back on the trigger', async ({ page }) => {
  await page.goto('/?layout=extras');
  const trigger = page.locator('[data-measure=core-popover] button');
  const popover = page.locator('[data-slot=popover-content]');
  await trigger.click();
  await expect(popover).toBeVisible();
  await expect(popover).toHaveRole('dialog');
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(popover).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(popover).toBeVisible();
  await page.locator('[data-measure=title] h1').click();
  await expect(popover).toBeHidden();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('a tooltip names its icon button, its caret meets the trigger, and Esc closes it with focus still on the trigger', async ({ page }) => {
  await page.goto('/?layout=extras');
  for (const [hook, caret] of [['help', { width: 16, height: 8 }], ['help-sm', { width: 8, height: 4 }], ['help-lg', { width: 16, height: 8 }]]) {
    const trigger = page.locator(`[data-measure=${hook}] button`);
    await trigger.focus();
    const tip = page.locator('[data-slot=tooltip-content]');
    await expect(tip).toBeVisible();
    await settled(page);
    const arrow = await tip.locator('[data-slot=tooltip-arrow]').boundingBox();
    const box = await trigger.boundingBox();
    expect({ width: Math.round(arrow.width), height: Math.round(arrow.height) }).toEqual(caret);
    // The tip sits above its trigger, the caret's point on the trigger's top edge and at its center.
    expect(Math.abs(arrow.y + arrow.height - box.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(arrow.x + arrow.width / 2 - (box.x + box.width / 2))).toBeLessThanOrEqual(1);
    await page.keyboard.press('Escape');
    await expect(tip).toBeHidden();
    await expect(trigger).toBeFocused();
  }
});

test('picking an option closes the select', async ({ page }) => {
  await page.goto('/?layout=extras');
  await page.getByRole('combobox', { name: 'ประเภท / Type' }).click();
  await page.getByRole('option', { name: 'ลาพักร้อน' }).click();
  await expect(page.getByRole('listbox')).toBeHidden();
  await expect(page.getByRole('combobox', { name: 'ประเภท / Type' })).toHaveText('ลาพักร้อน');
});

test("a select's All option is an item with value \"\": picked, it hands the caller \"\" and shows its own label", async ({ page }) => {
  await page.goto('/?layout=extras');
  const filter = page.getByRole('combobox', { name: 'กรองประเภท / Filter by type' });
  const held = page.locator('[data-filter-value]');
  await expect(filter).toHaveText('ทุกประเภท / All types');
  await expect(held).toHaveText('""');
  await filter.click();
  await expect(page.getByRole('option', { name: 'ทุกประเภท / All types' })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('option', { name: 'ลาพักร้อน' }).click();
  await expect(filter).toHaveText('ลาพักร้อน');
  await expect(held).toHaveText('"ลาพักร้อน"');
  await filter.click();
  await page.getByRole('option', { name: 'ทุกประเภท / All types' }).click();
  await expect(page.getByRole('listbox')).toBeHidden();
  await expect(filter).toHaveText('ทุกประเภท / All types');
  await expect(held).toHaveText('""');
});

test('the toast is announced politely without a provider in the screen', async ({ page }) => {
  await page.goto('/?layout=extras');
  await page.getByRole('button', { name: 'บันทึก', exact: true }).click();
  await expect(page.locator('[data-sonner-toast]')).toHaveText('บันทึกแล้ว / Saved');
  await expect(page.locator('section[aria-live]')).toHaveAttribute('aria-live', 'polite');
});

// Core's Snackbar (core/components/snackbar.md, Usage): at the top, never the bottom. Up to 600
// wide it is flush under the status bar, here the top of the page, and 8 from each side; past
// 600 it is centered 16 from the top edge and 320 to 540 wide: sonner's 356.
test('a toast sits at the top center: flush with the top and 8 from each side on a phone, 16 from the top past 600', async ({ page }) => {
  const placed = async (width) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/?layout=extras');
    await page.getByRole('button', { name: 'บันทึก', exact: true }).click();
    const toast = page.locator('[data-sonner-toast]');
    await expect(toast).toBeVisible();
    await settled(page);
    const box = await toast.boundingBox();
    return { top: Math.round(box.y), left: Math.round(box.x), right: Math.round(width - box.x - box.width), width: Math.round(box.width) };
  };
  expect(await placed(375)).toEqual({ top: 0, left: 8, right: 8, width: 359 });
  expect(await placed(600)).toEqual({ top: 0, left: 8, right: 8, width: 584 });
  expect(await placed(1440)).toEqual({ top: 16, left: 542, right: 542, width: 356 });
});

test('a toast leaves focus on its trigger, sets its icon 16px from its text, and its action fills on hover', async ({ page }) => {
  await page.goto('/?layout=extras');
  const trigger = page.locator('[data-measure=toast-action] button');
  await trigger.focus();
  await page.keyboard.press('Enter');
  const toast = page.locator('[data-sonner-toast]');
  await expect(toast).toBeVisible();
  await expect(trigger).toBeFocused();
  await settled(page);
  const icon = await toast.locator('[data-icon]').boundingBox();
  const text = await toast.locator('[data-title]').boundingBox();
  expect(Math.round(text.x - (icon.x + icon.width))).toBe(16);
  // Core's Medium glyph, 18px in a 24px box that stays by the first line: 16px below the toast's top.
  expect(Math.round(icon.y - (await toast.boundingBox()).y)).toBe(16);
  expect(await toast.locator('[data-icon] svg').evaluate((el) => el.getBoundingClientRect().width)).toBe(18);
  const action = toast.getByRole('button', { name: 'เลิกทำ' });
  await action.hover();
  await settled(page);
  expect(await action.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(await computed(page, 'var(--color-bgButtonTertiaryInverseHover)'));
  await action.click();
  await expect(toast).toBeHidden();
});

for (const mode of ['light', 'dark']) test(`${mode}: a button reached from the keyboard draws Core's focus color and its Hover fill`, async ({ page }) => {
  await page.goto(`/?layout=extras${mode === 'dark' ? '&mode=dark' : ''}`);
  const save = page.getByRole('button', { name: 'บันทึก', exact: true });
  const focus = await keyboardFocus(page, save);
  expect(focus.focusVisible).toBe(true);
  expect(focus.before).toBe('');
  // Focus/focus, 2px, 2px outside the button.
  expect(focus.after).toBe(`outline 2px ${await focusColor(page)} 2px`);
  await expect(save).toHaveCSS('background-color', await computed(page, 'var(--color-bgButtonSecondaryHover)'));
});

// Core's Interactive/<Size>: a Small or XSmall button keeps its look and takes a press in a 48px square or more.
test('a small button takes a press across a 48px target and keeps its size', async ({ page }) => {
  await page.goto('/?layout=extras');
  for (const [size, height] of [['sm', 36], ['xs', 28]]) {
    const button = page.locator(`[data-measure=core-buttons] [data-size=${size}]:enabled`).first();
    await button.scrollIntoViewIfNeeded();
    const reach = await button.evaluate((el) => {
      // Alone on the page, so a neighbor's own target can't answer for it.
      const alone = el.cloneNode(true);
      Object.assign(alone.style, { position: 'fixed', top: '100px', left: '100px', zIndex: '9999' });
      document.body.append(alone);
      const { left, top, width, height } = alone.getBoundingClientRect();
      const x = left + width / 2, y = top + height / 2;
      const hit = (dx, dy) => alone.contains(document.elementFromPoint(x + dx, y + dy));
      const half = Math.max(width, 48) / 2 - 1;
      const result = { height, above: hit(0, -23), below: hit(0, 23), start: hit(-half, 0), end: hit(half, 0), past: hit(0, -26) || hit(0, 26) };
      alone.remove();
      return result;
    });
    expect(reach, size).toEqual({ height, above: true, below: true, start: true, end: true, past: false });
  }
});

// Core's Checkbox: the Focus ring is square, Focus/focus 2px wide, its outer edge 4px out from the Box.
for (const mode of ['light', 'dark']) test(`${mode}: a checkbox reached from the keyboard draws Core's square Focus ring`, async ({ page }) => {
  await page.goto(`/?layout=extras${mode === 'dark' ? '&mode=dark' : ''}`);
  const news = page.getByRole('checkbox', { name: 'รับข่าวสาร / News' });
  const focus = await keyboardFocus(page, news);
  await expect(news).toBeFocused();
  expect(focus.focusVisible).toBe(true);
  expect(focus.before).toBe('');
  expect(focus.after).toBe(`outline 2px ${await focusColor(page)} 2px`);
  await expect(news).toHaveCSS('border-radius', '0px');
});

// One glyph per Selection, always drawn: the outlined square, the square cut by a check, the square cut by a bar.
test('a checkbox draws the glyph of its Selection, Space ticks it and a press takes indeterminate to checked', async ({ page }) => {
  await page.goto('/?layout=extras');
  const drawn = (box) => box.locator('[data-slot=checkbox-indicator] path').evaluateAll((paths) =>
    paths.flatMap((path, at) => (getComputedStyle(path).display === 'none' ? [] : [at])));
  const news = page.getByRole('checkbox', { name: 'รับข่าวสาร / News' });
  await expect(news).toHaveAttribute('aria-checked', 'false');
  expect(await drawn(news)).toEqual([0]);
  await news.focus();
  await page.keyboard.press('Space');
  await expect(news).toHaveAttribute('aria-checked', 'true');
  expect(await drawn(news)).toEqual([1]);
  await page.keyboard.press('Space');
  await expect(news).toHaveAttribute('aria-checked', 'false');

  const all = page.getByRole('checkbox', { name: 'ทุกบัญชี / All accounts' });
  await expect(all).toHaveAttribute('aria-checked', 'mixed');
  expect(await drawn(all)).toEqual([2]);
  await all.click();
  await expect(all).toHaveAttribute('aria-checked', 'true');
  expect(await drawn(all)).toEqual([1]);

  const channels = page.getByRole('checkbox', { name: 'ทุกช่องทาง / All channels' });
  await expect(channels).toBeDisabled();
  await expect(channels).toHaveAttribute('aria-checked', 'mixed');
  expect(await drawn(channels)).toEqual([2]);
});

// Core's Date and time: the calendar's three fixtures, with 15 October as today.
const gotoCalendars = async (page, mode = 'light') => {
  await page.clock.setFixedTime(new Date(2026, 9, 15, 12));
  await page.goto(`/?layout=extras${mode === 'dark' ? '&mode=dark' : ''}`);
  await page.evaluate(() => document.fonts.ready);
};
const calendarDay = (page, hook, date) => page.locator(`[data-measure=core-calendar] [data-calendar=${hook}] button[data-day="${date}"]`);
const box = async (locator) => {
  const { x, y, width, height } = await locator.boundingBox();
  return { left: Math.round(x), top: Math.round(y), right: Math.round(x + width), bottom: Math.round(y + height) };
};

// The cell is the target; the ring is drawn on the 36px Mark inside it: Focus/focus, 2px, 2px out.
for (const mode of ['light', 'dark']) test(`${mode}: a calendar day reached from the keyboard draws Core's Focus ring outside its Mark, and the pointer fills a Mark`, async ({ page }) => {
  await gotoCalendars(page, mode);
  await calendarDay(page, 'date', '2026-10-10').focus();
  await page.keyboard.press('ArrowRight');
  const day = calendarDay(page, 'date', '2026-10-11');
  await expect(day).toBeFocused();
  expect(await day.evaluate((el) => el.matches(':focus-visible'))).toBe(true);
  await expect(day).toHaveCSS('outline-style', 'none');
  const mark = day.locator('[data-slot=calendar-day-mark]');
  await expect(mark).toHaveCSS('outline-style', 'solid');
  await expect(mark).toHaveCSS('outline-width', '2px');
  await expect(mark).toHaveCSS('outline-offset', '2px');
  await expect(mark).toHaveCSS('outline-color', await focusColor(page));
  // A day the pointer is over takes Layer/layer-hover-01 in its Mark; a picked day keeps its disc.
  const hovered = calendarDay(page, 'date', '2026-10-20');
  await hovered.hover();
  await expect(hovered.locator('[data-slot=calendar-day-mark]')).toHaveCSS('background-color', await computed(page, 'var(--color-bgElevation1Hover)'));
  const picked = calendarDay(page, 'date', '2026-10-10');
  await picked.hover();
  await expect(picked.locator('[data-slot=calendar-day-mark]')).toHaveCSS('background-color', await computed(page, 'var(--color-bgToggleOn)'));
});

test("a calendar's Header, Weekdays and Weeks stack with no gap, and today's dot sits 4 under its number", async ({ page }) => {
  await gotoCalendars(page);
  const calendar = page.locator('[data-measure=core-calendar] [data-calendar=date] [data-slot=calendar]');
  const header = await box(calendar.locator('.rdp-month_caption'));
  const weekdays = await box(calendar.locator('.rdp-weekdays'));
  const weeks = await Promise.all((await calendar.locator('.rdp-week').all()).map(box));
  expect(weekdays.top).toBe(header.bottom);
  expect(weeks[0].top).toBe(weekdays.bottom);
  for (let at = 1; at < weeks.length; at++) expect(weeks[at].top).toBe(weeks[at - 1].bottom);
  // Seven 48px days: the grid is 336 wide, the arrows end at its right edge.
  expect(weeks[0].right - weeks[0].left).toBe(336);
  expect((await box(calendar.locator('.rdp-button_next'))).right).toBe(weeks[0].right);
  expect((await box(calendarDay(page, 'date', '2026-10-21'))).left).toBe((await box(calendarDay(page, 'date', '2026-10-20'))).right);
  await expect(calendar.locator('.rdp-weekday')).toHaveText(['S', 'M', 'T', 'W', 'T', 'F', 'S']);
  await expect(calendar.locator('.rdp-weekday').first()).toHaveAttribute('aria-label', 'Sunday');

  const today = calendarDay(page, 'date', '2026-10-15');
  const number = await box(today.locator('[data-slot=calendar-day-number]'));
  const dot = await box(today.locator('[data-slot=calendar-day-dot]'));
  expect(dot.top - number.bottom).toBe(4);
  expect(dot.left + dot.right).toBe(number.left + number.right);
  // Current and Selected is drawn as Selected: the dot goes.
  await expect(calendarDay(page, 'today', '2026-10-15').locator('[data-slot=calendar-day-dot]')).toHaveCount(0);
});

test('a calendar announces its days, moves by the keyboard and picks a day', async ({ page }) => {
  await gotoCalendars(page);
  const calendar = page.locator('[data-measure=core-calendar] [data-calendar=date] [data-slot=calendar]');
  await expect(calendar.getByRole('grid')).toHaveCount(1);
  const picked = calendarDay(page, 'date', '2026-10-10');
  await expect(picked).toHaveAccessibleName(/Saturday, October 10th, 2026/);
  await expect(calendar.locator('[role=gridcell][aria-selected=true]')).toHaveAttribute('data-day', '2026-10-10');
  await expect(calendarDay(page, 'date', '2026-10-15')).toHaveAttribute('aria-current', 'date');
  await expect(picked).not.toHaveAttribute('aria-current');
  // A disabled day is skipped by a press and announced.
  await expect(calendarDay(page, 'date', '2026-10-02')).toBeDisabled();

  await picked.focus();
  await page.keyboard.press('ArrowDown');
  await expect(calendarDay(page, 'date', '2026-10-17')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(calendar.locator('[role=gridcell][aria-selected=true]')).toHaveAttribute('data-day', '2026-10-17');
  await expect(picked.locator('[data-slot=calendar-day-mark]')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await page.keyboard.press('PageDown');
  await expect(calendar.locator('.rdp-caption_label')).toHaveText('November 2026');
  await expect(calendar.locator('.rdp-caption_label')).toHaveAttribute('aria-live', 'polite');
});

// Core's Icon button, Tertiary: an arrow that cannot move takes Icon/icon-disabled and no fill.
test('a calendar arrow at the first month is disabled in Core\'s Disabled ink', async ({ page }) => {
  await gotoCalendars(page);
  const calendar = page.locator('[data-measure=core-calendar] [data-calendar=today] [data-slot=calendar]');
  const previous = calendar.locator('.rdp-button_previous');
  await expect(previous).toHaveAttribute('aria-disabled', 'true');
  await expect(previous).toHaveCSS('color', await computed(page, 'var(--color-fgIconDisabled)'));
  await expect(previous).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await previous.click({ force: true });
  await expect(calendar.locator('.rdp-caption_label')).toHaveText('October 2026');
  const next = calendar.locator('.rdp-button_next');
  await expect(next).toHaveCSS('color', await computed(page, 'var(--color-fgIcon)'));
  await next.click();
  await expect(calendar.locator('.rdp-caption_label')).toHaveText('November 2026');
  await expect(previous).not.toHaveAttribute('aria-disabled');
});

// The arrow is disabled by aria-disabled, not the disabled attribute, so it keeps keyboard focus
// when it stops at the first month, and the Button's focus fill has to go by aria-disabled too.
test('a calendar arrow that turns disabled while it holds keyboard focus has no fill', async ({ page }) => {
  await gotoCalendars(page);
  const calendar = page.locator('[data-measure=core-calendar] [data-calendar=today] [data-slot=calendar]');
  const previous = calendar.locator('.rdp-button_previous');
  const transparent = 'rgba(0, 0, 0, 0)';
  await calendar.locator('.rdp-button_next').click();
  await expect(calendar.locator('.rdp-caption_label')).toHaveText('November 2026');
  expect((await keyboardFocus(page, previous)).focusVisible).toBe(true);
  await expect(previous).not.toHaveCSS('background-color', transparent);
  await page.keyboard.press('Enter');
  await expect(calendar.locator('.rdp-caption_label')).toHaveText('October 2026');
  await expect(previous).toHaveAttribute('aria-disabled', 'true');
  await expect(previous).toBeFocused();
  expect(await previous.evaluate((el) => el.matches(':focus-visible'))).toBe(true);
  await expect(previous).toHaveCSS('background-color', transparent);
});

// Core's Range start, In range and Range end: one band from the first disc's middle to the last's.
test("a range draws one band between its ends, and a new end moves it", async ({ page }) => {
  await gotoCalendars(page);
  const calendar = page.locator('[data-measure=core-calendar] [data-calendar=range] [data-slot=calendar]');
  const band = (date) => calendarDay(page, 'range', date).locator('[data-slot=calendar-day-band]');
  await expect(calendar.locator('[role=gridcell][aria-selected=true]')).toHaveCount(8);
  await expect(calendar.locator('[data-slot=calendar-day-band]')).toHaveCount(8);
  const start = await box(calendarDay(page, 'range', '2026-11-17'));
  const end = await box(calendarDay(page, 'range', '2026-11-24'));
  expect(await box(band('2026-11-17'))).toMatchObject({ left: start.left + 24, right: start.right });
  expect((await box(band('2026-11-18'))).left).toBe(start.right);
  expect(await box(band('2026-11-24'))).toMatchObject({ left: end.left, right: end.left + 24 });
  expect((await box(band('2026-11-23'))).right).toBe(end.left);
  // The band is 36 tall, centred in the 48px week.
  expect(await box(band('2026-11-20'))).toMatchObject({ top: start.top + 6, bottom: start.bottom - 6 });
  // The days outside it have none.
  await expect(band('2026-11-16')).toHaveCount(0);
  await expect(band('2026-11-25')).toHaveCount(0);

  await calendarDay(page, 'range', '2026-11-26').click();
  await expect(calendarDay(page, 'range', '2026-11-26')).toHaveAttribute('data-range', 'end');
  await expect(calendarDay(page, 'range', '2026-11-24')).toHaveAttribute('data-range', 'middle');
  await expect(calendar.locator('[data-slot=calendar-day-band]')).toHaveCount(10);
});

test('a loading button keeps its size, focus and name, is announced as busy and ignores a press', async ({ page }) => {
  await page.goto('/?layout=extras');
  const send = page.getByRole('button', { name: 'ส่งรายงาน' });
  const size = async () => { const { width, height } = await send.boundingBox(); return { width, height }; };
  const idle = await size();
  await send.focus();
  await page.keyboard.press('Enter');
  await expect(send).toHaveAttribute('aria-busy', 'true');
  await expect(page.locator('[data-sonner-toast]')).toHaveCount(1);
  expect(await size()).toEqual(idle);
  await expect(send).toBeFocused();
  // The spinner takes the label's place; the label stays in the button for its name and its width.
  await expect(send.locator('[data-slot=button-spinner]')).toBeVisible();
  await expect(send).toHaveCSS('-webkit-text-fill-color', 'rgba(0, 0, 0, 0)');
  await page.keyboard.press('Enter');
  await send.click();
  await page.waitForTimeout(300);
  await expect(page.locator('[data-sonner-toast]')).toHaveCount(1);
});

// Core's Icon button, Tertiary, Disabled binds no fill and Icon/icon-disabled. The snapshot's index
// reaches Button alone, so the icon sizes are held here; measure.mjs holds the Button's own cell.
for (const mode of ['light', 'dark']) test(`${mode}: a disabled ghost button has no fill at an icon size and Core's disabled fill with a label`, async ({ page }) => {
  await page.goto(`/?layout=extras${mode === 'dark' ? '&mode=dark' : ''}`);
  const disabled = page.locator('[data-measure=core-buttons] [data-variant=ghost]:disabled');
  const icon = disabled.and(page.locator('[data-size=icon]'));
  await expect(icon).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(icon).toHaveCSS('color', await computed(page, 'var(--color-fgIconDisabled)'));
  await expect(icon).toHaveCSS('opacity', '1');
  await expect(disabled.and(page.locator('[data-size=default]'))).toHaveCSS('background-color', await computed(page, 'var(--color-bgButtonDisabled)'));
});

test('the loading spinner turns once a second and stands still under reduced motion', async ({ page }) => {
  await page.goto('/?layout=extras');
  const spinner = page.locator('[data-measure=core-buttons] [aria-busy=true] [data-slot=button-spinner]');
  await expect(spinner).toHaveCSS('animation-duration', '1s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(spinner).toHaveCSS('animation-name', 'none');
});

// Core's Date picker (core/components/date-picker.md): the calendar opens under the field at Core's
// gap and width, as a dialog named by its month; focus goes to the picked day, else today, and Esc
// returns it to the field. The suite's clock makes 15 October today.
test.describe("the date picker's calendar", () => {
  const empty = '[data-measure=date] [data-slot=date-picker]';
  const surface = '[data-slot=popover-content]';
  const openAt = async (page, width, height) => {
    await page.setViewportSize({ width, height });
    await page.clock.setFixedTime(new Date(2026, 9, 15, 12));
    await page.goto('/?layout=extras');
    await page.locator(empty).click();
    await expect(page.locator(surface)).toBeVisible();
    await settled(page);
    return Promise.all([empty, surface, `${surface} [data-slot=calendar]`].map((selector) => page.locator(selector).boundingBox()));
  };

  test("opens under the field at Core's gap and width", async ({ page }) => {
    const { gap, w } = await coreBaseline(datePickerCell('open'), 'light');
    const [field, calendar] = await openAt(page, 1440, 900);
    expect(calendar.y - (field.y + field.height)).toBe(gap);
    expect(calendar.width).toBe(w);
    expect(calendar.x).toBe(field.x);
  });

  test('fits a 375px screen with its grid whole', async ({ page }) => {
    const [, calendar, grid] = await openAt(page, 375, 812);
    expect(calendar.x).toBeGreaterThanOrEqual(0);
    expect(calendar.x + calendar.width).toBeLessThanOrEqual(375);
    expect(grid.x).toBeGreaterThanOrEqual(calendar.x);
    expect(grid.x + grid.width).toBeLessThanOrEqual(calendar.x + calendar.width);
    expect(await page.locator(surface).evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });

  // Narrower than the grid's 336px the calendar's columns close up, so the whole month and the next
  // month's arrow are in view with no sideways scroll.
  test('fits a 320px screen with its grid whole', async ({ page }) => {
    const [, calendar, grid] = await openAt(page, 320, 700);
    expect(calendar.x).toBeGreaterThanOrEqual(0);
    expect(calendar.x + calendar.width).toBeLessThanOrEqual(320);
    expect(grid.x + grid.width).toBeLessThanOrEqual(calendar.x + calendar.width);
    expect(await page.locator(surface).evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(0);
    await expect(page.locator(`${surface} .rdp-button_next`)).toBeInViewport({ ratio: 1 });
  });

  test('is a dialog named by its month, takes focus on the picked day, else today, and returns it on Esc', async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 9, 15, 12));
    await page.goto('/?layout=extras');
    const open = async (field, month, day) => {
      await expect(field).toHaveAttribute('aria-haspopup', 'dialog');
      await expect(field).toHaveAttribute('aria-expanded', 'false');
      await field.focus();
      const fill = await field.evaluate((node) => getComputedStyle(node).backgroundColor);
      await page.keyboard.press('Enter');
      const dialog = page.getByRole('dialog', { name: month });
      await expect(dialog).toBeVisible();
      await expect(field).toHaveAttribute('aria-expanded', 'true');
      await expect(dialog.locator(`button[data-day="${day}"]`)).toBeFocused();
      // Core shows Open by the calendar: the field keeps its Enabled fill.
      await expect(field).toHaveCSS('background-color', fill);
      return dialog;
    };
    const closed = async (field, dialog) => {
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(field).toBeFocused();
    };
    const submitted = page.locator(empty);
    await closed(submitted, await open(submitted, 'October 2026', '2026-10-15'));
    const due = page.locator('[data-measure=core-dates] [data-date=filled] [data-slot=date-picker]');
    const dialog = await open(due, 'November 2026', '2026-11-17');
    // The dialog's name follows the month shown.
    await dialog.locator('.rdp-button_next').click();
    await expect(page.getByRole('dialog', { name: 'December 2026' })).toBeVisible();
    await closed(due, page.getByRole('dialog'));
  });
});

test.describe('in a Thai browser', () => {
  test.use({ locale: 'th-TH' });
  test('the DatePicker shows the format it is given, with no Buddhist year', async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 9, 15, 12));
    await page.goto('/?layout=extras');
    expect(await page.evaluate(() => new Date(2026, 9, 10).toLocaleDateString())).toContain('2569');
    const field = page.locator('[data-measure=date] [data-slot=date-picker]');
    await field.click();
    const calendar = page.locator('[data-slot=popover-content] [data-slot=calendar]');
    await expect(calendar.locator('.rdp-caption_label')).toHaveText('October 2026');
    await calendar.locator('button[data-day="2026-10-10"]').click();
    await expect(field).toHaveText('10/10/2026');
    await expect(field).toBeFocused();
  });
});

// Each registry expansion item's behavior checks, from expansion/<item>.mjs.
for (const item of expansionItems) if (item.a11y) test.describe(item.name, () => item.a11y({ test, expect, gotoExpansion, keyboardFocus, focusColor, computedColor: computed }));

test('a selection menu marks its checked rows, announces them, and keeps an unmarked row\'s label in line', async ({ page }) => {
  await page.goto('/?layout=extras');
  const trigger = page.locator('[data-measure=core-menu-selection] button');
  await trigger.click();
  const name = page.getByRole('menuitemradio', { name: 'ชื่อ' });
  const price = page.getByRole('menuitemradio', { name: 'ราคาล่าสุด' });
  const box = page.getByRole('menuitemcheckbox', { name: 'แสดงกองทุนที่ปิดรับ' });
  await expect(name).toHaveAttribute('aria-checked', 'true');
  await expect(price).toHaveAttribute('aria-checked', 'false');
  await expect(box).toHaveAttribute('aria-checked', 'true');
  // The 24px Frame holds the mark on a checked row and is empty on an unchecked one.
  expect(await name.locator('svg').count()).toBe(1);
  expect(await price.locator('svg').count()).toBe(0);
  // Every row, marked or not, starts its label 36px in (Core's Menu/Submenu/Selection/Padding left).
  for (const row of [name, price, box, page.getByRole('menuitem', { name: 'รีเซ็ต' })]) {
    expect(await row.evaluate((el) => getComputedStyle(el).paddingLeft)).toBe('36px');
  }
  // A pick moves the mark and closes the menu; a checkbox toggles.
  await price.click();
  await expect(page.getByRole('menu')).toBeHidden();
  await trigger.click();
  await expect(page.getByRole('menuitemradio', { name: 'ราคาล่าสุด' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('menuitemradio', { name: 'ชื่อ' })).toHaveAttribute('aria-checked', 'false');
  await page.getByRole('menuitemcheckbox', { name: 'แสดงกองทุนที่ปิดรับ' }).click();
  await expect(page.getByRole('menu')).toBeHidden();
  await trigger.click();
  await expect(page.getByRole('menuitemcheckbox', { name: 'แสดงกองทุนที่ปิดรับ' })).toHaveAttribute('aria-checked', 'false');
});

// Core's Motion: a small surface arrives in 240ms from 0.96 and leaves in 150, a scrim dims in over 700, and
// under reduced motion nothing scales. Read from each open surface's style, which a slow machine can't miss as
// it can a 110ms animation.
test('overlays open with Core\'s motion, and only fade under reduced motion', async ({ page }) => {
  const entrance = (selector) => page.locator(selector).evaluate((el) => {
    const { animationName, animationDuration } = getComputedStyle(el);
    return { duration: animationName === 'enter' ? Math.round(parseFloat(animationDuration) * 1000) : undefined, scale: Number(getComputedStyle(el).getPropertyValue('--tw-enter-scale').match(/[\d.]+/)[0]) };
  });
  const scale = (text) => (text > 1 ? text / 100 : text);
  for (const reducedMotion of ['no-preference', 'reduce']) {
    await page.emulateMedia({ reducedMotion });
    for (const [trigger, surface] of [
      ['[data-measure=select] [data-slot=select-trigger]', '[data-slot=select-content]'],
      ['[data-measure=actions] button:nth-of-type(1)', '[data-slot=dialog-content]'],
    ]) {
      await page.goto('/?layout=extras');
      await page.locator(trigger).click();
      const read = await entrance(surface);
      expect([read.duration, scale(read.scale)], `${surface} ${reducedMotion}`).toEqual(reducedMotion === 'reduce' ? [110, 1] : [240, 0.96]);
    }
    expect((await entrance('[data-slot=dialog-overlay]')).duration).toBe(700);
  }
});

test('a select shows its prompt in the value\'s ink and checks the chosen option at its left', async ({ page }) => {
  await page.goto('/?layout=extras');
  const trigger = page.getByRole('combobox', { name: 'กรองประเภท / Filter by type' });
  await expect(trigger).toHaveCSS('color', await computed(page, 'var(--foreground)'));
  await trigger.click();
  await settled(page);
  const chosen = page.locator('[role=option][data-state=checked]');
  const [row, mark] = [await chosen.boundingBox(), await chosen.locator('[data-slot=select-item-indicator] svg').boundingBox()];
  // The 20px check is centred in the 24px frame, 6 from the row's left.
  expect(Math.round(mark.x - row.x)).toBe(8);
});

test('a select opened from the keyboard rings one option, and the arrows move the ring', async ({ page }) => {
  await page.goto('/?layout=extras');
  await page.getByRole('combobox', { name: 'ประเภท / Type' }).focus();
  await page.keyboard.press('Enter');
  const ring = await computed(page, 'var(--ring)');
  const ringed = async () => {
    await settled(page);
    return page.locator('[role=option]').evaluateAll((options, color) => options.flatMap((el, index) => (getComputedStyle(el).outlineColor === color ? [index] : [])), ring);
  };
  expect(await ringed()).toEqual([0]);
  await page.keyboard.press('ArrowDown');
  // Radix moves focus in a timeout after the key, so the first read can come before it.
  await expect.poll(ringed).toEqual([1]);
});

test('a press between two stacked checkboxes 12px apart belongs to the nearer one', async ({ page }) => {
  await page.goto('/?layout=extras');
  const nearer = await page.locator('#check-unchecked, [data-slot=checkbox]:not([disabled])').first().evaluate((el) => {
    const stack = document.body.appendChild(Object.assign(document.createElement('div'), { style: 'position:fixed;top:40px;left:40px;z-index:99;display:grid;gap:12px' }));
    const [a, b] = [el.cloneNode(true), el.cloneNode(true)];
    stack.append(a, b);
    const [first, second] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
    const at = (y) => document.elementFromPoint(first.x + 12, y);
    const out = [at(first.bottom + 4) === a, at(second.top - 4) === b];
    stack.remove();
    return out;
  });
  expect(nearer).toEqual([true, true]);
});

// Core's Active is a field edited after a tap or a click, Focus one reached from the keyboard. The browser
// calls both :focus-visible.
test('a pressed field takes Core\'s Active until it loses focus, and one reached from the keyboard takes Focus', async ({ page }) => {
  await page.goto('/?layout=extras');
  const [strong, ring] = [await computed(page, 'var(--line-strong)'), await computed(page, 'var(--ring)')];
  const field = page.locator('[data-field=placeholder] input');
  await field.click();
  await page.keyboard.type('a');
  await expect(field).toHaveCSS('outline-color', strong);
  await expect(field).toHaveCSS('background-color', await computed(page, 'var(--background)'));
  await field.blur();
  await field.focus();
  await expect(field).toHaveCSS('outline-color', ring);
  await field.blur();
  await page.locator('[data-field=placeholder] label').click();
  await expect(field).toBeFocused();
  await expect(field).toHaveCSS('outline-color', strong);

  await page.goto('/?layout=expansion');
  const group = page.locator('[data-slot=input-group]:has(input:enabled)').first();
  await group.locator('[data-slot=input-group-addon]').first().click({ position: { x: 2, y: 2 } });
  await expect(group.locator('input')).toBeFocused();
  await expect(group).toHaveCSS('outline-color', strong);
});

test('a select opened by a press rings no option until a key is used', async ({ page }) => {
  await page.goto('/?layout=extras');
  const trigger = page.getByRole('combobox', { name: 'ประเภท / Type' });
  const ring = await computed(page, 'var(--ring)');
  const ringed = () => page.locator('[role=option]').evaluateAll((options, color) => options.filter((el) => getComputedStyle(el).outlineColor === color).length, ring);
  await trigger.click();
  await expect(page.locator('[role=option]:focus')).toHaveCount(1);
  await settled(page);
  expect(await ringed()).toBe(0);
  await page.keyboard.press('ArrowDown');
  await expect.poll(ringed).toBe(1);
});

test('an alert that is not destructive opens on its action, side by side with Cancel', async ({ page }) => {
  await page.goto('/?layout=extras');
  await page.getByRole('button', { name: 'ออกจากระบบ' }).click();
  const alert = page.getByRole('alertdialog');
  const [cancel, action] = [alert.getByRole('button', { name: 'ยกเลิก' }), alert.getByRole('button', { name: 'ออก', exact: true })];
  await expect(action).toBeFocused();
  await settled(page);
  const [left, right] = [await cancel.boundingBox(), await action.boundingBox()];
  expect([left.y === right.y, Math.round(left.width), Math.round(right.width)]).toEqual([true, 130, 130]);
});

test('an alert whose only field is a checkbox in a form opens on its action, not on the unseen input', async ({ page }) => {
  await page.goto('/?layout=extras');
  await page.getByRole('button', { name: 'ขออนุมัติ' }).click();
  await expect(page.getByRole('alertdialog').getByRole('button', { name: 'ส่ง', exact: true })).toBeFocused();
});

test('a Toaster with closeButton keeps Close on a toast with no action, which still leaves by its lines', async ({ page }) => {
  await page.clock.install();
  await page.goto('/?layout=extras&own-toaster');
  await page.getByRole('button', { name: 'คัดลอกลิงก์' }).click();
  await page.clock.runFor(500);
  await expect(page.getByRole('button', { name: 'Close toast' })).toBeVisible();
  await page.mouse.move(2, 700);
  await page.clock.runFor(3500);
  await expect(page.locator('[data-sonner-toast]')).toHaveCount(0);
});

test('toasts show one at a time, stay by their lines, and one with an action stays until it is closed', async ({ page }) => {
  await page.clock.install();
  await page.goto('/?layout=extras');
  const toasts = page.locator('[data-sonner-toast]');
  const shown = page.locator('[data-sonner-toast][data-visible=true]');
  const stays = async (button, ms) => {
    await page.getByRole('button', { name: button, exact: true }).click();
    await page.clock.runFor(100);
    await expect(shown).toHaveCount(1);
    await page.mouse.move(2, 700);
    await page.clock.runFor(ms - 400);
    await expect(shown, `${button} is still there`).toHaveCount(1);
    await page.clock.runFor(1000);
    await expect(toasts, `${button} has left`).toHaveCount(0);
  };
  await stays('บันทึก', 3000);
  await stays('ยกเลิกคำขอ', 5000);
  await page.getByRole('button', { name: 'บันทึก', exact: true }).click();
  await page.locator('[data-measure=toast-action] button').click();
  await page.clock.runFor(500);
  await expect(shown).toHaveCount(1);
  await page.clock.runFor(60_000);
  await expect(toasts).toHaveCount(1);
  const [action, close] = [toasts.getByRole('button', { name: 'เลิกทำ' }), toasts.getByRole('button', { name: 'Close toast' })];
  const [at, end] = [await action.boundingBox(), await close.boundingBox()];
  expect([Math.round(end.width), Math.round(end.height), end.x >= at.x + at.width]).toEqual([48, 48, true]);
  await close.click();
  await page.clock.runFor(500);
  await expect(toasts).toHaveCount(0);
});

for (const mode of ['light', 'ash', 'onyx', 'dark']) test(`${mode}: a toast's Close has no fill until a pointer reaches it`, async ({ page }) => {
  await page.goto(`/?layout=extras&mode=${mode}`);
  await page.locator('[data-measure=toast-action] button').click();
  const close = page.getByRole('button', { name: 'Close toast' });
  await expect(close).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await close.hover();
  await expect(close).toHaveCSS('background-color', await computed(page, 'var(--color-bgButtonTertiaryInverseHover)'));
});

test('a loading toast shows a ring, and its outcome takes the ring\'s place', async ({ page }) => {
  await page.goto('/?layout=extras');
  await page.getByRole('button', { name: 'บันทึกแผน' }).click();
  const toast = page.locator('[data-sonner-toast]');
  await expect(toast.locator('.animate-spin')).toBeVisible();
  // The toast is still sliding in, so both boxes are read in one frame. The ring turns, so its centre is what holds still.
  const { size, off } = await toast.locator('[data-icon]').evaluate((icon) => {
    const [box, ring] = [icon, icon.querySelector('.animate-spin')].map((el) => el.getBoundingClientRect());
    const centre = (r) => [r.x + r.width / 2, r.y + r.height / 2];
    return { size: [icon.offsetWidth, icon.offsetHeight], off: Math.max(...centre(box).map((at, i) => Math.abs(at - centre(ring)[i]))) };
  });
  expect(size).toEqual([24, 24]);
  expect(off).toBeLessThanOrEqual(1);
  await expect(toast).toHaveText('บันทึกแผนแล้ว');
  await expect(toast.locator('.animate-spin')).toBeHidden();
  await expect(toast.locator('[data-icon] svg')).toBeVisible();
});

test('a popover\'s arrow points at its trigger from 8px away, and the calendar in a date field has none', async ({ page }) => {
  await page.goto('/?layout=extras');
  const trigger = page.locator('[data-measure=core-popover] button');
  await trigger.click();
  await settled(page);
  const [at, surface, arrow] = [await trigger.boundingBox(), await page.locator('[data-slot=popover-content]').boundingBox(), await page.locator('[data-slot=popover-arrow]').boundingBox()];
  const under = surface.y > at.y;
  expect(Math.round(under ? surface.y - (at.y + at.height) : at.y - (surface.y + surface.height))).toBe(21);
  expect(Math.abs(arrow.x + arrow.width / 2 - (at.x + at.width / 2))).toBeLessThanOrEqual(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-slot=popover-content]')).toHaveCount(0);
  await page.locator('[data-measure=date] [data-slot=date-picker]').click();
  await expect(page.locator('[data-slot=popover-content]')).toBeVisible();
  await expect(page.locator('[data-slot=popover-arrow]')).toHaveCount(0);
});

test('a chosen segment\'s fill and a selected tab\'s Line slide from the last one, and do not under reduced motion', async ({ page }) => {
  // The slides are read in the page as they start: 70ms can be over before the test gets to look.
  const slides = (item, part) => page.locator(item).nth(1).evaluate((el, slot) => new Promise((done) => {
    el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 }));
    el.click();
    const mark = el.querySelector(`[data-slot=${slot}]`);
    let frames = 0;
    const look = () => {
      const [slide] = mark.getAnimations();
      if (slide || ++frames > 10) return done(slide ? { duration: slide.effect.getTiming().duration, moves: /translateX\(-\d/.test(slide.effect.getKeyframes()[0].transform) } : null);
      requestAnimationFrame(look);
    };
    queueMicrotask(look);
  }), part);
  for (const reducedMotion of ['no-preference', 'reduce']) {
    await page.emulateMedia({ reducedMotion });
    const moving = reducedMotion === 'no-preference';
    await page.goto('/?layout=extras');
    expect(await slides('[data-segments=lg] [role=radio]', 'segmented-control-slide'), reducedMotion).toEqual(moving ? { duration: 150, moves: true } : null);
    await page.goto('/?layout=expansion');
    expect(await slides('[data-measure=tabs-default] [role=tab]', 'tabs-indicator'), reducedMotion).toEqual(moving ? { duration: 70, moves: true } : null);
  }
});

test('a small segment takes a press in Core\'s 48px target', async ({ page }) => {
  await page.goto('/?layout=extras');
  const segment = page.locator('[data-segments=sm] [role=radio]').first();
  const hit = await segment.evaluate((el) => {
    el.scrollIntoView({ block: 'center' });
    const { left, width, top, height } = el.getBoundingClientRect();
    const middle = top + height / 2;
    return [-23, 23].map((y) => document.elementFromPoint(left + width / 2, middle + y) === el);
  });
  expect(hit).toEqual([true, true]);
});

test('a button with no room for its label wraps it, keeps one line in a row that has room, and keeps its fill while loading', async ({ page }) => {
  await page.goto('/?layout=extras');
  const send = page.getByRole('button', { name: 'ส่งรายงาน' });
  const heights = await send.evaluate((el) => {
    const label = el.firstChild;
    const read = () => Math.round(el.getBoundingClientRect().height);
    const one = read();
    const text = label.textContent;
    label.textContent = 'ยืนยันคำสั่งซื้อกองทุนรวมทั้งหมดในตะกร้า';
    const holder = document.body.appendChild(Object.assign(document.createElement('div'), { style: 'width:200px' }));
    const home = el.parentElement, next = el.nextSibling;
    holder.append(el);
    const [wrapped, inside] = [read(), el.scrollWidth <= 200 && el.getBoundingClientRect().width <= 200];
    // Beside text that gives way, the button keeps its one line.
    holder.style.cssText = 'width:600px;display:flex;align-items:center';
    holder.prepend(Object.assign(document.createElement('p'), { textContent: 'ก '.repeat(400), style: 'min-width:0' }));
    const row = read();
    label.textContent = text;
    home.insertBefore(el, next);
    holder.remove();
    return { one, wrapped, inside, row };
  });
  expect(heights.one).toBe(56);
  expect(heights.wrapped).toBeGreaterThan(56);
  expect(heights.inside).toBe(true);
  expect(heights.row).toBe(56);
  await send.click();
  await expect(send).toHaveAttribute('aria-busy', 'true');
  await send.hover();
  await settled(page);
  await expect(send).toHaveCSS('background-color', await computed(page, 'var(--button-secondary)'));
});
