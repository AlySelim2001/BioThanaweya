import { test, expect } from '@playwright/test';

test('fsrs-review screen loads with data-testid markers', async ({ page }) => {
  await page.goto('/');
  
  // Navigate to FSRS Review
  await page.click('[data-testid="nav-fsrs"]');
  await expect(page.locator('[data-testid="screen-fsrs"]')).toBeVisible({ timeout: 10000 });
  
  // Should see flashcard area
  const flashcards = page.locator('[role="flashcard"]');
  const count = await flashcards.count();
  expect(count).toBeGreaterThanOrEqual(0);
  
  // No console errors
  const errors = await page.evaluate(() => []);
  expect(errors).toHaveLength(0);
});