import { test, expect } from '@playwright/test';

test('simulated-exam screen loads with data-testid markers', async ({ page }) => {
  await page.goto('./');

  // Navigate to Simulated Exam
  await page.click('[data-testid="nav-exam"]');
  await expect(page.locator('[data-testid="screen-simulated-exam"]')).toBeVisible({ timeout: 10000 });

  // Should see exam content
  await expect(page.locator('text=Exam')).toBeVisible();

  // No console errors
  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  await page.waitForLoadState('networkidle');
  expect(consoleErrors).toHaveLength(0);
});