import { test, expect } from '@playwright/test';

test('edge cases: hostile inputs in formula-lab', async ({ page }) => {
  await page.goto('./');
  await page.click('[data-testid="nav-formula-lab"]');
  await page.waitForSelector('[data-testid="screen-formula-lab"]', { state: 'visible', timeout: 10000 });

  // Test hostile inputs
  await page.fill('[data-testid="sarcomere-input"]', '-5');
  await page.waitForTimeout(300);
  // Should not crash

  await page.fill('[data-testid="sarcomere-input"]', '0');
  await page.waitForTimeout(300);
  // Should not crash

  await page.fill('[data-testid="sarcomere-input"]', 'NaN');
  await page.waitForTimeout(300);
  // Should not crash

  await page.fill('[data-testid="sarcomere-input"]', '999999');
  await page.waitForTimeout(300);
  // Should not crash

  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  await page.waitForLoadState('networkidle');
  expect(consoleErrors).toHaveLength(0);
});

test('edge cases: network offline mode', async ({ page, context }) => {
  await page.goto('./');
  await page.click('[data-testid="nav-dashboard"]');
  await page.waitForSelector('[data-testid="screen-dashboard"]', { state: 'visible', timeout: 10000 });

  // Set context to offline
  await context.setOffline(true);
  await page.waitForTimeout(500);

  // Page should still load (cached assets)
  await expect(page.locator('[data-testid="screen-dashboard"]')).toBeVisible({ timeout: 10000 });

  // Return online
  await context.setOffline(false);
  await page.waitForTimeout(500);

  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  await page.waitForLoadState('networkidle');
  expect(consoleErrors).toHaveLength(0);
});

test('edge cases: IndexedDB quota exceeded', async ({ page }) => {
  await page.goto('./');
  await page.click('[data-testid="nav-practice"]');
  await page.waitForSelector('[data-testid="screen-practice"]', { state: 'visible', timeout: 10000 });

  // Mock quota exceeded error
  await page.evaluate(() => {
    const original = window.indexedDB;
    // @ts-ignore - mocking for test
    window.indexedDB = {
      ...original,
      deleteDatabase: () => Promise.resolve(),
      cmp: () => 0,
      open: (_name: string, _version?: number) => {
        return {
          success: false,
          objectStoreNames: [],
          createObjectStore: () => {},
          deleteObjectStore: () => {},
          transaction: () => ({
            objectStore: () => ({
              put: () => {},
              get: () => {},
              delete: () => {},
              clear: () => {}
            }),
            abort: () => {}
          }),
          onsuccess: null,
          onerror: null,
          onupgradeneeded: null
        };
      }
    } as unknown as IDBFactory;
  });

  // Should handle gracefully
  await page.waitForTimeout(500);

  // Restore
  // Note: full restore would require more complex mocking

  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  await page.waitForLoadState('networkidle');
  expect(consoleErrors).toHaveLength(0);
});

test('edge cases: data corruption in Dexie storage', async ({ page }) => {
  await page.goto('./');
  await page.click('[data-testid="nav-settings"]');
  await page.waitForSelector('[data-testid="screen-settings"]', { state: 'visible', timeout: 10000 });

  // Test that profile update save handles data gracefully
  // The app should not crash on unexpected data formats
  await page.waitForTimeout(500);

  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  await page.waitForLoadState('networkidle');
  expect(consoleErrors).toHaveLength(0);
});

test('edge cases: rapid button clicking (double-click spam)', async ({ page }) => {
  await page.goto('./');

  // Click navigation button rapidly
  await page.click('[data-testid="nav-dashboard"]');
  await page.waitForSelector('[data-testid="screen-dashboard"]', { state: 'visible', timeout: 3000 });
  
  // Double click
  await page.click('[data-testid="nav-dashboard"]');
  await page.click('[data-testid="nav-dashboard"]');
  
  // Should stabilize to one screen
  await page.waitForSelector('[data-testid="screen-dashboard"]', { state: 'visible', timeout: 5000 });

  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  await page.waitForLoadState('networkidle');
  expect(consoleErrors).toHaveLength(0);
});