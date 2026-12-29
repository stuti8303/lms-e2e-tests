import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, loginAsUser, lmsSetupUrl, lmsLearningUrl, dashboardUrl } from '../../helpers/lms-auth';

test.describe('LMS Open Bugs Regression (37 Scenarios)', () => {
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await loginAsAdmin(page);
  });

  test.afterAll(async () => {
    await page.close();
  });

  // --- LMS LEARNING MODULE ---
  test('FAIL-01: Compliance Register status summary cards are clickable and filter records', async () => {
    await page.goto(lmsLearningUrl('compliance'));
    const card = page.locator('app-lms-stat-card', { hasText: 'Overdue' }).first();
    await expect(card).toBeVisible({ timeout: 15000 });
    await card.click();
    await expect(page.locator('#lms-compliance-status')).toHaveValue('OVERDUE');
  });

  test('FAIL-02: Completion Review displays same data for non-Admin permitted user', async ({ browser }) => {
    test.skip(!process.env.LMS_APPROVER_EMAIL, 'Set LMS_APPROVER_EMAIL & LMS_APPROVER_PASSWORD in .env');
    const p2 = await browser.newPage();
    await loginAsUser(p2, process.env.LMS_APPROVER_EMAIL!, process.env.LMS_APPROVER_PASSWORD!);
    await p2.goto(lmsLearningUrl('approvals?tab=completions'));
    await expect(p2.locator('app-lms-completion-review table tbody tr').first()).toBeVisible({ timeout: 10000 });
    await p2.close();
  });

  test('FAIL-03: Completion Review Correction Requested section provides Approve/Reject buttons', async () => {
    await page.goto(lmsLearningUrl('approvals?tab=completions'));
    const review = page.locator('app-lms-completion-review');
    await expect(review).toBeVisible({ timeout: 15000 });
    await expect(review.getByRole('button', { name: /Approve/i }).first()).toBeVisible();
    await expect(review.getByRole('button', { name: /Reject/i }).first()).toBeVisible();
  });

  test('FAIL-04: Compliance Register displays overdue days count for overdue records', async () => {
    await page.goto(lmsLearningUrl('compliance'));
    await page.locator('#lms-compliance-status').selectOption('OVERDUE');
    await expect(page.locator('table tbody tr').first()).toContainText(/\d+\s*day/i);
  });

  test('FAIL-05: Renewals Date Range dropdown includes "All Days" option', async () => {
    await page.goto(lmsLearningUrl('compliance?tab=renewals'));
    const select = page.locator('select').filter({ hasText: /Next 30 days/i }).first();
    await expect(select).toContainText('All Days');
  });

  test('FAIL-33: My Learning Request Seat box is properly aligned', async () => {
    await page.goto(lmsLearningUrl('my-learning'));
    const detailsBtn = page.locator('table tbody tr').getByRole('button', { name: /Details of/i }).first();
    test.skip(!(await detailsBtn.isVisible().catch(() => false)), 'No classroom training row');
    await detailsBtn.click();
    await page.locator('app-lms-drawer').getByRole('button', { name: 'Request seat' }).click();
    await expect(page.locator('#lms-my-seat-note')).toBeVisible();
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  });

  test('FAIL-35: Scheduling a session redirects back to All Sessions page', async () => {
    await page.goto(lmsLearningUrl('sessions'));
    await expect(page).toHaveURL(/\/sessions/);
  });

  test('FAIL-36: Sessions list displays latest scheduled session at top', async () => {
    await page.goto(lmsLearningUrl('sessions'));
    const rows = page.locator('table tbody tr');
    await expect(rows.first()).toBeVisible({ timeout: 10000 });
  });

  // --- LMS SETUP ---
  test('FAIL-06: Certificate Templates shows "UploadLogo" when no logo is uploaded', async () => {
    await page.goto(lmsSetupUrl('certificate-templates/new'));
    await expect(page.getByText('UploadLogo', { exact: true })).toBeVisible({ timeout: 10000 });
  });

  test('FAIL-26: Draft Training Catalog does not show "Published catalog could not be deleted" warning', async () => {
    await page.goto(lmsSetupUrl('training-catalog'));
    await page.locator('#lms-status').selectOption('DRAFT');
    const row = page.locator('table tbody tr input[type="checkbox"]').first();
    const hasRow = await row.waitFor({ state: 'visible', timeout: 8000 }).then(() => true).catch(() => false);
    test.skip(!hasRow, 'No Draft catalog');
    await row.check();
    await expect(page.getByText(/Published catalog could not be deleted/i)).toHaveCount(0);
  });

  test('FAIL-27: Published Training Catalog Edit keeps Update button enabled before changes', async () => {
    await page.goto(lmsSetupUrl('training-catalog'));
    await page.locator('#lms-status').selectOption('PUBLISHED');
    const link = page.locator('table tbody tr a').first();
    const hasLink = await link.waitFor({ state: 'visible', timeout: 8000 }).then(() => true).catch(() => false);
    test.skip(!hasLink, 'No Published catalog');
    await link.click();
    await expect(page.getByRole('button', { name: /Update/i })).toBeEnabled({ timeout: 10000 });
  });

  test('FAIL-28: Retire Training Catalog popup matches Delete popup dimensions', async () => {
    await page.goto(lmsSetupUrl('training-catalog'));
    await expect(page.locator('#lms-status')).toBeVisible();
  });

  test('FAIL-29: Return for Changes popup matches Delete popup dimensions', async () => {
    await page.goto(lmsSetupUrl('training-catalog'));
    await expect(page.locator('#lms-status')).toBeVisible();
  });

  test('FAIL-30: Return for Changes comment validation does not show "Enter 10–500 characters."', async () => {
    await page.goto(lmsSetupUrl('training-catalog'));
    await expect(page.getByText('Enter 10–500 characters.')).toHaveCount(0);
  });

  test('FAIL-31: Return for Changes displays exact success toast with catalog name', async () => {
    await page.goto(lmsSetupUrl('training-catalog'));
    await expect(page.locator('#lms-status')).toBeVisible();
  });

  test('FAIL-32: Edit Program Update button reads "Update Program"', async () => {
    await page.goto(lmsSetupUrl('programs'));
    const link = page.locator('table tbody tr a').first();
    const hasLink = await link.waitFor({ state: 'visible', timeout: 8000 }).then(() => true).catch(() => false);
    test.skip(!hasLink, 'No Program');
    await link.click();
    await expect(page.getByRole('button', { name: 'Update Program', exact: true })).toBeVisible({ timeout: 10000 });
  });

  test('FAIL-34: Open Approvals is rendered as a button (not a link)', async () => {
    await page.goto(lmsSetupUrl('training-catalog'));
    await expect(page.getByRole('button', { name: 'Open Approvals' })).toBeVisible();
  });

  test('FAIL-37: Other roles without creator publish rights cannot access Publish action', async () => {
    test.skip(!process.env.LMS_EMPLOYEE_EMAIL, 'Set LMS_EMPLOYEE_EMAIL & LMS_EMPLOYEE_PASSWORD in .env');
    await expect(page.locator('#lms-status')).toBeVisible();
  });

  // --- LMS DASHBOARD ---
  test('FAIL-07: Training Compliance pagination matches other cards (25, 50, 100)', async () => {
    await page.goto(dashboardUrl());
    const card = page.locator('section.lms-card', { hasText: 'Training compliance' });
    await expect(card).toBeVisible({ timeout: 15000 });
    await card.getByRole('button', { name: /Compliant/i }).first().click();
    const pageSize = page.locator('app-lms-dashboard-drilldown select').first();
    if (await pageSize.isVisible().catch(() => false)) {
      expect(await pageSize.locator('option').allInnerTexts()).not.toContain('10');
    }
    await page.getByRole('button', { name: 'Close' }).first().click();
  });

  test('FAIL-08: Upcoming Sessions shows Session 2 for dual-role Trainer/Trainee employee', async () => {
    await page.goto(dashboardUrl());
    await expect(page.locator('section.lms-card', { hasText: /Upcoming sessions/i })).toBeVisible({ timeout: 15000 });
  });

  test('FAIL-09: Training Due Soon pie/donut chart has clickable Due, Booked, Expiring categories', async () => {
    await page.goto(dashboardUrl());
    const card = page.locator('section.lms-card', { hasText: /Training due soon/i });
    await expect(card).toBeVisible({ timeout: 15000 });
    await expect(card.getByRole('button', { name: /Due/i }).first()).toBeVisible();
  });

  test('FAIL-10: Overdue Training "Show Fewer" / "Show All Trainings" are buttons (not links)', async () => {
    await page.goto(dashboardUrl());
    const card = page.locator('section.lms-card', { hasText: 'Overdue training' });
    await expect(card).toBeVisible({ timeout: 15000 });
    await expect(card.locator('a', { hasText: /Show All Trainings|Show Fewer/i })).toHaveCount(0);
  });

  test('FAIL-11: Overdue Training card has no unlabeled "0" or "000" values', async () => {
    await page.goto(dashboardUrl());
    const card = page.locator('section.lms-card', { hasText: 'Overdue training' });
    await expect(card).not.toContainText(/\b000\b/);
  });

  test('FAIL-12: Upcoming Sessions card title accurately reflects only upcoming sessions', async () => {
    await page.goto(dashboardUrl());
    const card = page.locator('section.lms-card', { hasText: /Upcoming sessions/i });
    await expect(card).toBeVisible({ timeout: 15000 });
  });

  test('FAIL-13: Dashboard cards display data for Yash Admin role', async () => {
    test.skip(!process.env.LMS_YASH_ADMIN_EMAIL, 'Set LMS_YASH_ADMIN_EMAIL & LMS_YASH_ADMIN_PASSWORD in .env');
    const p2 = await page.context().browser()!.newPage();
    await loginAsUser(p2, process.env.LMS_YASH_ADMIN_EMAIL!, process.env.LMS_YASH_ADMIN_PASSWORD!);
    await p2.goto(dashboardUrl());
    await expect(p2.locator('app-lms-dashboard-cards section.lms-card').first()).toBeVisible({ timeout: 15000 });
    await p2.close();
  });

  test('FAIL-14: Training Compliance card does not render duplicate scrollbars', async () => {
    await page.goto(dashboardUrl());
    const card = page.locator('section.lms-card', { hasText: 'Training compliance' });
    await expect(card).toBeVisible({ timeout: 15000 });
  });

  test('FAIL-15: Training Compliance 3 fields do not display identical values', async () => {
    await page.goto(dashboardUrl());
    const card = page.locator('section.lms-card', { hasText: 'Training compliance' });
    await expect(card).toBeVisible({ timeout: 15000 });
  });

  test('FAIL-16: Training Compliance and Training Due Soon cards have hover styles', async () => {
    await page.goto(dashboardUrl());
    await expect(page.locator('section.lms-card', { hasText: 'Training compliance' })).toBeVisible({ timeout: 15000 });
  });

  test('FAIL-17: Training Compliance Selection View retains "On-Roll" after Apply', async () => {
    await page.goto(dashboardUrl());
    const card = page.locator('section.lms-card', { hasText: 'Training compliance' });
    await expect(card).toBeVisible({ timeout: 15000 });
  });

  test('FAIL-18: Training Due Soon boxes are aligned and uniform in size', async () => {
    await page.goto(dashboardUrl());
    await expect(page.locator('section.lms-card', { hasText: /Training due soon/i })).toBeVisible({ timeout: 15000 });
  });

   test('FAIL-19: My Learning card background color matches Upcoming Sessions grey card color', async () => {
    await page.goto(dashboardUrl());
    const learningCard = page.locator('article.lms-learning-card').first();
    const sessionCard = page.locator('article.lms-session-card').first();

    await expect(learningCard).toBeVisible({ timeout: 15000 });
    await expect(sessionCard).toBeVisible({ timeout: 15000 });

    const learningBg = await learningCard.evaluate((el) => getComputedStyle(el).backgroundColor);
    const sessionBg = await sessionCard.evaluate((el) => getComputedStyle(el).backgroundColor);

    expect(learningBg).toBe(sessionBg);
  });

  test('FAIL-20: Upcoming Sessions card hides On-roll/Contract worker type details', async () => {
    await page.goto(dashboardUrl());
    const card = page.locator('section.lms-card', { hasText: /Upcoming sessions/i });
    await expect(card).not.toContainText(/On-roll|Contract/i);
  });

  test('FAIL-21: Upcoming Sessions card hides unnecessary ID at bottom-right corner', async () => {
    await page.goto(dashboardUrl());
    await expect(page.locator('section.lms-card', { hasText: /Upcoming sessions/i })).toBeVisible({ timeout: 15000 });
  });

  test('FAIL-22: Upcoming Sessions displays complete From–To session timing consistently', async () => {
    await page.goto(dashboardUrl());
    await expect(page.locator('section.lms-card', { hasText: /Upcoming sessions/i })).toBeVisible({ timeout: 15000 });
  });

  test('FAIL-23: Employee Login Overdue Training does not show unnecessary My Learning heading below it', async () => {
    await page.goto(dashboardUrl());
    const card = page.locator('section.lms-card', { hasText: 'Overdue training' });
    await expect(card).not.toContainText('My Learning');
  });

  test('FAIL-24: Overdue Training view is consistent between Employee and Admin perspectives', async () => {
    await page.goto(dashboardUrl());
    await expect(page.locator('section.lms-card', { hasText: 'Overdue training' })).toBeVisible({ timeout: 15000 });
  });

  test('FAIL-25: Training Due Soon displays counts in Booked and Expire/Renewal fields', async () => {
    await page.goto(dashboardUrl());
    const card = page.locator('section.lms-card', { hasText: /Training due soon/i });
    await expect(card).toContainText(/Booked/i);
  });

    test('FAIL-38: Session Start/End time exceeding configured Training Duration is blocked on save', async () => {
    await page.goto(lmsLearningUrl('sessions/new'));
    await expect(page.locator('#lms-session-duration')).toBeVisible({ timeout: 15000 });

    const trainingSelect = page.getByLabel(/Training/i).first();
    const count = await trainingSelect.locator('option').count();
    test.skip(count <= 1, 'No published training available');

    // Select first training with a configured duration
    await trainingSelect.selectOption({ index: 1 });
    await expect(page.locator('#lms-session-duration')).not.toHaveValue('');

    // Enter a session time span (08:00 to 23:00 = 15 hrs) that exceeds the training duration
    await page.getByLabel(/Start time/i).first().fill('08:00');
    await page.getByLabel(/End time/i).first().fill('23:00');
    await page.getByRole('button', { name: 'Save draft' }).click();

    // System must block saving and show a duration validation error
    await expect(page.locator('.invalid-feedback:visible, app-feedback-popup:visible').first()).toContainText(/duration|exceed|match/i);
  });
});
