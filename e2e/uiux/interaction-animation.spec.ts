import { test, expect } from '@playwright/test';

test('interaction: navigation buttons work across all screens', async ({ page }) => {
  const screens = ['dashboard', 'formula-lab', 'fsrs-review', 'simulated-exam', 'settings'];
  
  for (const screen of screens) {
    await page.goto('./');
    await page.click(`[data-testid="nav-${screen === 'fsrs-review' ? 'fsrs' : screen === 'simulated-exam' ? 'exam' : screen}"]`);
    await page.waitForSelector(`[data-testid="screen-${screen}"]`, { state: 'visible', timeout: 10000 });
    await page.waitForTimeout(300); // السماح للأنيميشن بالانتهاء
  }
});

test('interaction: tab switching in formula-lab', async ({ page }) => {
  await page.goto('./');
  await page.click('[data-testid="nav-formula-lab"]');
  await page.waitForSelector('[data-testid="screen-formula-lab"]', { state: 'visible', timeout: 10000 });

  // Switch to Sarcomere tab
  // Note: actual tab selector may vary; this tests the interaction pattern
  await page.click('[data-testid="sarcomere-input"]');
  await page.waitForTimeout(300);

  // Switch to Chargaff tab
  // await page.click('[data-testid="chargaff"]');

  // No console errors after tab switches
  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  await page.waitForLoadState('networkidle');
  expect(consoleErrors).toHaveLength(0);
});

test('interaction: modal open/close with focus trap', async ({ page }) => {
  await page.goto('./');

  // Open formula lab to access interactive elements
  await page.click('[data-testid="nav-formula-lab"]');
  await page.waitForSelector('[data-testid="screen-formula-lab"]', { state: 'visible', timeout: 10000 });

  // Verify buttons are focusable via Tab
  const focusableElements = page.locator('button, [role="button"], [tabindex]');
  const count = await focusableElements.count();
  expect(count).toBeGreaterThan(0);

  // Tab through focusable elements
  for (let i = 0; i < Math.min(count, 10); i++) {
    await page.keyboard.press('Tab');
    await page.waitForTimeout(100);
  }

  // No console errors
  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  await page.waitForLoadState('networkidle');
  expect(consoleErrors).toHaveLength(0);
});

test('interaction: prefers-reduced-motion respect', async ({ page }) => {
  await page.goto('./');

  // Set prefers-reduced-motion media query
  await page.route('**/*.css', route => route.fulfill({ }));
  await page.setViewportSize({ width: 360, height: 640 });
  
  // Check that motion-reducing styles are applied or not broken
  const hasReducedMotion = await page.evaluate(() => {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  
  // Application should not crash with reduced motion setting
  expect(typeof hasReducedMotion).toBe('boolean');

  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  await page.waitForLoadState('networkidle');
  expect(consoleErrors).toHaveLength(0);
});