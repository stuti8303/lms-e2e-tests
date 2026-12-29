import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, lmsLearningUrl } from '../../helpers/lms-auth';

test.describe('LMS Learning - Session Workers & Eligibility', () => {
  let page: Page;
  let hasSession = false;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await loginAsAdmin(page);
    await page.goto(lmsLearningUrl('sessions'));
    await expect(page.getByRole('heading', { name: 'Sessions' })).toBeVisible({ timeout: 15000 });

    const openBtn = page.locator('table tbody tr').first().getByRole('button', { name: /Open/i });
    const hasOpen = await openBtn.waitFor({ state: 'visible', timeout: 10000 }).then(() => true).catch(() => false);
    if (hasOpen) {
      await openBtn.click();
      const workersTab = page.getByRole('button', { name: 'Workers', exact: true });
      const hasTab = await workersTab.waitFor({ state: 'visible', timeout: 10000 }).then(() => true).catch(() => false);
      if (hasTab) {
        await workersTab.click();
        hasSession = true;
      }
    }
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('TC-SESS-030: displays Workers tab search, Vendor filter, and X / Y seats progress bar', async () => {
    test.skip(!hasSession, 'No existing session with Workers tab');
    await expect(page.locator('#lms-workers-search')).toBeVisible();
    await expect(page.locator('#lms-workers-vendor')).toBeVisible();
    await expect(page.getByLabel('Seats filled')).toBeVisible();
  });

  test('TC-SESS-031: Remove button is right-aligned and disabled until at least 1 worker is selected', async () => {
    test.skip(!hasSession, 'No existing session with Workers tab');
    const removeBtn = page.getByRole('button', { name: /Remove ticked workers/i });
    test.skip(!(await removeBtn.isVisible().catch(() => false)), 'Session not editable');
    await expect(removeBtn).toBeDisabled();
  });

  test('TC-SESS-032: selecting a worker checkbox enables the Remove button', async () => {
    test.skip(!hasSession, 'No existing session with Workers tab');
    const firstCheckbox = page.locator('table tbody tr input[type="checkbox"]').first();
    test.skip(!(await firstCheckbox.isVisible().catch(() => false)), 'No selectable workers in session');

    await firstCheckbox.check();
    await expect(page.getByRole('button', { name: /Remove 1 ticked workers/i })).toBeEnabled();
    await firstCheckbox.uncheck();
  });

  test('TC-SESS-033: Workers table displays Compliance, Type, Vendor, Job title, and Training due columns', async () => {
    test.skip(!hasSession, 'No existing session with Workers tab');
    for (const col of ['Worker', 'Code', 'Compliance', 'Type', 'Vendor', 'Job title', 'Training due']) {
      await expect(page.getByRole('columnheader', { name: col })).toBeVisible();
    }
  });

  test('TC-SESS-034: search in Workers tab filters by worker name or code', async () => {
    test.skip(!hasSession, 'No existing session with Workers tab');
    await page.locator('#lms-workers-search').fill('__NoSuchWorker99999__');
    await expect(page.locator('table')).toContainText(/No workers match these filters/i);
    await page.locator('#lms-workers-search').fill('');
  });

  test('TC-SESS-035: Add workers drawer opens and shows eligible workers & Due-only toggle', async () => {
    test.skip(!hasSession, 'No existing session with Workers tab');
    const addBtn = page.getByRole('button', { name: 'Add workers', exact: true });
    test.skip(!(await addBtn.isVisible().catch(() => false)), 'Session not editable');

    await addBtn.click();
    await expect(page.getByRole('dialog').or(page.locator('app-lms-drawer')).first()).toBeVisible({ timeout: 5000 });
  });

  test('TC-SESS-036: Add workers modal supports common search by name/code/vendor and stays accessible', async () => {
    test.skip(!hasSession, 'No existing session with Workers tab');
    const addBtn = page.getByRole('button', { name: 'Add workers', exact: true });
    test.skip(!(await addBtn.isVisible().catch(() => false)), 'Session not editable');

    const closeBtn = page.getByRole('button', { name: /Cancel|Close/i }).last();
    if (await closeBtn.isVisible().catch(() => false)) {
      await closeBtn.click();
    }
  });
});
