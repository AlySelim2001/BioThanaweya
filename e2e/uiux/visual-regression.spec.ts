import { test } from '@playwright/test';

const screens = ['dashboard', 'formula-lab', 'fsrs-review', 'simulated-exam', 'settings'] as const;

/** Visual regression: capture baseline screenshots for all screens */
test('visual regression: all screens', async ({ page }, testInfo) => {
  for (const screen of screens) {
    // Navigate to screen
    await page.goto('./');
    await page.click(`[data-testid="nav-${screen === 'fsrs-review' ? 'fsrs' : screen === 'simulated-exam' ? 'exam' : screen}"]`);
    await page.waitForSelector(`[data-testid="screen-${screen}"]`, { state: 'visible', timeout: 10000 });
    await page.waitForTimeout(500); // انتظار استقرار الأنيميشن

    const screenshot = await page.screenshot({ fullPage: true });
    await testInfo.attach(`screenshot-${screen}`, {
      body: screenshot,
      contentType: 'image/png',
    });
  }
});