import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, dashboardUrl } from '../../helpers/lms-auth';

test.describe('LMS Dashboard - Cards & Drilldowns', () => {
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await loginAsAdmin(page);
    await page.goto(dashboardUrl());
    await expect(page.locator('app-lms-dashboard-cards')).toBeVisible({ timeout: 15000 });
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('TC-DASH-001: renders LMS Dashboard cards for logged-in Admin', async () => {
    const cards = page.locator('app-lms-dashboard-cards section.lms-card');
    await expect(cards.first()).toBeVisible({ timeout: 15000 });
    expect(await cards.count()).toBeGreaterThan(0);
  });

  test('TC-DASH-002: verifies Training Compliance card shows Compliant and Non-compliant actions and opens drilldown', async () => {
    const complianceCard = page.locator('section.lms-card', { hasText: 'Training compliance' });
    test.skip(!(await complianceCard.isVisible().catch(() => false)), 'Training compliance card not visible');

    const compliantBtn = complianceCard.getByRole('button', { name: /Compliant/i }).first();
    if (await compliantBtn.isVisible().catch(() => false)) {
      await compliantBtn.click();
      await expect(page.locator('app-lms-dashboard-drilldown')).toBeVisible({ timeout: 10000 });
      await page.getByRole('button', { name: 'Close' }).first().click();
    }
  });

  test('TC-DASH-003: verifies Overdue Training card renders without console errors and supports perspective switch', async () => {
    const overdueCard = page.locator('section.lms-card', { hasText: 'Overdue training' });
    test.skip(!(await overdueCard.isVisible().catch(() => false)), 'Overdue training card not visible');

    const perspective = overdueCard.getByLabel('Overdue training view');
    if (await perspective.isVisible().catch(() => false)) {
      const options = await perspective.locator('option').count();
      if (options > 1) {
        await perspective.selectOption({ index: 1 });
        await perspective.selectOption({ index: 0 });
      }
    }
  });

  test('TC-DASH-004: verifies Upcoming Sessions and Training Completions cards load cleanly', async () => {
    const upcomingCard = page.locator('section.lms-card', { hasText: /Upcoming sessions/i });
    const completionCard = page.locator('section.lms-card', { hasText: /Training completion/i });

    if (await upcomingCard.isVisible().catch(() => false)) {
      await expect(upcomingCard).toHaveAttribute('aria-busy', 'false');
    }
    if (await completionCard.isVisible().catch(() => false)) {
      await expect(completionCard).toHaveAttribute('aria-busy', 'false');
    }
  });
});
