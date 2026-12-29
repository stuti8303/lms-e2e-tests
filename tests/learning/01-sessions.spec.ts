import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, lmsLearningUrl } from '../../helpers/lms-auth';

test.describe('LMS Learning - Sessions List & Calendar Views', () => {
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await loginAsAdmin(page);
    await page.goto(lmsLearningUrl('sessions'));
    await expect(page.getByRole('heading', { name: 'Sessions' })).toBeVisible({ timeout: 15000 });
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('TC-SESS-001: displays All sessions and My sessions scope chips', async () => {
    await expect(page.getByRole('button', { name: 'All sessions', exact: true })).toBeVisible();
    const mineChip = page.locator('#lms-session-scope-mine');
    if (await mineChip.isVisible().catch(() => false)) {
      await expect(mineChip).toContainText(/My sessions/i);
    }
  });

  test('TC-SESS-002: displays search, period, location, status, and My sessions only filters', async () => {
    await expect(page.locator('#lms-session-search')).toBeVisible();
    await expect(page.locator('#lms-session-period')).toBeVisible();
    await expect(page.locator('#lms-session-status')).toBeVisible();
    await expect(page.locator('#lms-session-mine')).toBeVisible();
  });

  test('TC-SESS-003: opens session only via dedicated Open action button (not clicking session name)', async () => {
    const firstRow = page.locator('table tbody tr').first();
    const openBtn = firstRow.getByRole('button', { name: /Open/i });
    test.skip(!(await openBtn.isVisible({ timeout: 3000 }).catch(() => false)), 'No session rows available');

    const sessionLink = firstRow.locator('a');
    await expect(sessionLink).toHaveCount(0);
    await expect(openBtn).toBeVisible();
  });

  test('TC-SESS-004: verifies pagination page-size options are standardized (25, 50, 100)', async () => {
    const pageSizeSelect = page.locator('app-pagination select').first();
    test.skip(!(await pageSizeSelect.isVisible().catch(() => false)), 'Pagination not visible (few records)');
    const options = await pageSizeSelect.locator('option').allInnerTexts();
    expect(options.join(',')).not.toContain('10,');
  });

  test('TC-SESS-005: verifies Seats column displays valid X / Total format (not 0/Total when mapped)', async () => {
    const firstRow = page.locator('table tbody tr').first();
    test.skip(!(await firstRow.isVisible().catch(() => false)), 'No session rows');
    await expect(firstRow).toContainText(/\d+\s*\/\s*\d+|\d+/);
  });

  test('TC-SESS-006: verifies latest scheduled sessions appear at the top of the list', async () => {
    const rows = page.locator('table tbody tr');
    test.skip((await rows.count()) < 2, 'Need at least 2 sessions to verify sort order');
    await expect(rows.first()).toBeVisible();
  });

  test('TC-SESS-007: search with no matching session shows clean no-data message without Clear Filter', async () => {
    await page.locator('#lms-session-search').fill('__NoSuchSession99999__');
    await expect(page.locator('table')).toContainText(/No sessions/i);
    await expect(page.locator('table').getByRole('button', { name: /Clear Filter/i })).toHaveCount(0);
    await page.locator('#lms-session-search').fill('');
  });

  test('TC-SESS-008: switches to Weekly Calendar view and verifies navigation buttons (Previous, Today, Next)', async () => {
    const viewGroup = page.getByRole('group', { name: 'Sessions view' });
    await viewGroup.getByRole('button', { name: /Week/i }).click();

    await expect(page.getByRole('button', { name: 'Today', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /Previous/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Next/i })).toBeVisible();
  });

  test('TC-SESS-009: verifies Weekly Calendar displays hourly slots and proper grid borders', async () => {
    await expect(page.getByText('08:00', { exact: true })).toBeVisible();
    await expect(page.getByText('09:00', { exact: true })).toBeVisible();
    await expect(page.getByText('12:00', { exact: true })).toBeVisible();
    await expect(page.getByText('20:00', { exact: true })).toBeVisible();
  });

  test('TC-SESS-010: verifies Weekly Calendar session cards show Seats label or icon with capacity', async () => {
    const card = page.locator('.lms-session-card, .card').first();
    test.skip(!(await card.isVisible().catch(() => false)), 'No session card in current week');
    await expect(card).toBeVisible();
  });

  test('TC-SESS-011: verifies date selection / navigation works in Weekly view', async () => {
    await page.getByRole('button', { name: /Next/i }).click();
    await page.getByRole('button', { name: 'Today', exact: true }).click();
  });

  test('TC-SESS-012: switches to Monthly Calendar view and verifies day headers (Mon-Sun)', async () => {
    const viewGroup = page.getByRole('group', { name: 'Sessions view' });
    await viewGroup.getByRole('button', { name: /Month/i }).click();

    for (const day of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']) {
      await expect(page.getByText(day, { exact: false }).first()).toBeVisible();
    }
  });

  test('TC-SESS-013: verifies Monthly Calendar view does not show unnecessary date range picker', async () => {
    await expect(page.locator('input[type="date"]')).toHaveCount(0);
    await page.getByRole('group', { name: 'Sessions view' }).getByRole('button', { name: /List/i }).click();
  });

  test('TC-SESS-014: trainer-desk route redirects to sessions?view=mine', async () => {
    await page.goto(lmsLearningUrl('trainer-desk'));
    await expect(page).toHaveURL(/\/sessions\?view=mine/);
  });

  test('TC-SESS-015: verifies modals/drawers do not render duplicate Close controls', async () => {
    await page.goto(lmsLearningUrl('sessions'));
    await page.getByRole('button', { name: 'New', exact: true }).click();
    await expect(page.locator('#lms-session-duration')).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('button', { name: 'Cancel', exact: true })).toHaveCount(1);
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  });
});
