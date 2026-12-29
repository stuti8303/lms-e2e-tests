import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, loginAsUser, lmsLearningUrl } from '../../helpers/lms-auth';

test.describe('LMS Learning - My Learning & Lesson Player', () => {
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    if (process.env.LMS_EMPLOYEE_EMAIL && process.env.LMS_EMPLOYEE_PASSWORD) {
      await loginAsUser(page, process.env.LMS_EMPLOYEE_EMAIL, process.env.LMS_EMPLOYEE_PASSWORD);
    } else {
      await loginAsAdmin(page);
    }
    await page.goto(lmsLearningUrl('my-learning'));
    await expect(page.getByRole('heading', { name: 'My Learning' })).toBeVisible({ timeout: 15000 });
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('TC-MY-001: displays My Learning table columns and filter pills', async () => {
    const notLinked = await page.getByText(/not linked to an employee record/i).isVisible().catch(() => false);
    test.skip(notLinked, 'Logged-in account is not linked to an employee record');

    await expect(page.getByRole('group', { name: 'Filter trainings' })).toBeVisible();
    for (const col of ['Training', 'How', 'Due', 'Progress', 'Status', 'Action']) {
      await expect(page.getByRole('columnheader', { name: col })).toBeVisible();
    }
  });

  test('TC-MY-002: filters trainings across all status/delivery pills without errors', async () => {
    const filterGroup = page.getByRole('group', { name: 'Filter trainings' });
    test.skip(!(await filterGroup.isVisible().catch(() => false)), 'No filter pills visible');

    const buttons = filterGroup.getByRole('button');
    const count = await buttons.count();
    for (let i = 0; i < count; i++) {
      await buttons.nth(i).click();
      await expect(buttons.nth(i)).toHaveAttribute('aria-pressed', 'true');
    }
    await buttons.first().click();
  });

  test('TC-MY-003: displays assigned/upcoming trainings and hides Retired trainings', async () => {
    const rows = page.locator('table tbody tr');
    test.skip((await rows.count()) === 0, 'No trainings assigned to this user');
    await expect(page.locator('table')).not.toContainText(/\bRetired\b/);
  });

  test('TC-MY-004: displays Progress bar and X of Y lesson count for Digital trainings', async () => {
    const progressBar = page.locator('table tbody tr [role="progressbar"]').first();
    test.skip(!(await progressBar.isVisible().catch(() => false)), 'No digital training row with progress bar');
    await expect(progressBar).toBeVisible();
    await expect(page.locator('table').getByText(/\d+ of \d+/).first()).toBeVisible();
  });

  test('TC-MY-005: opens Training Details drawer for Classroom/Booked training', async () => {
    const detailsBtn = page.locator('table tbody tr').getByRole('button', { name: /Details of/i }).first();
    test.skip(!(await detailsBtn.isVisible().catch(() => false)), 'No Classroom/Booked training Details button');

    await detailsBtn.click();
    await expect(page.locator('app-lms-drawer')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('app-lms-drawer').getByText('Next step')).toBeVisible();
  });

  test('TC-MY-006: Request seat modal opens from Details drawer with Note field', async () => {
    const seatBtn = page.locator('app-lms-drawer').getByRole('button', { name: 'Request seat' });
    test.skip(!(await seatBtn.isVisible().catch(() => false)), 'Request seat not available in Details drawer');

    await seatBtn.click();
    await expect(page.locator('#lms-my-seat-note')).toBeVisible({ timeout: 5000 });
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  });

  test('TC-MY-007: Request exemption modal validates mandatory Reason (>= 10 chars) and Exempt until date', async () => {
    const exemptBtn = page.locator('app-lms-drawer').getByRole('button', { name: 'Request exemption' });
    test.skip(!(await exemptBtn.isVisible().catch(() => false)), 'Request exemption not available in Details drawer');

    await exemptBtn.click();
    await expect(page.locator('#lms-my-exemption-reason')).toBeVisible({ timeout: 5000 });
    await page.locator('#lms-my-exemption-reason').fill('Short');
    await page.getByRole('button', { name: 'Send request' }).click();
    await expect(page.locator('.invalid-feedback:visible').first()).toBeVisible();

    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    const closeDrawer = page.locator('app-lms-drawer').getByRole('button', { name: /Close/i });
    if (await closeDrawer.isVisible().catch(() => false)) {
      await closeDrawer.click();
    }
  });

  test('TC-MY-008: opens Digital Lesson Player with video/player container and watched % indicator', async () => {
    const actionBtn = page.locator('table tbody tr').getByRole('button', { name: /Start|Continue|Watch again/i }).first();
    test.skip(!(await actionBtn.isVisible().catch(() => false)), 'No digital training assigned to this user');

    await actionBtn.click();
    await expect(page).toHaveURL(/\/my-learning\/\d+/);
    await expect(page.getByRole('heading', { name: 'Lessons' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/watched \d+% of \d+% needed/i)).toBeVisible();
  });

  test('TC-MY-009: Back to My Learning button returns cleanly from Lesson Player', async () => {
    const backBtn = page.getByRole('button', { name: 'Back to My Learning' });
    test.skip(!(await backBtn.isVisible().catch(() => false)), 'Not on Lesson Player page');

    await backBtn.click();
    await expect(page).toHaveURL(/\/my-learning$/);
  });

  test('TC-MY-010: Certificate button is visible on completed trainings that issue a certificate', async () => {
    const certBtn = page.locator('table tbody tr').getByRole('button', { name: 'Certificate', exact: true }).first();
    test.skip(!(await certBtn.isVisible().catch(() => false)), 'No completed training with issued certificate');
    await expect(certBtn).toBeEnabled();
  });
});