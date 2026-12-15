import { test, expect } from '@playwright/test';

test('formula-lab screen loads with data-testid markers', async ({ page }) => {
  await page.goto('./');
  await page.click('[data-testid="nav-formula-lab"]');
  await expect(page.locator('[data-testid="screen-formula-lab"]')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('[data-testid="tab-sarcomere"]')).toBeVisible();
  await expect(page.locator('[data-testid="tab-chargaff"]')).toBeVisible();
  await expect(page.locator('[data-testid="tab-codon"]')).toBeVisible();
});

test('formula-lab chargaff tab works', async ({ page }) => {
  await page.goto('./');
  await page.click('[data-testid="nav-formula-lab"]');
  await expect(page.locator('[data-testid="screen-formula-lab"]')).toBeVisible({ timeout: 10000 });
  await page.click('[data-testid="tab-chargaff"]');
  await expect(page.locator('[data-testid="chargaff-input-percent"]')).toBeVisible();
  await page.fill('[data-testid="chargaff-input-percent"]', '30');
  await page.fill('[data-testid="chargaff-input-total"]', '200');
});
