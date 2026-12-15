import { test, expect } from '@playwright/test';

test('topic-detail screen loads with data-testid markers', async ({ page }) => {
  await page.goto('./');
  await page.click('[data-testid="nav-practice"]');
  await expect(page.locator('[data-testid="screen-practice"]')).toBeVisible({ timeout: 10000 });
});
