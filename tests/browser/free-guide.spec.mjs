import { expect, test } from '@playwright/test';

const titles = [
  'Observe, Connect & Understand Context',
  'Protect the Foundations of Life',
  'Disturb Less, Regenerate More',
  'Capture Sunlight & Nourish Living Roots',
  'Cultivate Diversity, Symbiosis & Cooperation',
  'Honour, Protect & Integrate the Animal Kingdom',
  'Regenerative Interbeing & Heartful Action'
];

test('Free guide shows the seven approved principles, their paintings and the matching PDF', async ({ page, request }) => {
  await page.goto('/start-here', { waitUntil: 'domcontentloaded' });
  const items = page.locator('.seven-principle');
  await expect(items).toHaveCount(7);
  for (const [i, title] of titles.entries()) {
    await expect(items.nth(i).getByRole('heading', { level: 3 })).toContainText(title);
    await expect(items.nth(i).locator('img')).toHaveAttribute('src', new RegExp(`guide-one/principle-${i + 1}_`));
    await expect(items.nth(i).locator('.seven-principle__try')).toHaveCount(1);
  }
  // The older six-pattern engine stays available, as supplementary technical teaching only.
  const six = page.locator('#six-patterns');
  await expect(six).not.toHaveAttribute('open', /.*/);
  await six.locator('summary').click();
  await expect(six.locator('img[src*="09-regenerative-engine"]')).toBeVisible();
  // Every numbered reference has a source.
  const missing = await page.locator('.guide-ref a').evaluateAll((links) => links.map((a) => a.hash.slice(1)).filter((id) => !document.getElementById(id)));
  expect(missing).toEqual([]);
  for (const file of ['/Awakening-Regeneration-Guide.pdf', '/Awakening-Regeneration-Guide-Edition-1-July-2026.pdf']) {
    const pdf = await request.get(file);
    expect(pdf.status()).toBe(200);
    expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');
  }
});

test('Paid guides appear as a first look only, with no price or checkout', async ({ page }) => {
  await page.goto('/start-here', { waitUntil: 'domcontentloaded' });
  const section = page.locator('#coming-soon');
  await expect(section.getByRole('heading', { level: 3 })).toHaveText(['Life Creating Life', 'Water First', 'Grow Back Abundance']);
  await expect(section.locator('a[href^="https://wa.me/351920067347"]')).toHaveCount(3);
  await expect(section.locator('a[href*="payhip"]')).toHaveCount(0);
  await expect(section).not.toContainText('€');
  for (const route of ['/', '/living-library']) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('a[href="/start-here#coming-soon"]')).toHaveCount(1);
  }
});


test('gift-back actions link directly to the existing PayPal recipient and explain optional mission support', async ({ page }) => {
  await page.goto('/start-here', { waitUntil: 'domcontentloaded' });

  const giftButtons = page.locator('a.button--gift');
  await expect(giftButtons).toHaveCount(2);
  for (const gift of await giftButtons.all()) {
    await expect(gift).toHaveAttribute('href', 'https://www.paypal.me/BSauber');
    await expect(gift).toHaveAttribute('target', '_blank');
    await expect(gift).toHaveAttribute('rel', /noopener/);
  }

  // Owner-supplied second way to gift, alongside the existing PayPal link.
  const revolutButtons = page.locator('a[href="https://revolut.me/benjy_inspirit"]');
  await expect(revolutButtons).toHaveCount(2);
  for (const gift of await revolutButtons.all()) {
    await expect(gift).toHaveAttribute('target', '_blank');
    await expect(gift).toHaveAttribute('rel', /noopener/);
  }

  const mission = page.locator('#gift-back .gift-back-message');
  await expect(mission).toContainText('regenerative empowerment');
  await expect(mission).toContainText('syntropic agroforestry');
  await expect(mission).toContainText('interbeing');
  await expect(mission).toContainText('New Earth village');
  await expect(mission).toContainText('This guide is always free');
});
