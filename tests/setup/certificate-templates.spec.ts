
import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, lmsSetupUrl } from '../../helpers/lms-auth';

test.describe('LMS Setup - Certificate Templates', () => {
  // Keep tests sequential when using the shared page.
  // Do not enable serial mode: a failure would skip later tests.

  let page: Page;

  const listUrl = lmsSetupUrl('certificate-templates');

  // =========================================================
  // Common helpers
  // =========================================================

  async function openList() {
    await page.goto(listUrl);

    await expect(
      page.getByRole('button', {
        name: 'New',
        exact: true
      })
    ).toBeVisible({ timeout: 15000 });
  }

  async function openNewForm() {
    const newButton = page.getByRole('button', {
      name: 'New',
      exact: true
    });

    await expect(newButton).toBeVisible({ timeout: 10000 });
    await newButton.click();

    await expect(
      page.getByRole('button', {
        name: 'Design',
        exact: true
      })
    ).toBeVisible({ timeout: 10000 });
  }

  async function closeFormIfOpen() {
    const cancelButton = page.getByRole('button', {
      name: 'Cancel',
      exact: true
    });

    if (await cancelButton.isVisible().catch(() => false)) {
      await cancelButton.click();
    }
  }

  async function openWordingTab() {
    const wordingTab = page.getByRole('button', {
      name: 'Wording',
      exact: true
    });

    await expect(wordingTab).toBeVisible({ timeout: 10000 });
    await wordingTab.click();

    await expect(
      page.locator(
        'app-lms-certificate-template-form app-lms-field[label="Heading"] input'
      )
    ).toBeVisible({ timeout: 10000 });
  }

  async function getFirstTemplateName(): Promise<string | null> {
    const rows = page.locator('table tbody tr').filter({
      has: page.getByRole('button', { name: /^Edit / })
    });

    if (await rows.count() === 0) {
      return null;
    }

    return (
      await rows.first().locator('td').nth(1).innerText()
    ).trim();
  }

  async function openFirstTemplateForEdit() {
    const templateName = await getFirstTemplateName();

    test.skip(
      !templateName,
      'No existing certificate template is available.'
    );

    await page.getByRole('button', {
      name: `Edit ${templateName}`,
      exact: true
    }).click();

    await expect(
      page.getByRole('button', {
        name: 'Wording',
        exact: true
      })
    ).toBeVisible({ timeout: 10000 });

    return templateName!;
  }

  // Helper used by mandatory validation test cases
  async function submitEmptyCertificateTemplate() {
    await openList();
    await openNewForm();

    const saveButton = page.locator(
      'button.btn-primary:visible'
    ).filter({
      hasText: 'Save'
    }).first();

    await expect(saveButton).toBeVisible({
      timeout: 10000
    });

    await saveButton.click();
  }

  // =========================================================
  // Browser setup
  // =========================================================

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();

    await loginAsAdmin(page);
    await openList();
  });

  test.afterAll(async () => {
    await page.close();
  });

  // =========================================================
  // Existing test cases
  // =========================================================

  // TC-SETUP-009
  test('TC-SETUP-009: opens New Certificate Template form with Design and Wording tabs', async () => {
    await openList();
    await openNewForm();

    await expect(
      page.getByRole('button', {
        name: 'Design',
        exact: true
      })
    ).toBeVisible();

    await expect(
      page.getByRole('button', {
        name: 'Wording',
        exact: true
      })
    ).toBeVisible();

    await closeFormIfOpen();
  });

  // TC-SETUP-010
  test('TC-SETUP-010: validates mandatory fields when saving an empty template', async () => {
    await openList();
    await openNewForm();

    console.log('Current URL:', page.url());

    console.log(
      'Visible headings:',
      await page.locator(
        'h1:visible, h2:visible, h3:visible'
      ).allTextContents()
    );

    console.log(
      'Visible primary buttons:',
      await page.locator(
        'button.btn-primary:visible'
      ).allTextContents()
    );

    const saveButton = page.locator(
      'button.btn-primary:visible'
    ).filter({
      hasText: 'Save'
    }).first();

    await expect(saveButton).toBeVisible({
      timeout: 10000
    });

    await saveButton.click();

    const validationMessages = page.locator(
      '.invalid-feedback:visible, app-feedback-popup:visible'
    );

    await expect(
      validationMessages.first()
    ).toBeVisible({
      timeout: 10000
    });

    console.log(
      'Validation messages:',
      await validationMessages.allTextContents()
    );

    await closeFormIfOpen();
  });

  // TC-SETUP-011
  test('TC-SETUP-011: supports Design selection, HEX colour validation and full signer name typing', async () => {
    test.setTimeout(60000);

    await openList();
    await openNewForm();

    try {
      const designGroup = page.getByRole('radiogroup', {
        name: 'Design'
      });

      const modernOption = designGroup.getByRole('radio', {
        name: 'Modern'
      });

      await modernOption.click();

      await expect(modernOption).toHaveAttribute(
        'aria-checked',
        'true'
      );

      const hexInput = page.locator('#lms-colour-hex');

      await expect(hexInput).toBeVisible();

      await hexInput.fill('invalid');
      await hexInput.blur();

      await expect(
        page.locator('#lms-colour-error')
      ).toBeVisible({ timeout: 10000 });

      await hexInput.fill('#2457A6');
      await hexInput.blur();

      await expect(
        page.locator('#lms-colour-error')
      ).toHaveCount(0);

      await openWordingTab();

      const signerNameInput = page.locator(
        '#lms-signer-name-0'
      );

      await expect(signerNameInput).toBeVisible();

      await signerNameInput.fill('Priya Desai');

      await expect(signerNameInput).toHaveValue(
        'Priya Desai'
      );

      const jobSelect = page.locator(
        '#lms-signer-job-0'
      );

      await expect(jobSelect).toBeVisible();
      await expect(jobSelect).toBeEnabled();
    } finally {
      await closeFormIfOpen();
    }
  });

  // TC-SETUP-012
  test('TC-SETUP-012: displays no-data message when search matches no templates', async () => {
    await openList();

    const searchBox = page.locator('#lms-search');

    await expect(searchBox).toBeVisible();

    await searchBox.fill('__NoSuchTemplate99999__');

    await expect(
      page.locator('table').getByText(
        'No certificate templates match these filters.',
        { exact: true }
      )
    ).toBeVisible({ timeout: 10000 });

    await searchBox.fill('');
  });

  // =========================================================
  // List page regression tests
  // =========================================================

  // TC-SETUP-013
  test('TC-SETUP-013: displays all expected columns in the template list', async () => {
    await openList();

    const table = page.locator('table');

    await expect(table).toBeVisible();

    for (const heading of [
      'Template',
      'Design',
      'Signatures',
      'Status',
      'Actions'
    ]) {
      await expect(
        table.locator('thead').getByText(
          heading,
          { exact: true }
        )
      ).toBeVisible();
    }
  });

  // TC-SETUP-014
  test('TC-SETUP-014: provides All, Active and Inactive status filters', async () => {
    await openList();

    const statusFilter = page.locator('#lms-status');

    await expect(statusFilter).toBeVisible();

    await expect(statusFilter.locator('option')).toHaveText([
      'All statuses',
      'Active',
      'Inactive'
    ]);

    await statusFilter.selectOption('ACTIVE');
    await expect(statusFilter).toHaveValue('ACTIVE');

    await statusFilter.selectOption('INACTIVE');
    await expect(statusFilter).toHaveValue('INACTIVE');

    await statusFilter.selectOption('');
    await expect(statusFilter).toHaveValue('');
  });

  // TC-SETUP-015
  test('TC-SETUP-015: filters templates using the search field', async () => {
    await openList();

    const searchBox = page.locator('#lms-search');

    await expect(searchBox).toBeVisible();

    const templateName = await getFirstTemplateName();

    test.skip(
      !templateName,
      'No template exists to verify search.'
    );

    await searchBox.fill(templateName!);

    await expect(
      page.locator('table tbody').getByText(
        templateName!,
        { exact: true }
      )
    ).toBeVisible({ timeout: 10000 });

    await searchBox.fill('__InvalidTemplateSearch__');

    await expect(
      page.getByText(
        'No certificate templates match these filters.',
        { exact: true }
      )
    ).toBeVisible({ timeout: 10000 });

    await searchBox.fill('');
  });

  // TC-SETUP-016
  test('TC-SETUP-016: displays the expected Active and Inactive status text', async () => {
    await openList();

    const rows = page.locator('table tbody tr').filter({
      has: page.getByRole('button', { name: /^Edit / })
    });

    test.skip(
      await rows.count() === 0,
      'No templates are available to verify status.'
    );

    const statusCell = rows.first().locator('td').nth(4);

    await expect(statusCell).toContainText(
      /^(Active|Inactive)$/
    );
  });

  // TC-SETUP-017
  test('TC-SETUP-017: displays Edit and Delete actions for each template', async () => {
    await openList();

    const rows = page.locator('table tbody tr').filter({
      has: page.getByRole('button', { name: /^Edit / })
    });

    test.skip(
      await rows.count() === 0,
      'No templates are available to verify row actions.'
    );

    const firstRow = rows.first();

    await expect(
      firstRow.getByRole('button', {
        name: /^Edit /
      })
    ).toBeVisible();

    await expect(
      firstRow.getByRole('button', {
        name: /^Delete /
      })
    ).toBeVisible();
  });

  // =========================================================
  // Add template form regression tests
  // =========================================================

  // TC-SETUP-018
  test('TC-SETUP-018: displays Add Certificate Template as the new form heading', async () => {
    await openList();
    await openNewForm();

    try {
      await expect(
        page.getByRole('heading', {
          name: 'Add Certificate Template',
          exact: true
        })
      ).toBeVisible();
    } finally {
      await closeFormIfOpen();
    }
  });

  // TC-SETUP-019
  test('TC-SETUP-019: displays Save Certificate as the new template save button', async () => {
    await openList();
    await openNewForm();

    try {
      await expect(
        page.getByRole('button', {
          name: 'Save Certificate',
          exact: true
        })
      ).toBeVisible();
    } finally {
      await closeFormIfOpen();
    }
  });

  // TC-SETUP-020
  test('TC-SETUP-020: displays required validation for an empty template name', async () => {
    await submitEmptyCertificateTemplate();

    const templateNameField = page.locator(
      'app-lms-field[label="Template name"]'
    );

    const templateNameInput = templateNameField.locator('input');

    await expect(templateNameInput).toBeVisible();

    await expect(templateNameInput).toHaveValue('');

    await expect(
      templateNameField.locator('.invalid-feedback:visible')
    ).toBeVisible({ timeout: 10000 });

    await closeFormIfOpen();
  });

  // TC-SETUP-021
  test('TC-SETUP-021: validates the company logo requirement', async () => {
    await openList();
    await openNewForm();

    try {
      const logoName = page.locator(
        '#lms-template-logo-name'
      );

      await expect(logoName).toBeVisible();

      const existingLogo = await logoName.inputValue();

      test.skip(
        !!existingLogo.trim(),
        'A default company logo is already configured.'
      );

      const saveButton = page.locator(
        'button.btn-primary:visible'
      ).filter({
        hasText: 'Save'
      }).first();

      await expect(saveButton).toBeVisible();
      await saveButton.click();

      await expect(
        page.getByText(
          'Choose the company logo.',
          { exact: true }
        )
      ).toBeVisible({ timeout: 10000 });
    } finally {
      await closeFormIfOpen();
    }
  });

 test('TC-SETUP-022: debug signer name validation', async () => {
  await openList();
  await openNewForm();

  const saveButton = page.locator('button.btn-primary:visible')
    .filter({ hasText: 'Save' })
    .first();

  await saveButton.click();

  await openWordingTab();

  await page.waitForTimeout(1000);

  console.log('\n========== SIGNER VALIDATION DEBUG ==========');

  console.log('VISIBLE PAGE TEXT:');
  console.log(await page.locator('body').innerText());

  console.log('\nVISIBLE ALERTS:');
  console.log(await page.locator(
    '[role="alert"]:visible, .invalid-feedback:visible, .text-danger:visible'
  ).allTextContents());

  console.log('\nWORDING TAB HTML:');
  console.log(await page.locator('app-lms-field').evaluateAll(elements =>
    elements.map(el => ({
      label: el.getAttribute('label'),
      text: el.innerText,
      html: el.innerHTML
    }))
  ));

  console.log('============================================\n');

  await closeFormIfOpen();
});

  // TC-SETUP-023
  test('TC-SETUP-023: validates the designation requirement', async () => {
    await submitEmptyCertificateTemplate();

    await openWordingTab();

    await expect(
      page.locator('#lms-signer-job-0')
    ).toBeVisible();

    const designationField = page.locator(
  'app-lms-field[label="Designation"]'
);

await expect(designationField).toBeVisible();

await expect(
  designationField.locator('.invalid-feedback:visible')
).toBeVisible();

    await closeFormIfOpen();
  });

  // TC-SETUP-024
  test('TC-SETUP-024: validates the signature requirement', async () => {
    await submitEmptyCertificateTemplate();

    await openWordingTab();

    await expect(
      page.getByText(
        'Draw or upload the signature.',
        { exact: true }
      )
    ).toBeVisible({ timeout: 10000 });

    await closeFormIfOpen();
  });

  // TC-SETUP-025
  test('TC-SETUP-025: highlights only the selected Design or Wording tab', async () => {
    await openList();
    await openNewForm();

    try {
      const designTab = page.getByRole('button', {
        name: 'Design',
        exact: true
      });

      const wordingTab = page.getByRole('button', {
        name: 'Wording',
        exact: true
      });

      await designTab.click();

      await expect(designTab).toHaveAttribute(
        'aria-pressed',
        'true'
      );

      await expect(wordingTab).toHaveAttribute(
        'aria-pressed',
        'false'
      );

      await wordingTab.click();

      await expect(wordingTab).toHaveAttribute(
        'aria-pressed',
        'true'
      );

      await expect(designTab).toHaveAttribute(
        'aria-pressed',
        'false'
      );
    } finally {
      await closeFormIfOpen();
    }
  });

  // TC-SETUP-026
  test('TC-SETUP-026: displays a working live preview image', async () => {
    test.setTimeout(60000);

    await openList();
    await openNewForm();

    try {
      const previewImage = page.locator(
        'img[alt="Certificate preview with a sample worker"]'
      );

      await expect(previewImage).toBeVisible({
        timeout: 30000
      });

      await expect.poll(async () => {
        return previewImage.evaluate(
          (img: HTMLImageElement) =>
            img.complete && img.naturalWidth > 0
        );
      }, {
        timeout: 30000
      }).toBe(true);
    } finally {
      await closeFormIfOpen();
    }
  });

  // TC-SETUP-027
  // The actual form HTML contains Preview PDF.
  test('TC-SETUP-027: displays Preview PDF on the Add form', async () => {
    await openList();
    await openNewForm();

    try {
      await expect(
        page.getByRole('button', {
          name: 'Preview PDF',
          exact: true
        })
      ).toBeVisible();
    } finally {
      await closeFormIfOpen();
    }
  });

  // =========================================================
  // Edit template regression tests
  // =========================================================

  // TC-SETUP-028
  test('TC-SETUP-028: opens an existing template in Edit mode', async () => {
    await openList();

    await openFirstTemplateForEdit();

    await expect(
      page.getByRole('heading', {
        name: 'Edit Certificate Template',
        exact: true
      })
    ).toBeVisible();
  });

  // TC-SETUP-029
  test('TC-SETUP-029: displays Update Certificate as the edit save button', async () => {
    await openList();
    await openFirstTemplateForEdit();

    try {
      await expect(
        page.getByRole('button', {
          name: 'Update Certificate',
          exact: true
        })
      ).toBeVisible();
    } finally {
      await closeFormIfOpen();
    }
  });

  // TC-SETUP-030
  test('TC-SETUP-030: loads the existing template name when editing', async () => {
    await openList();

    const templateName = await openFirstTemplateForEdit();

    try {
      const nameInput = page.locator(
        'app-lms-certificate-template-form app-lms-field[label="Template name"] input'
      );

      await expect(nameInput).toHaveValue(templateName);
    } finally {
      await closeFormIfOpen();
    }
  });

  // =========================================================
  // Delete and bulk-action regression tests
  // =========================================================

  // TC-SETUP-031
  test('TC-SETUP-031: does not show the old Delete Certificate Template tooltip', async () => {
    await openList();

    const deleteButtons = page.getByRole('button', {
      name: /^Delete /
    });

    const count = await deleteButtons.count();

    test.skip(
      count === 0,
      'No delete buttons are available.'
    );

    for (let i = 0; i < count; i++) {
      await expect(
        deleteButtons.nth(i)
      ).not.toHaveAttribute(
        'title',
        'Delete Certificate Template'
      );
    }
  });

  // TC-SETUP-032
  test('TC-SETUP-032: displays the expected Delete Certificate confirmation button', async () => {
    await openList();

    const templateName = await getFirstTemplateName();

    test.skip(
      !templateName,
      'No existing template is available to delete.'
    );

    const deleteButton = page.getByRole('button', {
      name: `Delete ${templateName}`,
      exact: true
    });

    test.skip(
      !(await deleteButton.isEnabled()),
      'The template cannot be deleted, possibly because it is used by a training.'
    );

    await deleteButton.click();

    const dialog = page.locator(
      'app-confirm-action-dialog'
    );

    await expect(dialog).toBeVisible();

    await expect(
      dialog.getByRole('button', {
        name: 'Delete Certificate',
        exact: true
      })
    ).toBeVisible();

    // Cancel to avoid deleting test data.
    await dialog.getByRole('button', {
      name: /cancel/i
    }).click().catch(async () => {
      await page.keyboard.press('Escape');
    });
  });

  // TC-SETUP-033
  test('TC-SETUP-033: verifies the bulk selection and Delete Selected controls', async () => {
    await openList();

    const selectAll = page.getByRole('checkbox', {
      name: 'Select all eligible records on this page'
    });

    await expect(selectAll).toBeVisible();

    await expect(
      page.getByText('Delete Selected', {
        exact: true
      })
    ).toHaveCount(0);
  });

});
