import { test, expect } from '@playwright/test';

test('practice screen loads with data-testid markers', async ({ page }) => {
  await page.goto('./');

  // Navigate to Practice
  await page.click('[data-testid="nav-practice"]');
  await expect(page.locator('[data-testid="screen-practice"]')).toBeVisible({ timeout: 10000 });

  // Should see practice content
  await expect(page.locator('text=Question')).toBeVisible({ timeout: 5000 });

  // No console errors
  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  await page.waitForLoadState('networkidle');
  expect(consoleErrors).toHaveLength(0);
});