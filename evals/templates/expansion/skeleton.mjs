// skeleton: Neon only. Core has no Skeleton doc yet, so the item has no Counterpart and no
// target here names a Core cell; the checks below hold what Core does say about a Skeleton
// (the Skeleton line, 80 × 8 with radius 0, in Skeleton/skeleton-background; shimmer stops
// under Reduce Motion and the static shape stays). Replace with Core's when Core adds one.
export const screens = [
  {
    targets: {
      skeletonDefault: { neon: '[data-measure=skeleton-default] [data-slot=skeleton]', check: ['w', 'h', 'radius', 'bg'] },
    },
    gaps: [],
  },
];

const line = '[data-measure=skeleton-default] [data-slot=skeleton]';
const shaped = '[data-measure=skeleton-shaped] [data-slot=skeleton]';

export function a11y({ test, expect, gotoExpansion, computedColor }) {
  test('a skeleton is the Skeleton line: 80 × 8, square, in Skeleton/skeleton-background, light and dark', async ({ page }) => {
    for (const mode of ['light', 'dark']) {
      await gotoExpansion(page, mode);
      const box = page.locator(line);
      const { width, height } = await box.boundingBox();
      expect([width, height]).toEqual([80, 8]);
      await expect(box).toHaveCSS('border-radius', '0px');
      await expect(box).toHaveCSS('background-color', await computedColor(page, 'var(--color-bgSkeleton)'));
    }
    await gotoExpansion(page, 'dark');
    await expect(page.locator(line)).toHaveCSS('background-color', 'rgb(38, 38, 38)');
  });

  test('a skeleton pulses, and holds its static shape under reduced motion', async ({ page }) => {
    await gotoExpansion(page);
    await expect(page.locator(line)).toHaveCSS('animation-name', 'pulse');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const box = page.locator(line);
    await expect(box).toHaveCSS('animation-name', 'none');
    await expect(box).toHaveCSS('background-color', 'rgb(230, 232, 234)');
    expect((await box.boundingBox()).width).toBe(80);
  });

  test('a skeleton is skipped by screen readers and a class reshapes it', async ({ page }) => {
    await gotoExpansion(page);
    for (const skeleton of await page.locator('[data-measure^=skeleton] [data-slot=skeleton]').all()) await expect(skeleton).toHaveAttribute('aria-hidden', 'true');
    const [circle] = await page.locator(shaped).all();
    const { width, height } = await circle.boundingBox();
    expect([width, height]).toEqual([48, 48]);
    await expect(circle).toHaveCSS('border-radius', '24px');
    await expect(page.locator(shaped).nth(1)).toHaveCSS('height', '12px');
  });
}
