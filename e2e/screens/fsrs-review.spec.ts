import { test, expect } from '@playwright/test';

test('fsrs-review screen loads with data-testid markers', async ({ page }) => {
  await page.goto('./');
  await page.click('[data-testid="nav-fsrs"]');
  await expect(page.locator('[data-testid="screen-fsrs-review"]')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('[data-testid="fsrs-summary"], [role="button"]').first()).toBeVisible({ timeout: 5000 });
});
