import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, lmsSetupUrl } from '../../helpers/lms-auth';

test.describe('LMS Setup - Programs', () => {
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await loginAsAdmin(page);
    await page.goto(lmsSetupUrl('programs'));
    await expect(page.getByRole('button', { name: 'New', exact: true })).toBeVisible({ timeout: 15000 });
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('TC-SETUP-020A: validates mandatory Program Name and Stage on empty save', async () => {
    await page.getByRole('button', { name: 'New', exact: true }).click();
    await expect(page.locator('#lms-program-form')).toBeVisible({ timeout: 10000 });

    await page.getByRole('button', { name: /Save/i }).click();
    await expect(page.locator('#lms-program-form .invalid-feedback').first()).toBeVisible();
  });

  test('TC-SETUP-020B: adds Stages and renders Stage Flow preview', async () => {
    const addStageBtn = page.getByRole('button', { name: '+ Add stage' });
    await addStageBtn.click();
    await expect(page.getByRole('heading', { name: 'Stage flow' })).toBeVisible();

    // Adding a second stage should keep Stage flow visible
    await addStageBtn.click();
    await expect(page.locator('#lms-program-form table tbody tr')).toHaveCount(2);

    await page.getByRole('button', { name: 'Cancel' }).click();
  });

  test('TC-SETUP-021: filters Programs by status and search', async () => {
    await page.locator('#lms-status').selectOption('PUBLISHED');
    await page.locator('#lms-status').selectOption('');
    await page.locator('#lms-search').fill('__NoSuchProgram99999__');
    await expect(page.locator('table')).toContainText(/No programs/i);
    await page.locator('#lms-search').fill('');
  });
});
