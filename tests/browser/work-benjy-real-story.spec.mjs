import { expect, test } from '@playwright/test';

const orderedSections = [
  '.vnext-hero__photo',
  '#who-we-love',
  '#ae-field-proof',
  '#from-the-land',
  '#watch',
  '.ae-vision-sequence',
  '#design-inspiration',
  '#process-at-a-glance',
  '#eden-price-overview-title'
];

for (const viewport of [{ width: 360, height: 780 }, { width: 1440, height: 900 }]) {
  test(`Work with Benjy presents human trust and real projects first (${viewport.width}px)`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const response = await page.goto('/work-with-benjy', { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);

    for (const selector of orderedSections) {
      await expect(page.locator(selector), `Missing ${selector}`).toHaveCount(1);
    }
    const positions = await page.locator(orderedSections.join(', ')).evaluateAll((els) =>
      els.map(el => ({
        marker: el.id || el.className,
        top: el.getBoundingClientRect().top + window.scrollY
      })).sort((a,b) => a.top - b.top)
    );
    // The page should show the sections in the owner's intended *visual* sequence.
    const expected = orderedSections.map(s => s.replace(/[.#]/g, ''));
    const actual = positions.map(p => String(p.marker).split(' ')[0]);
    expect(actual).toEqual(expected);

    const photoGallery = page.locator('#ae-field-proof .ae-field-proof__card');
    await expect(photoGallery).toHaveCount(4);
    await expect(page.locator('#ae-field-proof img[src*="regen-waves_sofia-mulched-swale-row"]')).toHaveCount(1);
    await expect(page.locator('#ae-field-proof img[src*="young-orchard-planting"]')).toHaveCount(1);
    await expect(page.locator('#ae-field-proof img[src*="06-moinhos-orchard-regeneration"]')).toHaveCount(1);
    await expect(page.locator('#ae-field-proof img[src*="benjy-pumpkin-tomato-flower-polyculture"]')).toHaveCount(1);

    // Every photograph must be the user's actual stored asset, never a stand-in vision.
    for (const image of await photoGallery.locator('img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true);
    }

    await expect(page.locator('#who-we-love img[src*="benjy-sofia-tree-planting"]')).toHaveCount(1);
    await expect(page.locator('#melides video')).toHaveCount(1);
    await expect(page.locator('#watch a[href*="youtube.com/shorts/"]')).toHaveCount(1);
    await expect(page.locator('.ae-vision-sequence figcaption')).toContainText('concept vision, not yet built');
    await expect(page.locator('#living-principles-at-work .ae-interbeing-principles li')).toHaveCount(7);
    await expect(page.locator('#get-clarity')).toContainText('€150');
    await expect(page.locator('#get-clarity')).toContainText('€111');

    const width = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
    expect(width[0]).toBeLessThanOrEqual(width[1] + 1);
  });
}
