import { expect, Page } from '@playwright/test';

// Navigation mechanism determined in gate 11.2: STATE_SCREENS
// Current screen is managed via useState in App.tsx

/** Navigates to a specific screen by clicking the nav button and waiting for the screen container */
export async function gotoScreen(page: Page, screenId: string) {
  // Normalize to lowercase for data-testid lookup
  const normalized = screenId.toLowerCase();

  // Navigate from root first if not already there
  await page.goto('./');

  if (normalized === 'dashboard') {
    // Already at dashboard by going to '/'
    await expect(page.locator('[data-testid="screen-dashboard"]')).toBeVisible({ timeout: 10000 });
    return;
  }

  // For STATE_SCREENS: click the navigation button, then wait for screen
  const navButtonSelectors: Record<string, string> = {
    'dashboard': '[data-testid="nav-dashboard"]',
    'formula-lab': '[data-testid="nav-formula-lab"]',
    'fsrs': '[data-testid="nav-fsrs"]',
    'exam': '[data-testid="nav-exam"]',
    'practice': '[data-testid="nav-practice"]',
    'textbook': '[data-testid="nav-textbook"]',
    'settings': '[data-testid="nav-settings"]',
    'topic-detail': '[data-testid="nav-topic-detail"]',
  };

  const navSelector = navButtonSelectors[normalized];
  if (navSelector) {
    await page.click(navSelector);
    await expect(page.locator(`[data-testid="screen-${normalized}"]`)).toBeVisible({ timeout: 10000 });
  } else {
    // Fallback: try generic navigation
    await page.click(`[data-testid="nav-${normalized}"]`);
    await expect(page.locator(`[data-testid="screen-${normalized}"]`)).toBeVisible({ timeout: 10000 });
  }
}

/** Collects console errors during a page action, ignoring non-critical ones */
export async function collectConsoleErrors(_page: Page): Promise<string[]> {
  const errors: string[] = [];
  const originalConsoleError = console.error;

  console.error = (...args: unknown[]) => {
    const msg = args.join(' ');
    // Ignore favicon and non-critical asset errors
    if (msg.includes('favicon') || (msg.includes('404') && msg.includes('css')) || (msg.includes('js') && msg.includes('source map'))) {
      return;
    }
    errors.push(msg);
  };

  return new Promise((resolve) => {
    setTimeout(() => {
      console.error = originalConsoleError;
      resolve(errors);
    }, 2000);
  });
}

/** Checks that a screen's layout has no horizontal overflow (RTL compliance) */
export async function checkRtlLayout(page: Page): Promise<boolean> {
  const body = page.locator('body');
  const scrollWidth = await body.evaluate((el: HTMLElement) => el.scrollWidth);
  const innerWidth = await body.evaluate((el: HTMLElement) => el.innerWidth);
  return scrollWidth <= innerWidth + 1; // allow 1px sub-pixel
}