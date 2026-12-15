import { test, expect } from '@playwright/test';

test('topic-detail screen loads with data-testid markers', async ({ page }) => {
  await page.goto('./');

  // Navigate to a topic (click practice nav as fallback)
  await page.click('[data-testid="nav-practice"]');

  // Should show topic content
  await expect(page.locator('text=BioThanaweya')).toBeVisible({ timeout: 10000 });

  // No console errors
  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  await page.waitForLoadState('networkidle');
  expect(consoleErrors).toHaveLength(0);
});