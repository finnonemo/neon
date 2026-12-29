import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { cssColor } from '../../scripts/lib/colors.mjs';

// Core's four themes on a real screen (ADR 0022). Each color is the snapshot's, so a resync needs no edit here. Each
// theme is read under both OS preferences: the OS-preference block in theme.css also matches a page on Ash or Onyx.
const theme = JSON.parse(readFileSync(new URL('../../core/theme.json', import.meta.url), 'utf8'));
const ROLES = {
  bg: 'Background/background-primary', bgAlternate: 'Background/background-secondary', bgElevation1: 'Layer/layer-01', bgElevation2: 'Layer/layer-02',
  fg: 'Text/text-primary', fgMuted: 'Text/text-secondary', fgLink: 'Link/link-primary', bgLine: 'Border/border-subtle',
  bgField: 'Field/field', bgButtonSecondary: 'Button/button-secondary', fgWarning: 'Support/support-warning', fgNegative: 'Text/text-negative',
};
// As the browser prints a color, so a translucent one is compared in the browser's own rounding.
const printed = (page, values) => page.evaluate(entries => Object.fromEntries(entries.map(([name, value]) => {
  const probe = document.createElement('i');
  probe.style.color = value;
  document.body.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return [name, color];
})), Object.entries(values));

for (const mode of ['light', 'ash', 'onyx', 'dark']) {
  for (const os of ['light', 'dark']) {
    test(`${mode} under a ${os} OS takes Core's ${mode} colors, and the browser's own parts follow`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: os });
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/?layout=simple&mode=${mode}`);
      const base = mode === 'light' ? 'light' : 'dark';
      const root = page.locator('html');
      await expect(root).toHaveAttribute('data-theme', mode);
      await expect(root).toHaveCSS('color-scheme', base);
      await expect(page.locator('body')).toHaveCSS('background-color', cssColor(theme['Background/background-primary'][mode].hex));
      expect(await printed(page, Object.fromEntries(Object.keys(ROLES).map(role => [role, `var(--color-${role})`]))))
        .toEqual(await printed(page, Object.fromEntries(Object.entries(ROLES).map(([role, token]) => [role, cssColor(theme[token][mode].hex)]))));
      // neon.css's own dark overrides: the ink on a filled button, and the bordered Sheet.
      expect(await printed(page, { ink: 'var(--primary-foreground)' })).toEqual(await printed(page, { ink: cssColor(theme['Text/text-on-color'][mode].hex) }));
      expect(await root.evaluate(node => getComputedStyle(node).getPropertyValue('--sheet-border-width').trim())).toBe(base === 'dark' ? '1px' : '0px');
      await page.screenshot({ path: test.info().outputPath(`theme-${mode}-os-${os}.png`) });
    });
  }
}

test('the logo in Ash and Onyx is the one for a dark surface', async ({ page }) => {
  const logo = async mode => { await page.goto(`/?layout=logo&mode=${mode}`); return page.getByRole('img', { name: 'Finnomena', exact: true }).first().getAttribute('src'); };
  const [light, dark] = [await logo('light'), await logo('dark')];
  expect(light).not.toBe(dark);
  expect([await logo('ash'), await logo('onyx')]).toEqual([dark, dark]);
});
