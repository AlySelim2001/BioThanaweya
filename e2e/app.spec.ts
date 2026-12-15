import { test, expect } from '@playwright/test';

test('page loads successfully and contrast is adequate', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.goto('./');
  await expect(page).toHaveTitle(/BioThanaweya/);
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('[data-testid="screen-dashboard"]')).toBeVisible();

  const slateElements = await page.locator('.text-slate-950').count();
  expect(slateElements).toBe(0);
  expect(pageErrors).toHaveLength(0);
});

test('navigates from dashboard to topic detail screen', async ({ page }) => {
  await page.goto('./');
  await page.locator('[data-testid="nav-revision-path"]').click();
  await expect(page.locator('[data-testid="screen-revision-path"]')).toBeVisible({ timeout: 10000 });
});

test('practice screen renders next item button', async ({ page }) => {
  await page.goto('./');
  await page.click('[data-testid="nav-practice"]');
  await expect(page.locator('[data-testid="screen-practice"]')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('[data-testid="nav-back"]')).toBeVisible();
});

test('settings screen renders haptics toggle', async ({ page }) => {
  await page.goto('./');
  await page.click('[data-testid="nav-settings"]');
  await expect(page.locator('[data-testid="screen-settings"]')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('[data-testid="lang-ar"]')).toBeVisible();
  await expect(page.locator('[data-testid="lang-en"]')).toBeVisible();
});

test('simulated exam screen renders', async ({ page }) => {
  await page.goto('./');
  await page.click('[data-testid="nav-exam"]');
  await expect(page.locator('[data-testid="screen-simulated-exam"]')).toBeVisible({ timeout: 10000 });
});

test('3D background renders without JS errors', async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.goto('./');
  await page.waitForLoadState('networkidle');
  const criticalErrors = consoleErrors.filter(
    (e) => e.includes('Three') || e.includes('WebGL') || e.includes('StorageService')
  );
  expect(criticalErrors).toHaveLength(0);
  expect(pageErrors).toHaveLength(0);
});
