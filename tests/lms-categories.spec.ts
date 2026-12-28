import { test, expect, Page } from '@playwright/test';

test.describe('LMS Setup - Categories', () => {
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();

    // Automatically dismiss "You have X training to complete" popup whenever it appears
    await page.addLocatorHandler(
      page.locator('app-lms-due-popup dialog[open]'),
      async () => {
        await page.locator('app-lms-due-popup').getByRole('button', { name: 'Later' }).click();
      }
    );

    // 1. Log in once for this suite
    await page.goto('/wfm-experts/login');
    await page.getByPlaceholder('Email').fill('utkarsh.shukla@wfmexperts.com');
    await page.locator('#password').fill('123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).not.toHaveURL(/\/wfm-experts\/login/, { timeout: 15000 });

    // 2. Open LMS Setup -> Categories
    await page.goto('/wfm-experts/dashboard/setup/lms-setup/categories');
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('TC-SETUP-004A: shows inline validation error below Category name when empty', async () => {
    await page.getByRole('button', { name: 'New', exact: true }).click();
    await page.getByRole('button', { name: /Save/i }).click();

    await expect(page.locator('#lms-category-form').getByText(/Enter category name/i)).toBeVisible();
    await page.getByRole('button', { name: 'Cancel' }).click();
  });

  test('TC-SETUP-004B: shows Bootstrap popup when Category name is empty', async () => {
   // test.fail(true, 'Known open bug: Bootstrap popup not shown when Category name is empty');

    await page.getByRole('button', { name: 'New', exact: true }).click();
    await page.getByRole('button', { name: /Save/i }).click();

    try {
      await expect(page.locator('app-feedback-popup').getByText(/Enter category name/i)).toBeVisible({ timeout: 3000 });
    } finally {
      await page.getByRole('button', { name: 'Cancel' }).click();
    }
  });

  test('TC-SETUP-003: creates a new Category, verifies it, and cleans up', async () => {
    const uniqueName = `AutoCat-${Date.now()}`;
    const uniqueOrder = String((Date.now() % 800) + 100); // 100–899

    await page.getByRole('button', { name: 'New', exact: true }).click();
    await page.getByRole('textbox', { name: /Category name/i }).fill(uniqueName);
    await page.getByLabel(/Display order/i).fill(uniqueOrder);
    await page.getByRole('button', { name: /Save/i }).click();

    // Search and verify it appears in the table
    await page.locator('#lms-search').fill(uniqueName);
       // Search and verify it appears in the table
    await page.locator('#lms-search').fill(uniqueName);
    await expect(page.locator('table').getByText(uniqueName)).toBeVisible();

    // Clean up: delete the test category so UAT stays clean
    await page.getByRole('button', { name: `Delete ${uniqueName}` }).click();
    await page.getByRole('dialog').getByRole('button', { name: /Delete/i }).click();
    await expect(page.locator('table').getByText(uniqueName)).not.toBeVisible();
  });
});