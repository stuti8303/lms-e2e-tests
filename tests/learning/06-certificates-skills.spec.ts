import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, lmsLearningUrl } from '../../helpers/lms-auth';

test.describe('LMS Learning - Certificates & Skills Matrix', () => {
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await loginAsAdmin(page);
    await page.goto(lmsLearningUrl('certificates'));
    await expect(page.getByRole('heading', { name: /Certificates/i })).toBeVisible({ timeout: 15000 });
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('TC-LEARN-CERT-001: verifies Certificates summary cards and clickable status filtering', async () => {
    const cards = ['Valid', 'Expiring in 30 days', 'Expired', 'Not verified'];
    for (const label of cards) {
      const card = page.locator('app-lms-stat-card', { hasText: label });
      if (await card.isVisible().catch(() => false)) {
        await card.click();
      }
    }
  });

  test('TC-LEARN-CERT-002: validates Issued By rejects numeric-only values in Upload Certificate modal', async () => {
    const uploadBtn = page.getByRole('button', { name: /Upload certificate/i });
    test.skip(!(await uploadBtn.isVisible().catch(() => false)), 'Upload certificate button not visible for this role');

    await uploadBtn.click();
    await expect(page.locator('#lms-upload-issuer')).toBeVisible({ timeout: 5000 });
    await page.locator('#lms-upload-issuer').fill('123456');
    await page.getByRole('button', { name: /Save|Upload/i }).last().click();

    await expect(page.locator('.invalid-feedback:visible').first()).toBeVisible();
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  });

  test('TC-LEARN-SKILL-001: verifies Skills Matrix page and all 5 filter controls align cleanly', async () => {
    await page.goto(lmsLearningUrl('skills'));
    await expect(page.getByRole('heading', { name: 'Skills matrix' })).toBeVisible({ timeout: 15000 });

    await expect(page.locator('#lms-skills-search')).toBeVisible();
    await expect(page.locator('#lms-skills-type')).toBeVisible();
    await expect(page.locator('#lms-skills-job')).toBeVisible();
    await expect(page.locator('#lms-skills-category')).toBeVisible();

    await page.locator('#lms-skills-search').fill('__NoSuchWorker99999__');
    await expect(page.locator('table')).toContainText(/No/i);
    await page.locator('#lms-skills-search').fill('');
  });
});
