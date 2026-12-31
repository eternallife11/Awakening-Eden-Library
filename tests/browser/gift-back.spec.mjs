import { test, expect } from '@playwright/test';

test('the first Gift back button opens the gift page instead of jumping down the guide', async ({ page }) => {
  for (const route of ['/start-here', '/Awakening-Regeneration.html', '/Thriving-in-These-Times.html', '/Regeneration-101-Field-Guide.html']) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    const first = page.locator('main a, header a, .hero a').filter({ hasText: /gift back/i }).and(page.locator('.button--gift, .btn.gold')).first();
    await expect(first, route).toHaveAttribute('href', 'https://www.paypal.me/BSauber');
    await expect(first, route).toHaveAttribute('target', '_blank');
  }
});
