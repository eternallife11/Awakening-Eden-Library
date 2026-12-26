import { expect, test } from '@playwright/test';

test('Work with Benjy introduces the original Interbeing Tree and all seven living principles', async ({ page }) => {
  const response = await page.goto('/work-with-benjy', { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(200);

  const gallery = page.locator('.early-design-gallery .garden-real');
  const treeSection = page.locator('#living-principles-at-work');
  const tree = treeSection.locator('img');
  const principles = treeSection.locator('.ae-interbeing-principles li');

  await expect(gallery).toHaveCount(1);
  await expect(treeSection).toHaveCount(1);
  await expect(tree).toHaveAttribute('src', 'assets/guide-one/interbeing-tree-800.webp');
  await expect(tree).toHaveAttribute('srcset', /interbeing-tree-1122\.webp/);
  await expect(principles).toHaveCount(7);
  await expect(principles.first()).toHaveText('Observe, Connect & Understand Context');
  await expect(principles.last()).toHaveText('Regenerative Interbeing & Heartful Action');
  await expect(treeSection.getByRole('link', { name: /Discover our free illustrated guide/ })).toHaveAttribute('href', '/start-here#seven-principles');

  // Public proof first; the original Interbeing Tree communicates values afterward.
  const positions = await page.locator('.early-design-gallery .garden-real, #living-principles-at-work').evaluateAll(elements =>
    elements.map(el => el.getBoundingClientRect().top + window.scrollY)
  );
  expect(positions[0]).toBeLessThan(positions[1]);

  await tree.scrollIntoViewIfNeeded();
  await expect(tree).toBeVisible();
  await expect.poll(() => tree.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true);
});

test('Original Interbeing Tree is readable on a narrow phone without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/work-with-benjy', { waitUntil: 'domcontentloaded' });
  const image = page.locator('#living-principles-at-work img');
  await image.scrollIntoViewIfNeeded();
  await expect(image).toBeVisible();
  await expect(page.locator('#living-principles-at-work .ae-interbeing-principles li')).toHaveCount(7);
  const sizes = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
    image: document.querySelector('#living-principles-at-work img').getBoundingClientRect().width
  }));
  expect(sizes.document).toBeLessThanOrEqual(sizes.viewport + 1);
  expect(sizes.image).toBeLessThanOrEqual(sizes.viewport);
});
