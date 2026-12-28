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
  await expect(mission).toContainText('Support our mission and work');
  await expect(mission).toContainText('syntropic agroforestry');
  await expect(mission).toContainText('interbeing');
  await expect(mission).toContainText('New Earth village');
  await expect(mission).toContainText('This guide is always free');
});

test('the introduction opens the film and both gift choices stay separate from the free PDF', async ({ page }) => {
  await page.goto('/start-here');
  await page.setViewportSize({ width: 320, height: 800 });
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const film = page.locator('#contents a[href="#intro-video"]');
  await film.click();
  await expect(page.locator('#intro-video video')).toBeInViewport();
  await expect(page.locator('.guide-masthead a[download]')).toBeVisible();
  for (const section of ['.guide-masthead', '#gift-back']) {
    await expect(page.locator(section).getByRole('link', {name: /Give via PayPal/})).toHaveCount(1);
    await expect(page.locator(section).getByRole('link', {name: /Give via Revolut/})).toHaveCount(1);
  }
});

test('homepage explains optional gifts and specifies euros for every preset', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('body')).not.toContainText('Video introduction coming soon');
  await expect(page.locator('a[href="/start-here#intro-video"]')).toBeVisible();
  const gifts = page.locator('#gift-back');
  await expect(gifts).toContainText('Giving is optional');
  for (const amount of [3, 6, 11, 33]) {
    const link = gifts.getByRole('link', {name: new RegExp('^€' + amount + ' via PayPal')});
    await expect(link).toHaveAttribute('href', 'https://www.paypal.me/BSauber/' + amount + 'EUR');
  }
  await expect(gifts.locator('a[href="https://www.paypal.me/BSauber"]')).toBeVisible();
  await expect(gifts.locator('a[href="https://revolut.me/benjy_inspirit"]')).toBeVisible();
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({width, height: 800});
    await page.evaluate(() => document.fonts.ready);
    const button = page.locator('header [data-harmonics-toggle]');
    await expect(button).toHaveAccessibleName(/Play Lemuria/);
    const edge = await page.locator('header .brand-words').evaluate(el => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return Math.max(...Array.from(range.getClientRects(), rect => rect.right));
    });
    const box = await button.boundingBox();
    expect(box.x).toBeGreaterThan(edge);
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});
