import { test, expect } from '@playwright/test';

test('settings screen loads with data-testid markers', async ({ page }) => {
  await page.goto('./');

  // Navigate to Settings
  await page.click('[data-testid="nav-settings"]');
  await expect(page.locator('[data-testid="screen-settings"]')).toBeVisible({ timeout: 10000 });

  // Should see settings content
  await expect(page.locator('text=Haptics')).toBeVisible({ timeout: 5000 });

  // No console errors
  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  await page.waitForLoadState('networkidle');
  expect(consoleErrors).toHaveLength(0);
});