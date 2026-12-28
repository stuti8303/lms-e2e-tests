import { test as setup, expect } from '@playwright/test';

const authFile = 'playwright/.auth/admin.json';

setup('authenticate as Admin', async ({ page }) => {
  await page.goto('/wfm-experts/login');
  await page.getByPlaceholder('Email').fill('utkarsh.shukla@wfmexperts.com');
  await page.locator('#password').fill('123');
  
  await page.locator('#remember-me').check(); // <-- add this line
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.getByRole('button', { name: 'Sign In' }).click();

  await expect(page).not.toHaveURL(/\/wfm-experts\/login/);

  // Save cookies & localStorage for all other tests   1234567890
  await page.context().storageState({ path: authFile });
});