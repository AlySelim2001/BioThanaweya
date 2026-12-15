/**
 * @module e2e/a11y/axe.spec.ts
 * @description Playwright + axe-core accessibility smoke checks (MPL-2.0 @axe-core/playwright).
 *
 * Scans key screens for accessibility violations. Only "critical"/"serious"
 * impacts are treated as failures to avoid noisy false positives; full reports
 * are attached for triage.
 */
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SCREENS = [
  { name: 'dashboard', path: '' },
  { name: 'practice', path: 'practice' },
  { name: 'settings', path: 'settings' },
];

for (const screen of SCREENS) {
  test(`axe: ${screen.name} has no critical/serious violations`, async ({ page }) => {
    await page.goto(screen.path);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const blocking = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );

    // Attach full report for triage even on pass
    test.info().attachments.push({
      name: `${screen.name}-axe-report.json`,
      contentType: 'application/json',
      body: Buffer.from(JSON.stringify(results, null, 2)),
    });

    expect(
      blocking,
      blocking.map((v) => `${v.id}: ${v.description} (${v.nodes.length} nodes)`).join('\n'),
    ).toHaveLength(0);
  });
}

test('axe: document is RTL Arabic', async ({ page }) => {
  await page.goto('');
  const dir = await page.locator('html').getAttribute('dir');
  const lang = await page.locator('html').getAttribute('lang');
  expect(dir).toBe('rtl');
  expect(lang).toBe('ar');
});

test('axe: light crystal mode has no critical/serious contrast violations', async ({ page }) => {
  await page.goto('./');
  await page.click('[data-testid="nav-theme-toggle"]');
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();
  const severe = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
  expect(severe).toEqual([]);
});
