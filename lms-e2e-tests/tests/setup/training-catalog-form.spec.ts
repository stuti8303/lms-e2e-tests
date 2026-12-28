import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, lmsSetupUrl } from '../../helpers/lms-auth';

test.describe('LMS Setup - Training Catalog Form Regression', () => {
  let page: Page;

  const openTrainingCatalog = async () => {
    await page.goto(lmsSetupUrl('training-catalog'));
    await expect(
      page.getByRole('button', { name: 'New', exact: true })
    ).toBeVisible({ timeout: 15000 });
  };

  const openNewTrainingForm = async () => {
    await openTrainingCatalog();
    await page.getByRole('button', { name: 'New', exact: true }).click();
    await expect(page.locator('#lms-training-form')).toBeVisible({
      timeout: 10000,
    });
  };

  const cancelFormIfOpen = async () => {
    const cancelButton = page.getByRole('button', {
      name: 'Cancel',
      exact: true,
    });

    if (await cancelButton.isVisible().catch(() => false)) {
      await cancelButton.click();
    }
  };

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await loginAsAdmin(page);
    await openTrainingCatalog();
  });

  test.afterAll(async () => {
    await page.close();
  });

  test.beforeEach(async () => {
    await openTrainingCatalog();
  });

  test('TC-TC-001: opens the Add Training Catalog form', async () => {
    await page.getByRole('button', { name: 'New', exact: true }).click();

    await expect(page.locator('#lms-training-form')).toBeVisible();
    await expect(
      page.getByText('Add Training Catalog', { exact: true })
    ).toBeVisible();

    await expect(
      page.getByRole('button', { name: 'Save Training', exact: true })
    ).toBeVisible();

    await cancelFormIfOpen();
  });

  test('TC-TC-002: validates mandatory fields when saving an empty catalog', async () => {
    await openNewTrainingForm();

    await page.getByRole('button', { name: /Save Training|Save/i }).click();

    await expect(
      page.locator(
        '#lms-training-form .invalid-feedback, app-feedback-popup'
      ).first()
    ).toBeVisible();

    await cancelFormIfOpen();
  });

  test('TC-TC-006: displays Training Code as read-only', async () => {
    await openNewTrainingForm();

    const trainingCode = page.locator(
      '#lms-training-form input[readonly], #lms-training-form input[disabled]'
    );

    await expect(trainingCode.first()).toBeVisible();

    await cancelFormIfOpen();
  });

  test('TC-TC-008: hides Required Duration when Digital delivery is selected', async () => {
    await openNewTrainingForm();

    const digitalRadio = page.getByRole('radio', { name: /Digital/i });

    await expect(digitalRadio).toBeVisible();
    await digitalRadio.check();

    await expect(page.locator('app-lms-duration')).toHaveCount(0);

    await cancelFormIfOpen();
  });

  test('TC-TC-026: opens Lessons tab for a new Digital training', async () => {
    await openNewTrainingForm();

    const digitalRadio = page.getByRole('radio', { name: /Digital/i });
    await digitalRadio.check();

    await page.getByRole('button', { name: /Lessons/i }).click();

    await expect(
      page.locator('app-lms-training-lessons')
    ).toBeVisible();

    await cancelFormIfOpen();
  });

  test('TC-TC-009: displays supported Validity units', async () => {
    await openNewTrainingForm();

    const form = page.locator('#lms-training-form');

    await expect(form.getByText(/Valid For|Validity/i).first()).toBeVisible();

    // Check the available unit options without assuming a particular
    // native-select ID.
    const validitySelect = form.locator('select').filter({
      has: page.locator('option'),
    });

    const selectCount = await validitySelect.count();
    let foundValidityUnits = false;

    for (let i = 0; i < selectCount; i++) {
      const options = await validitySelect.nth(i).locator('option').allTextContents();
      const normalized = options.map((value) => value.trim().toLowerCase());

      if (
        ['days', 'weeks', 'months', 'years'].every((unit) =>
          normalized.some((option) => option.includes(unit))
        )
      ) {
        foundValidityUnits = true;
        break;
      }
    }

    expect(foundValidityUnits).toBeTruthy();

    await cancelFormIfOpen();
  });

  test('TC-TC-036: displays the Training Catalog listing columns', async () => {
    await expect(page.locator('table')).toBeVisible();

    const table = page.locator('table');

    for (const heading of [
      'Code',
      'Training',
      'Category',
      'Delivery',
      'Duration',
      'Completed on',
      'Status',
    ]) {
      await expect(table.getByRole('columnheader', { name: new RegExp(heading, 'i') })).toBeVisible();
    }
  });

  test('TC-TC-037: searches Training Catalog by name or code', async () => {
    const search = page.locator('#lms-search');

    await expect(search).toBeVisible();
    await search.fill('__NoSuchTraining99999__');

    await expect(page.locator('table')).toContainText(/No trainings match|No trainings/i);

    await search.fill('');
  });

  test('TC-TC-038: displays Training Catalog status filter', async () => {
    const statusFilter = page.locator('#lms-status');

    await expect(statusFilter).toBeVisible();

    for (const status of ['All statuses', 'Draft', 'In review', 'Published', 'Retired']) {
      await expect(statusFilter).toContainText(new RegExp(status, 'i'));
    }
  });

  test('TC-TC-039: displays the All Delivery Methods filter and delivery options', async () => {
    const deliveryFilter = page.locator('#lms-delivery');

    await expect(deliveryFilter).toBeVisible();

    for (const method of ['All Delivery Methods', 'Classroom', 'Digital', 'Both']) {
      await expect(deliveryFilter).toContainText(new RegExp(method, 'i'));
    }
  });

  test('TC-TC-040: displays the certificate filter options', async () => {
    const certificateFilter = page.locator('#certificate-filter');

    await expect(certificateFilter).toBeVisible();
    await expect(certificateFilter).toContainText(/All certificates/i);
    await expect(certificateFilter).toContainText(/Required/i);
    await expect(certificateFilter).toContainText(/Not Required/i);
  });

  test('TC-TC-016: redirects legacy Training Halls route to Training Catalog', async () => {
    await page.goto(lmsSetupUrl('training-halls'));

    await expect(page).toHaveURL(/\/training-catalog/);
  });

  test('TC-TC-016B: redirects legacy Requirement Rules route to Training Catalog', async () => {
    await page.goto(lmsSetupUrl('requirement-rules'));

    await expect(page).toHaveURL(/\/training-catalog/);
  });
});