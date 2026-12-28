import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, lmsSetupUrl } from '../../helpers/lms-auth';

test.describe('LMS Setup - Training Catalog', () => {
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await loginAsAdmin(page);
    await page.goto(lmsSetupUrl('training-catalog'));
    await expect(page.getByRole('button', { name: 'New', exact: true })).toBeVisible({ timeout: 15000 });
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('TC-SETUP-014A: verifies listing filters and All Delivery Methods label', async () => {
    await expect(page.locator('#lms-delivery')).toContainText('All Delivery Methods');
    await expect(page.locator('#lms-status')).toBeVisible();
    await expect(page.locator('#certificate-filter')).toBeVisible();

    await page.locator('#lms-search').fill('__NoSuchTraining99999__');
    await expect(page.locator('table')).toContainText(/No trainings/i);
    await page.locator('#lms-search').fill('');
  });

  test('TC-SETUP-013: validates mandatory fields when saving empty Training Catalog', async () => {
    await page.getByRole('button', { name: 'New', exact: true }).click();
    await expect(page.locator('#lms-training-form')).toBeVisible({ timeout: 10000 });

    await page.getByRole('button', { name: /Save/i }).click();
    await expect(page.locator('#lms-training-form .invalid-feedback, app-feedback-popup').first()).toBeVisible();
  });

  test('TC-SETUP-014B: checks Digital hides duration and Lessons tab opens', async () => {
    const digitalRadio = page.getByRole('radio', { name: /Digital/i });
    if (await digitalRadio.isVisible().catch(() => false)) {
      await digitalRadio.check();
      await expect(page.locator('app-lms-duration')).toHaveCount(0);
    }

    await page.getByRole('button', { name: /Lessons/i }).click();
    await expect(page.locator('app-lms-training-lessons')).toBeVisible();

    await page.getByRole('button', { name: 'Cancel' }).click();
  });

  test('TC-SETUP-016: consolidated routes (training-halls, requirement-rules) redirect to training-catalog', async () => {
    await page.goto(lmsSetupUrl('training-halls'));
    await expect(page).toHaveURL(/\/training-catalog/);

    await page.goto(lmsSetupUrl('requirement-rules'));
    await expect(page).toHaveURL(/\/training-catalog/);
  });
});
