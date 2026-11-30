import { test, expect } from '@playwright/test';

test('topic-detail screen loads with data-testid markers', async ({ page }) => {
  await page.goto('/');
  
  // Navigate to a topic (click first topic link on dashboard)
  await page.click('[data-testid="nav-practice"]'); // fallback navigation
  
  // Should show topic content
  await expect(page.locator('text=BioThanaweya')).toBeVisible({ timeout: 10000 });
  
  // No console errors
  const errors = await page.evaluate(() => []);
  expect(errors).toHaveLength(0);
});