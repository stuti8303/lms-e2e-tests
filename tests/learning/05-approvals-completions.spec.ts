import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, lmsLearningUrl } from '../../helpers/lms-auth';

test.describe('LMS Learning - Approvals & Completion Review', () => {
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await loginAsAdmin(page);
    await page.goto(lmsLearningUrl('approvals'));
    await expect(page.getByRole('heading', { name: 'Reviews & approvals' })).toBeVisible({ timeout: 15000 });
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('TC-LEARN-APP-001: verifies default Approval status filter is ALL (not PENDING)', async () => {
    const statusSelect = page.locator('#lms-approvals-status');
    await expect(statusSelect).toBeVisible();
    await expect(statusSelect).toHaveValue('ALL');
  });

  test('TC-LEARN-APP-002: filters Requests by type (Exemption, Skill check, Seat request, Certificate renewal)', async () => {
    const typeSelect = page.locator('#lms-approvals-type');
    for (const val of ['EXEMPTION', 'SKILL_CHECK', 'SEAT_REQUEST', 'CERTIFICATE_RENEWAL', '']) {
      await typeSelect.selectOption(val);
      await expect(typeSelect).toHaveValue(val);
    }
  });

  test('TC-LEARN-APP-003: verifies Requests table headers include Requested by and Sent to', async () => {
    await expect(page.getByRole('columnheader', { name: 'Requested by' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Sent to' })).toBeVisible();
  });

  test('TC-LEARN-APP-004: verifies completion-review redirects to ?tab=completions and loads Session completions', async () => {
    await page.goto(lmsLearningUrl('completion-review'));
    await expect(page).toHaveURL(/\/approvals\?tab=completions/);
    await expect(page.locator('app-lms-completion-review')).toBeVisible();
  });
});
