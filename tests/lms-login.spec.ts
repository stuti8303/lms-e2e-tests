import { test, expect } from '@playwright/test';

const TENANT = 'wfm-experts';      // e.g. 'acme'
const EMAIL = 'utkarsh.shukla@wfmexperts.com ';
const PASSWORD = '123';

test('Admin can log in and open LMS Setup Categories', async ({ page }) => {
  // 1. Open login page
  await page.goto(`/${TENANT}/login`);

  // 2. Enter credentials and click Sign In
  await page.getByPlaceholder('Email').fill(EMAIL);
  await page.locator('#password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign In' }).click();

  // 3. Verify login succeeded
  await expect(page).not.toHaveURL(new RegExp(`/${TENANT}/login`));

  // 4. Open LMS Setup -> Categories
  await page.goto(`/${TENANT}/dashboard/setup/lms-setup/categories`);
  await expect(page.getByText('Categories').first()).toBeVisible();
});