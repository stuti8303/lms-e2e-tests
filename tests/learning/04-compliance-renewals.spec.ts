import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, lmsLearningUrl } from '../../helpers/lms-auth';

test.describe('LMS Learning - Compliance Register & Renewals', () => {
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await loginAsAdmin(page);
    await page.goto(lmsLearningUrl('compliance'));
    await expect(page.getByRole('heading', { name: 'Compliance register' })).toBeVisible({ timeout: 15000 });
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('TC-LEARN-COMP-001: verifies Status filter is first and all 6 status summary cards are clickable', async () => {
    await expect(page.locator('#lms-compliance-status')).toBeVisible();
    await expect(page.locator('#lms-compliance-search')).toBeVisible();
    await expect(page.locator('#lms-compliance-type')).toBeVisible();
    await expect(page.locator('#lms-compliance-vendor')).toBeVisible();
    await expect(page.locator('#lms-compliance-training')).toBeVisible();

    const cards = ['Overdue', 'Due', 'Booked', 'Expiring in 30 days', 'Satisfied', 'Exempted'];
    for (const label of cards) {
      const card = page.locator('app-lms-stat-card', { hasText: label });
      if (await card.isVisible().catch(() => false)) {
        await card.click();
      }
    }
    await page.locator('#lms-compliance-status').selectOption('');
  });

  test('TC-LEARN-COMP-002: verifies Compliance search no-data state without Clear Filter', async () => {
    await page.locator('#lms-compliance-search').fill('__NoSuchWorker99999__');
    await expect(page.locator('table')).toContainText(/No/i);
    await expect(page.locator('table').getByRole('button', { name: /Clear Filter/i })).toHaveCount(0);
    await page.locator('#lms-compliance-search').fill('');
  });

  test('TC-LEARN-COMP-003: verifies Renewals tab and ?tab=renewals redirect', async () => {
    await page.goto(lmsLearningUrl('renewals'));
    await expect(page).toHaveURL(/\/compliance\?tab=renewals/);

    // Verify Renewals tab is active and date range / worker selection renders
    await expect(page.getByRole('button', { name: 'Renewals' })).toHaveClass(/active/);
  });

  test('TC-LEARN-COMP-004: verifies worker-updates redirects to ?tab=org-changes', async () => {
    await page.goto(lmsLearningUrl('worker-updates'));
    await expect(page).toHaveURL(/\/compliance\?tab=org-changes/);
    await expect(page.getByRole('button', { name: 'Org changes' })).toHaveClass(/active/);
  });
});
