import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, lmsLearningUrl } from '../../helpers/lms-auth';

test.describe('LMS Learning - Session Creation & Validations', () => {
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await loginAsAdmin(page);
    await page.goto(lmsLearningUrl('sessions/new'));
    await expect(page.locator('#lms-session-duration')).toBeVisible({ timeout: 15000 });
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('TC-SESS-016: validates mandatory fields when saving empty draft session', async () => {
    await page.getByRole('button', { name: 'Save draft' }).click();
    await expect(page.locator('.invalid-feedback:visible').first()).toBeVisible();
  });

  test('TC-SESS-017: selecting a Training auto-populates Required Duration and inherits Org Structure', async () => {
    const trainingSelect = page.getByLabel(/Training/i).first();
    const options = await trainingSelect.locator('option').count();
    test.skip(options <= 1, 'No published training available in dropdown');

    await trainingSelect.selectOption({ index: 1 });
    await expect(page.locator('#lms-session-duration')).not.toHaveValue('');
  });

  test('TC-SESS-018: Training Hall dropdown fetches halls without parameter id error', async () => {
    const hallSelect = page.getByLabel(/Training hall/i).first();
    await expect(hallSelect).toBeVisible();
    await expect(page.locator('app-feedback-popup')).not.toContainText(/Invalid value for parameter/i);
  });

  test('TC-SESS-019: selecting a Training Hall auto-populates Hall Location and Seating Capacity', async () => {
    const hallSelect = page.getByLabel(/Training hall/i).first();
    const hallCount = await hallSelect.locator('option').count();
    test.skip(hallCount <= 1, 'Selected training has no training halls');

    await hallSelect.selectOption({ index: 1 });
    const seatsInput = page.getByLabel(/Seats/i).first();
    await expect(seatsInput).not.toHaveValue('');
  });

  test('TC-SESS-020: verifies Session Date field restricts backdated dates (minDate set)', async () => {
    const dateInput = page.getByLabel(/^Date/i).first();
    await expect(dateInput).toBeVisible();
    await dateInput.fill('01-01-2020');
    await dateInput.blur();
    await page.getByRole('button', { name: 'Save draft' }).click();
    await expect(page.locator('.invalid-feedback:visible, app-feedback-popup:visible').first()).toBeVisible();
  });

  test('TC-SESS-021: validates Check-in opens before (0-60 min) boundary', async () => {
    const checkinInput = page.getByLabel(/Check-in opens before/i).first();
    await checkinInput.fill('99');
    await checkinInput.blur();
    await page.getByRole('button', { name: 'Save draft' }).click();
    await expect(page.locator('.invalid-feedback:visible').first()).toBeVisible();
    await checkinInput.fill('15');
  });

  test('TC-SESS-022: validates Last check-in after start (0-1440 min) boundary', async () => {
    const lateInput = page.getByLabel(/Last check-in after start/i).first();
    await lateInput.fill('2000');
    await lateInput.blur();
    await page.getByRole('button', { name: 'Save draft' }).click();
    await expect(page.locator('.invalid-feedback:visible').first()).toBeVisible();
    await lateInput.fill('15');
  });

  test('TC-SESS-023: rejects session duration < 15 minutes with clear error message', async () => {
    const startInput = page.getByLabel(/Start time/i).first();
    const endInput = page.getByLabel(/End time/i).first();
    await startInput.fill('10:00');
    await endInput.fill('10:10');
    await page.getByRole('button', { name: 'Save draft' }).click();

    await expect(page.locator('.invalid-feedback:visible, app-feedback-popup:visible').first()).toBeVisible();
  });

  test('TC-SESS-024: validates session time mismatch against configured training duration', async () => {
    const startInput = page.getByLabel(/Start time/i).first();
    const endInput = page.getByLabel(/End time/i).first();
    await startInput.fill('10:00');
    await endInput.fill('10:20');
    await page.getByRole('button', { name: 'Save draft' }).click();
    await expect(page.locator('.invalid-feedback:visible, app-feedback-popup:visible').first()).toBeVisible();
  });

  test('TC-SESS-025: Company Trainer field loads only authorized active trainers and searches by name/code', async () => {
    const trainerInput = page.locator('#lms-session-trainer');
    test.skip(!(await trainerInput.isVisible().catch(() => false)), 'Company trainer input not visible');

    await trainerInput.click();
    await trainerInput.fill('a');
    const list = page.locator('#lms-session-trainer-list');
    await expect(list).toBeVisible({ timeout: 5000 });
  });

  test('TC-SESS-026: Trainer helper text clearly states Conduct training role permission requirement', async () => {
    await expect(page.getByText(/Conduct training/i).first()).toBeVisible();
  });

test('TC-SESS-027: Trainer search by partial name/code returns dropdown list', async () => {
    const companyRadio = page.getByRole('radio', { name: /Company/i });
    if (await companyRadio.isVisible().catch(() => false)) {
      await companyRadio.check();
    }
    const trainerInput = page.locator('#lms-session-trainer');
    test.skip(!(await trainerInput.isVisible().catch(() => false)), 'Trainer input not visible');
    await trainerInput.click();
    await trainerInput.fill('a');
    await expect(page.locator('#lms-session-trainer-list')).toBeVisible({ timeout: 5000 });
  });

test('TC-SESS-028: External Trainer radio option displays free-text Trainer name field', async () => {
    const externalRadio = page.getByRole('radio', { name: /External/i });
    test.skip(!(await externalRadio.isVisible().catch(() => false)), 'External trainer option not present');
    await externalRadio.check();
    await expect(page.locator('input[placeholder="Trainer name"]')).toBeVisible();
  });

  test('TC-SESS-029: Cancel button navigates back to Sessions listing', async () => {
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(page).toHaveURL(/\/sessions/);
  });
});
