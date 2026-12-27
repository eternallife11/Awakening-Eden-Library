import { test, expect } from '@playwright/test';

test('Awakening Regeneration teaches contextual biomass and soil fertility', async ({page}) => {
  await page.goto('/start-here', {waitUntil:'domcontentloaded'});
  const note = page.locator('#grow-your-own-fertility');
  await expect(note.getByRole('heading', {name:'Grow your own fertility · from sand to clay'})).toBeVisible();
  await expect(note).toContainText('Never rip by default');
  await expect(note).toContainText('ground beetles');
  await expect(note).toContainText('slugs');
  await expect(note.locator('a[href="#source-19"]')).toHaveCount(1);
  await expect(page.locator('#source-19')).toContainText('UC Integrated Pest Management');
  await expect(page.locator('#seven-principles .seven-principle')).toHaveCount(7);
});
