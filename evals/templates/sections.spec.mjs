// The sections example (examples/sections): every option and state fits its page, and each
// section works from the keyboard as skills/neon-create/references/sections.md says.
import { test, expect } from '@playwright/test';

const open = async (page, query, width) => {
  if (width) await page.setViewportSize({ width, height: 900 });
  await page.goto(`/?example=sections&${query}`);
  await page.evaluate(() => document.fonts.ready);
};

// What reaches past the section it sits in, text that is cut or that covers other text, scrollers aside.
const misfits = () => [...document.querySelectorAll('main > div, section')].flatMap((root) => {
  const box = root.getBoundingClientRect();
  if (!box.width) return [];
  return [...root.querySelectorAll('*')].filter((el) => {
    if (el.closest('.overflow-x-auto') || el.closest('.sr-only') || el.closest('svg')) return false;
    const r = el.getBoundingClientRect(), style = getComputedStyle(el);
    if (!r.width) return false;
    return r.right > box.right + 0.5 || r.left < box.left - 0.5 || style.textOverflow === 'ellipsis' || (el.tagName === 'BUTTON' && el.scrollWidth > el.clientWidth + 1);
  }).map((el) => `${root.dataset.cell ?? root.getAttribute('aria-label') ?? ''} ${el.tagName} ${el.className} ${el.textContent.slice(0, 40)}`);
});

for (const width of [320, 375, 500, 988, 1440]) {
  test(`sections fit at ${width}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    for (const query of ['page=board', 'page=one', 'page=one&several', 'page=one&set=หน้าพอร์ตลดหย่อนภาษี', 'page=all', ...['one', 'all'].flatMap((p) => ['loading', 'empty', 'error', 'stale'].map((s) => `page=${p}&state=${s}`))]) {
      await open(page, query, width);
      expect(await page.evaluate(misfits), query).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}

test('sections controls take a press in at least 48px', async ({ page }) => {
  await open(page, 'page=board', 375);
  // The Small button of the registry is outside this: its own target is the registry's to give.
  const short = await page.evaluate(() => [...document.querySelectorAll('main button, main [role=slider]')].filter((el) => {
    const r = el.getBoundingClientRect(), after = getComputedStyle(el, '::after');
    const height = after.content !== 'none' && after.position === 'absolute' ? parseFloat(after.height) : r.height;
    return Math.max(height, r.height) < 47.5;
  }).map((el) => `${el.textContent} ${el.className}`));
  expect(short).toEqual([]);
});

test('sections value header puts its buttons in rows by its own width', async ({ page }) => {
  const rows = async () => page.evaluate(() => {
    const tops = [...document.querySelectorAll('section[aria-label="มูลค่าพอร์ต"] button')].map((b) => Math.round(b.getBoundingClientRect().top));
    return [new Set(tops).size, tops.length];
  });
  await open(page, 'page=one', 375);
  expect(await rows()).toEqual([2, 3]);
  await open(page, 'page=one', 988);
  expect(await rows()).toEqual([1, 3]);
});

test('sections chart reads by keyboard and keeps the period control focused', async ({ page }) => {
  await open(page, 'page=one', 375);
  const chart = page.getByRole('slider');
  await chart.focus();
  await page.keyboard.press('Home');
  await expect(chart).toHaveAttribute('aria-valuenow', '0');
  await page.keyboard.press('ArrowRight');
  await expect(chart).toHaveAttribute('aria-valuenow', '1');
  await page.keyboard.press('End');
  await expect(chart).toHaveAttribute('aria-valuetext', /412,380\.50 ฿/);
  const year = page.getByRole('radio', { name: '1Y' });
  await year.focus();
  // Radix picks on the focus an arrow moves while the key is still down.
  await page.keyboard.press('ArrowRight', { delay: 50 });
  await expect(page.getByRole('radio', { name: '3Y' })).toBeFocused();
  await expect(page.getByText('3 ปีล่าสุด')).toBeVisible();
});

test('sections filter keeps its row when nothing matches, and the way back takes focus', async ({ page }) => {
  await open(page, 'page=one&set=หน้าพอร์ตลดหย่อนภาษี', 375);
  await page.getByRole('radio', { name: 'ThaiESG', exact: true }).click();
  await expect(page.getByText('ไม่มีกองทุนในกลุ่มนี้')).toBeVisible();
  await page.getByRole('button', { name: 'ดูทั้งหมด' }).click();
  await expect(page.getByRole('radio', { name: 'ทั้งหมด' })).toBeFocused();
  await expect(page.getByText('SAMPLE-ASIA-X')).toBeVisible();
});

test('sections banner opens its list in place, most urgent first', async ({ page }) => {
  await open(page, 'page=one&several', 375);
  const trigger = page.getByRole('button', { name: 'รายการที่ควรทราบ' });
  await expect(page.getByText('มี 3 เรื่องที่คุณควรทราบ')).toBeVisible();
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const list = page.locator(`[id="${await trigger.getAttribute('aria-controls')}"]`);
  await expect(list.locator('li').first()).toContainText('ตัดเงินลงทุนรายเดือนไม่สำเร็จ');
  expect(await list.evaluate((el) => !!el.closest('[role=status]'))).toBe(false);
});

test('sections grouped list picks for the Inspector on wide and opens the detail on narrow', async ({ page }) => {
  await open(page, 'page=all', 1440);
  await page.getByRole('button', { name: 'เงินสด' }).click();
  await expect(page.getByRole('button', { name: 'การลงทุน' })).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('button', { name: /บัญชีเงินสด/ }).click();
  await expect(page.getByRole('button', { name: /บัญชีเงินสด/ })).toHaveAttribute('aria-current', 'true');
  await expect(page.getByRole('heading', { name: 'บัญชีเงินสด' })).toBeVisible();
  await open(page, 'page=all', 375);
  const row = page.getByRole('button', { name: /พอร์ตหุ้นโลก/ });
  await expect(page.locator('[aria-current=true]:not(a)')).toHaveCount(0);
  await row.click();
  await expect(page.getByRole('heading', { name: 'พอร์ตหุ้นโลก' })).toBeVisible();
});
