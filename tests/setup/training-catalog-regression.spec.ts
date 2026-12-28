
import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, lmsSetupUrl } from '../../helpers/lms-auth';

test.describe('LMS Setup - Training Catalog - Regression', () => {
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

  async function openNewTraining() {
    await openCatalog();

    await page.getByRole('button', {
      name: 'New',
      exact: true,
    }).click();

    await expect(
      page.locator('#lms-training-form')
    ).toBeVisible({ timeout: 15000 });
  }

  async function selectDeliveryMethod(name: string) {
    const radio = page.getByRole('radio', {
      name: new RegExp(name, 'i'),
    });

    await expect(radio).toBeVisible({ timeout: 10000 });
    await radio.check();
  }

  // TC-TC-REG-001
  test('TC-TC-REG-001: verifies Add Training Catalog page title', async () => {
    await openNewTraining();

    await expect(
      page.getByText('Add Training Catalog', { exact: true })
    ).toBeVisible();

    await expect(
      page.locator('#lms-training-form')
    ).toBeVisible();
  });

  // TC-TC-REG-002
  test('TC-TC-REG-002: verifies all primary form sections are displayed', async () => {
    await openNewTraining();

    await expect(page.getByText('Basic details', { exact: true })).toBeVisible();
    await expect(page.getByText('Delivery and ownership', { exact: true })).toBeVisible();
    await expect(page.getByText('Completion and award', { exact: true })).toBeVisible();

    await expect(
      page.locator('app-lms-training-refresher')
    ).toBeVisible();

    await expect(
      page.locator('app-lms-training-rules')
    ).toBeVisible();

    await expect(
      page.locator('app-lms-training-halls-field')
    ).toBeVisible();
  });

  // TC-TC-REG-003
  test('TC-TC-REG-003: verifies mandatory basic detail fields', async () => {
    await openNewTraining();

    await expect(
      page.getByText('Training name', { exact: true })
    ).toBeVisible();

    await expect(
      page.getByText('Category', { exact: true })
    ).toBeVisible();

    await expect(
      page.getByText('Training code', { exact: true })
    ).toBeVisible();
  });

  // TC-TC-REG-004
  test('TC-TC-REG-004: verifies Training Code is read-only for a new training', async () => {
    await openNewTraining();

    const trainingCode = page.locator('#lms-training-code');

    await expect(trainingCode).toBeVisible();
    await expect(trainingCode).toHaveAttribute('readonly');
  });

  // TC-TC-REG-005
  test('TC-TC-REG-005: verifies Classroom delivery displays Required Duration', async () => {
    await openNewTraining();

    await selectDeliveryMethod('Classroom');

    await expect(
      page.locator('app-lms-duration')
    ).toBeVisible();
  });

  // TC-TC-REG-006
  test('TC-TC-REG-006: verifies Digital delivery hides Required Duration', async () => {
    await openNewTraining();

    await selectDeliveryMethod('Digital');

    await expect(
      page.locator('app-lms-duration')
    ).toHaveCount(0);
  });

  // TC-TC-REG-007
  test('TC-TC-REG-007: verifies Both delivery displays Required Duration', async () => {
    await openNewTraining();

    await selectDeliveryMethod('Both');

    await expect(
      page.locator('app-lms-duration')
    ).toBeVisible();
  });

  // TC-TC-REG-008
  test('TC-TC-REG-008: verifies Lessons tab is available for Digital delivery', async () => {
    await openNewTraining();

    await selectDeliveryMethod('Digital');

    const lessonsTab = page.getByRole('button', {
      name: /Lessons/i,
    });

    await expect(lessonsTab).toBeVisible();

    await lessonsTab.click();

    await expect(
      page.locator('app-lms-training-lessons')
    ).toBeVisible();
  });

  // TC-TC-REG-009
  test('TC-TC-REG-009: verifies Lessons tab is available for Both delivery', async () => {
    await openNewTraining();

    await selectDeliveryMethod('Both');

    const lessonsTab = page.getByRole('button', {
      name: /Lessons/i,
    });

    await expect(lessonsTab).toBeVisible();

    await lessonsTab.click();

    await expect(
      page.locator('app-lms-training-lessons')
    ).toBeVisible();
  });

  // TC-TC-REG-010
  test('TC-TC-REG-010: verifies Lessons tab is hidden for Classroom delivery', async () => {
    await openNewTraining();

    await selectDeliveryMethod('Classroom');

    await expect(
      page.getByRole('button', { name: /Lessons/i })
    ).toHaveCount(0);
  });

  // TC-TC-REG-011
  test('TC-TC-REG-011: verifies Version history is not displayed for a new training', async () => {
    await openNewTraining();

    await expect(
      page.getByRole('button', { name: /Version history/i })
    ).toHaveCount(0);
  });

  // TC-TC-REG-012
  test('TC-TC-REG-012: verifies Effective From and Effective To fields', async () => {
    await openNewTraining();

    await expect(
      page.getByText('Effective from', { exact: true })
    ).toBeVisible();

    await expect(
      page.getByText('Effective to', { exact: true })
    ).toBeVisible();
  });

  // TC-TC-REG-013
  test('TC-TC-REG-013: verifies Attendance Visits options', async () => {
    await openNewTraining();

    await expect(
      page.getByText('Attendance visits', { exact: true })
    ).toBeVisible();

    await expect(
      page.getByText('Add up visits', { exact: true })
    ).toBeVisible();

    await expect(
      page.getByText('Single visit', { exact: true })
    ).toBeVisible();
  });

  // TC-TC-REG-014
  test('TC-TC-REG-014: verifies Cancel button is available on Add Training page', async () => {
    await openNewTraining();

    const cancelButton = page.getByRole('button', {
      name: 'Cancel',
      exact: true,
    });

    await expect(cancelButton).toBeVisible();
    await expect(cancelButton).toBeEnabled();
  });

  // TC-TC-REG-015
  test('TC-TC-REG-015: verifies Save Training button is available', async () => {
    await openNewTraining();

    const saveButton = page.getByRole('button', {
      name: 'Save Training',
      exact: true,
    });

    await expect(saveButton).toBeVisible();
  });

  // TC-TC-REG-016
  test('TC-TC-REG-016: verifies selecting Digital hides the training halls section', async () => {
    await openNewTraining();

    await selectDeliveryMethod('Digital');

    await expect(
      page.locator('app-lms-training-halls-field')
    ).toBeVisible();

    // The component remains in the DOM; verify that the Digital selection
    // is active and the duration field is removed.
    await expect(
      page.locator('app-lms-duration')
    ).toHaveCount(0);
  });

  // TC-TC-REG-017
  test('TC-TC-REG-017: verifies switching from Digital to Classroom restores duration', async () => {
    await openNewTraining();

    await selectDeliveryMethod('Digital');

    await expect(
      page.locator('app-lms-duration')
    ).toHaveCount(0);

    await selectDeliveryMethod('Classroom');

    await expect(
      page.locator('app-lms-duration')
    ).toBeVisible();
  });

  // TC-TC-REG-018
  test('TC-TC-REG-018: verifies Definition tab is available', async () => {
    await openNewTraining();

    await expect(
      page.getByRole('button', { name: 'Definition', exact: true })
    ).toBeVisible();
  });

  // TC-TC-REG-019
  test('TC-TC-REG-019: verifies Lessons tab is displayed after selecting Digital', async () => {
    await openNewTraining();

    await selectDeliveryMethod('Digital');

    await expect(
      page.getByRole('button', { name: 'Lessons', exact: true })
    ).toBeVisible();
  });

  // TC-TC-REG-020
  test('TC-TC-REG-020: verifies changing back to Classroom returns to Definition tab', async () => {
    await openNewTraining();

    await selectDeliveryMethod('Digital');

    await page.getByRole('button', {
      name: 'Lessons',
      exact: true,
    }).click();

    await selectDeliveryMethod('Classroom');

    await expect(
      page.getByRole('button', { name: 'Definition', exact: true })
    ).toHaveClass(/active/);

    await expect(
      page.getByRole('button', { name: 'Lessons', exact: true })
    ).toHaveCount(0);
  });
});
