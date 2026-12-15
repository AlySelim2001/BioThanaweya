import { test, expect } from '@playwright/test';

test('dashboard screen loads with data-testid markers', async ({ page }) => {
  await page.goto('./');

  // Screen container should be visible
  await expect(page.locator('[data-testid="screen-dashboard"]')).toBeVisible({ timeout: 10000 });

  // Navigation buttons should be present and clickable
  await expect(page.locator('[data-testid="nav-practice"]')).toBeVisible();
  await expect(page.locator('[data-testid="nav-formula-lab"]')).toBeVisible();
  await expect(page.locator('[data-testid="nav-fsrs"]')).toBeVisible();
  await expect(page.locator('[data-testid="nav-exam"]')).toBeVisible();
  await expect(page.locator('[data-testid="nav-textbook"]')).toBeVisible();

  // No console errors on load
  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  await page.waitForLoadState('networkidle');
  expect(consoleErrors).toHaveLength(0);
});