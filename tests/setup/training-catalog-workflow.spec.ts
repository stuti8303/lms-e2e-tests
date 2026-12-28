
import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, lmsSetupUrl } from '../../helpers/lms-auth';

test.describe('LMS Setup - Training Catalog - Workflow', () => {
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await loginAsAdmin(page);
  });

  test.afterAll(async () => {
    await page.close();
  });

  async function openCatalog() {
    await page.goto(lmsSetupUrl('training-catalog'));

    await expect(
      page.getByRole('button', { name: 'New', exact: true })
    ).toBeVisible({ timeout: 15000 });
  }

  async function openFirstTraining() {
    await openCatalog();

    const editButton = page.locator(
      'button[aria-label^="Edit "]'
    ).first();

    await expect(editButton).toBeVisible({ timeout: 15000 });

    await editButton.click();

    await expect(
      page.getByText('Edit Training Catalog', { exact: true })
    ).toBeVisible({ timeout: 15000 });

    await expect(
      page.locator('#lms-training-form')
    ).toBeVisible();
  }

  // TC-TC-WF-001
  test('TC-TC-WF-001: opens an existing Training Catalog record for editing', async () => {
    await openFirstTraining();

    await expect(
      page.getByText('Edit Training Catalog', { exact: true })
    ).toBeVisible();

    await expect(
      page.locator('#lms-training-form')
    ).toBeVisible();
  });

  // TC-TC-WF-002
  test('TC-TC-WF-002: verifies existing training status is displayed', async () => {
    await openFirstTraining();

    const statusBadge = page.locator(
      '.badge.rounded-pill'
    ).first();

    await expect(statusBadge).toBeVisible();
    await expect(statusBadge).not.toBeEmpty();
  });

  // TC-TC-WF-003
  test('TC-TC-WF-003: verifies workflow component is available for an existing training', async () => {
    await openFirstTraining();

    await expect(
      page.locator('app-lms-workflow')
    ).toBeVisible();
  });

  // TC-TC-WF-004
  test('TC-TC-WF-004: verifies Reactivate component is available on the edit page', async () => {
    await openFirstTraining();

    await expect(
      page.locator('app-lms-training-reactivate')
    ).toBeVisible();
  });

  // TC-TC-WF-005
  test('TC-TC-WF-005: verifies Training Code remains read-only when editing', async () => {
    await openFirstTraining();

    const trainingCode = page.locator('#lms-training-code');

    await expect(trainingCode).toBeVisible();
    await expect(trainingCode).toHaveAttribute('readonly');
    await expect(trainingCode).not.toHaveValue('');
  });

  // TC-TC-WF-006
  test('TC-TC-WF-006: verifies Version history tab is available for an existing training', async () => {
    await openFirstTraining();

    await expect(
      page.getByRole('button', {
        name: 'Version history',
        exact: true,
      })
    ).toBeVisible();
  });

  // TC-TC-WF-007
  test('TC-TC-WF-007: opens Version history successfully', async () => {
    await openFirstTraining();

    await page.getByRole('button', {
      name: 'Version history',
      exact: true,
    }).click();

    await expect(
      page.locator('app-lms-version-history')
    ).toBeVisible({ timeout: 15000 });

    await expect(
      page.getByText('Versions', { exact: true })
    ).toBeVisible();
  });

  // TC-TC-WF-008
  test('TC-TC-WF-008: verifies version history loading state is removed after loading', async () => {
    await openFirstTraining();

    await page.getByRole('button', {
      name: 'Version history',
      exact: true,
    }).click();

    await expect(
      page.getByText('Versions', { exact: true })
    ).toBeVisible({ timeout: 15000 });

    await expect(
      page.locator('app-lms-version-history')
    ).toBeVisible();
  });

  // TC-TC-WF-009
  test('TC-TC-WF-009: returns to Definition tab from Version history', async () => {
    await openFirstTraining();

    await page.getByRole('button', {
      name: 'Version history',
      exact: true,
    }).click();

    await expect(
      page.locator('app-lms-version-history')
    ).toBeVisible({ timeout: 15000 });

    await page.getByRole('button', {
      name: 'Definition',
      exact: true,
    }).click();

    await expect(
      page.getByText('Basic details', { exact: true })
    ).toBeVisible();

    await expect(
      page.getByText('Delivery and ownership', { exact: true })
    ).toBeVisible();
  });

  // TC-TC-WF-010
  test('TC-TC-WF-010: verifies Cancel button is available when editing a training', async () => {
    await openFirstTraining();

    const cancelButton = page.getByRole('button', {
      name: 'Cancel',
      exact: true,
    });

    await expect(cancelButton).toBeVisible();
    await expect(cancelButton).toBeEnabled();
  });

  // TC-TC-WF-011
  test('TC-TC-WF-011: verifies Update Training button is available when editing', async () => {
    await openFirstTraining();

    await expect(
      page.getByRole('button', {
        name: 'Update Training',
        exact: true,
      })
    ).toBeVisible();
  });

  // TC-TC-WF-012
  test('TC-TC-WF-012: verifies training draft version information is displayed', async () => {
    await openFirstTraining();

    await expect(
      page.locator('text=/Draft version/i')
    ).toBeVisible();

    await expect(
      page.locator('text=/status:/i')
    ).toBeVisible();
  });

  // TC-TC-WF-013
  test('TC-TC-WF-013: verifies Definition tab is active when edit page opens', async () => {
    await openFirstTraining();

    await expect(
      page.getByRole('button', {
        name: 'Definition',
        exact: true,
      })
    ).toHaveClass(/active/);
  });

  // TC-TC-WF-014
  test('TC-TC-WF-014: verifies Version history is loaded when its tab is selected', async () => {
    await openFirstTraining();

    await page.getByRole('button', {
      name: 'Version history',
      exact: true,
    }).click();

    await expect(
      page.getByText('Versions', { exact: true })
    ).toBeVisible({ timeout: 15000 });

    await expect(
      page.locator('app-lms-version-history')
    ).toBeVisible();
  });

  // TC-TC-WF-015
  test('TC-TC-WF-015: verifies switching between Definition and Version history tabs', async () => {
    await openFirstTraining();

    const definitionTab = page.getByRole('button', {
      name: 'Definition',
      exact: true,
    });

    const historyTab = page.getByRole('button', {
      name: 'Version history',
      exact: true,
    });

    await historyTab.click();

    await expect(historyTab).toHaveClass(/active/);

    await definitionTab.click();

    await expect(definitionTab).toHaveClass(/active/);

    await expect(
      page.getByText('Basic details', { exact: true })
    ).toBeVisible();
  });
});
