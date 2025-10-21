import { expect, test } from '@playwright/test';

test.describe('Basic Page Load', () => {
  test('should load the homepage and have the correct title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Durak Online/);
  });
});