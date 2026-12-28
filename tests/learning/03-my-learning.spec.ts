import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, loginAsUser, lmsLearningUrl } from '../../helpers/lms-auth';

test.describe('LMS Learning - My Learning', () => {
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

  test('TC-LEARN-MY-001: displays My Learning table columns and filter pills', async () => {
    const notLinked = await page.getByText(/not linked to an employee record/i).isVisible().catch(() => false);
    test.skip(notLinked, 'Logged-in account is not linked to an employee record');

    await expect(page.getByRole('group', { name: 'Filter trainings' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Training' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'How' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Due' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Progress' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Status' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Action' })).toBeVisible();
  });

  test('TC-LEARN-MY-002: filters trainings across status pills without errors', async () => {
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

  test('TC-LEARN-MY-003: opens a Digital lesson player when Start/Continue/Watch again is available', async () => {
    const actionBtn = page.locator('table tbody tr').first().getByRole('button', { name: /Start|Continue|Watch again/i });
    test.skip(!(await actionBtn.isVisible().catch(() => false)), 'No digital training assigned to this user');

    await actionBtn.click();
    await expect(page).toHaveURL(/\/my-learning\/\d+/);
  });
});
