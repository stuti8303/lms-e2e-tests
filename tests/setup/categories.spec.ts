// import { test, expect, Page } from '@playwright/test';
// import { loginAsAdmin, lmsSetupUrl } from '../../helpers/lms-auth';

// test.describe('LMS Setup - Categories', () => {
//   let page: Page;
//   const createdName = `AutoCat-${Date.now()}`;
//   const editedName = `${createdName}-Edited`;
//   const createdOrder = String((Date.now() % 800) + 100);

//   test.beforeAll(async ({ browser }) => {
//     page = await browser.newPage();
//     await loginAsAdmin(page);
//     await page.goto(lmsSetupUrl('categories'));
//     await expect(page.getByRole('heading', { name: 'Categories' })).toBeVisible({ timeout: 15000 });
//   });

//   test.afterAll(async () => {
//     await page.close();
//   });

//   test('TC-SETUP-004A: shows inline validation error below Category name when empty', async () => {
//     await page.getByRole('button', { name: 'New', exact: true }).click();
//     await page.getByRole('button', { name: /Save/i }).click();

//     await expect(page.locator('#lms-category-form').getByText(/Enter category name/i)).toBeVisible();
//     await page.getByRole('button', { name: 'Cancel' }).click();
//   });

//   test('TC-SETUP-004B: shows Bootstrap popup when Category name is empty', async () => {
//     await page.getByRole('button', { name: 'New', exact: true }).click();
//     await page.getByRole('button', { name: /Save/i }).click();

//     try {
//       await expect(page.locator('app-feedback-popup').getByText(/Enter category name/i)).toBeVisible({ timeout: 3000 });
//     } finally {
//       await page.getByRole('button', { name: 'Cancel' }).click();
//     }
//   });


// test('TC-SETUP-003: creates a new Category and displays it in the table', async () => {
//   await page.getByRole('button', { name: 'New', exact: true }).click();

//   await page.getByRole('textbox', { name: /Category name/i }).fill(createdName);
//   await page.getByLabel(/Display order/i).fill(createdOrder);

//   await page.getByRole('button', { name: /Save/i }).click();

//   // Verify the actual result instead of assuming popup content
//   await expect(page.locator('#lms-search')).toBeVisible();
//   await page.locator('#lms-search').fill(createdName);

//   await expect(
//     page.locator('table').getByText(createdName, { exact: true })
//   ).toBeVisible({ timeout: 10000 });
// });


//   test('TC-SETUP-004C: prevents duplicate Category name on first and second Save click', async () => {
//     await page.getByRole('button', { name: 'New', exact: true }).click();
//     await page.getByRole('textbox', { name: /Category name/i }).fill(createdName);
//     await page.getByLabel(/Display order/i).fill(String(Number(createdOrder) + 1));

//     try {
//       await page.getByRole('button', { name: /Save/i }).click();
//       await expect(page.locator('#lms-category-form')).toContainText(/already exists/i);

//       // Second click should not switch to generic mandatory-fields error
//       await page.getByRole('button', { name: /Save/i }).click();
//       await expect(page.locator('#lms-category-form')).toContainText(/already exists/i);
//     } finally {
//       await page.getByRole('button', { name: 'Cancel' }).click();
//     }
//   });

//   test('TC-SETUP-004D: prevents duplicate Display Order during creation', async () => {
//     await page.getByRole('button', { name: 'New', exact: true }).click();
//     await page.getByRole('textbox', { name: /Category name/i }).fill(`${createdName}-Other`);
//     await page.getByLabel(/Display order/i).fill(createdOrder);

//     try {
//       await page.getByRole('button', { name: /Save/i }).click();
//       await expect(page.locator('#lms-category-form, app-feedback-popup').first()).toContainText(/already used|display order/i);
//     } finally {
//       await page.getByRole('button', { name: 'Cancel' }).click();
//     }
//   });

//   test('TC-SETUP-005: edits Category name and toggles Active/Inactive status', async () => {
//     await page.locator('#lms-search').fill(createdName);
//     await page.getByRole('button', { name: `Edit ${createdName}` }).click();

//     await page.getByRole('textbox', { name: /Category name/i }).fill(editedName);
//     const activeSwitch = page.locator('#lms-category-active');
//     await activeSwitch.click();
//     await expect(page.locator('#lms-category-form')).toContainText('Inactive');

//     await page.getByRole('button', { name: /Save|Update/i }).click();

//     await page.locator('#lms-search').fill(editedName);
//     await expect(page.locator('table').getByText(editedName)).toBeVisible();
//     await expect(page.locator('table').getByText('Inactive')).toBeVisible();
//   });

//   test('TC-SETUP-007: displays no-data message without Clear Filter link', async () => {
//     await page.locator('#lms-search').fill('__NoSuchCategory99999__');
//     await expect(page.locator('table').getByText('No categories match these filters.')).toBeVisible();
//     await expect(page.locator('table').getByRole('button', { name: /Clear Filter/i })).toHaveCount(0);
//     await page.locator('#lms-search').fill('');
//   });

//   test('TC-SETUP-006: deletes the test Category and removes it from the table', async () => {
//     await page.locator('#lms-search').fill(editedName);
//     await page.getByRole('button', { name: `Delete ${editedName}` }).click();
//     await page.getByRole('dialog').getByRole('button', { name: /Delete/i }).click();

//     await expect(page.locator('table').getByText(editedName)).not.toBeVisible();
//     await page.locator('#lms-search').fill('');
//   });
// });

import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, lmsSetupUrl } from '../../helpers/lms-auth';

test.describe('LMS Setup - Categories', () => {
  let page: Page;

  const createdName = `AutoCat-${Date.now()}`;
  const editedName = `${createdName}-Edited`;

  let sequence = 0;

  // Generate unique test data
  const uniqueName = (prefix: string) =>
    `${prefix}-${Date.now()}-${++sequence}`;

  const uniqueOrder = () =>
    String((Date.now() % 800) + 100 + sequence);

  // Open New Category form
  async function openNewCategory() {
    await page.getByRole('button', {
      name: 'New',
      exact: true
    }).click();

    await expect(
      page.locator('#lms-category-form')
    ).toBeVisible();
  }

  // Create a category and verify it in the table
  async function createCategory(name: string, order: string) {
    await openNewCategory();

    await page.getByRole('textbox', {
      name: /Category name/i
    }).fill(name);

    await page.getByLabel(/Display order/i).fill(order);

    await page.getByRole('button', {
      name: /Save/i
    }).click();

    // Successful save should close the form
    await expect(
      page.locator('#lms-category-form')
    ).toBeHidden({ timeout: 10000 });

    await page.locator('#lms-search').fill(name);

    await expect(
      page.locator('table').getByText(name, { exact: true })
    ).toBeVisible({ timeout: 10000 });
  }

  // Cancel only when the form is open
  async function cancelFormIfOpen() {
    const form = page.locator('#lms-category-form');

    if (await form.isVisible()) {
      const cancelButton = form.getByRole('button', {
        name: 'Cancel'
      });

      if (await cancelButton.isVisible()) {
        await cancelButton.click({ timeout: 3000 });
      }
    }
  }

  // Delete a category
  async function deleteCategory(name: string) {
    await page.locator('#lms-search').fill(name);

    await expect(
      page.locator('table').getByText(name, { exact: true })
    ).toBeVisible({ timeout: 10000 });

    await page.getByRole('button', {
      name: `Delete ${name}`
    }).click();

    await page.getByRole('dialog').getByRole('button', {
      name: /Delete/i
    }).click();

    await expect(
      page.locator('table').getByText(name, { exact: true })
    ).toHaveCount(0, { timeout: 10000 });
  }

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();

    await loginAsAdmin(page);
    await page.goto(lmsSetupUrl('categories'));

    await expect(
      page.getByRole('heading', { name: 'Categories' })
    ).toBeVisible({ timeout: 15000 });
  });

  test.afterAll(async () => {
    await page.close();
  });

  // TC-SETUP-004A
  test('TC-SETUP-004A: shows inline validation error below Category name when empty', async () => {
    await openNewCategory();

    await page.getByRole('button', {
      name: /Save/i
    }).click();

    await expect(
      page.locator('#lms-category-form').getByText(/Enter category name/i)
    ).toBeVisible();

    await cancelFormIfOpen();
  });

  // TC-SETUP-004B
  test('TC-SETUP-004B: shows Bootstrap popup when Category name is empty', async () => {
    await openNewCategory();

    await page.getByRole('button', {
      name: /Save/i
    }).click();

    try {
      await expect(
        page.locator('app-feedback-popup').getByText(/Enter category name/i)
      ).toBeVisible({ timeout: 3000 });
    } finally {
      await cancelFormIfOpen();
    }
  });

  // TC-SETUP-003
  test('TC-SETUP-003: creates a new Category and displays it in the table', async () => {
    await createCategory(createdName, uniqueOrder());
  });

  // TC-SETUP-004C
  test('TC-SETUP-004C: prevents duplicate Category name on first and second Save click', async () => {
    const duplicateName = uniqueName('DuplicateCat');

    // First create a category which will be used for duplicate validation
    await createCategory(duplicateName, uniqueOrder());

    await openNewCategory();

    await page.getByRole('textbox', {
      name: /Category name/i
    }).fill(duplicateName);

    // Use a different display order so only the name is duplicated
    await page.getByLabel(/Display order/i).fill(uniqueOrder());

    try {
      const saveButton = page.getByRole('button', {
        name: /Save/i
      });

      await saveButton.click();

      await expect(
        page.locator('#lms-category-form')
      ).toContainText(/already exists/i, { timeout: 5000 });

      // Second Save should retain duplicate validation
      await saveButton.click();

      await expect(
        page.locator('#lms-category-form')
      ).toContainText(/already exists/i, { timeout: 5000 });

    } finally {
      await cancelFormIfOpen();
    }
  });

  // TC-SETUP-004D
  test('TC-SETUP-004D: prevents duplicate Display Order during creation', async () => {
    const firstName = uniqueName('OrderCat');
    const secondName = uniqueName('OrderCatOther');
    const duplicateDisplayOrder = uniqueOrder();

    // Create the first category with the display order
    await createCategory(firstName, duplicateDisplayOrder);

    await openNewCategory();

    await page.getByRole('textbox', {
      name: /Category name/i
    }).fill(secondName);

    // Reuse the same display order
    await page.getByLabel(/Display order/i).fill(duplicateDisplayOrder);

    try {
      await page.getByRole('button', {
        name: /Save/i
      }).click();

      await expect(
        page.locator('#lms-category-form')
      ).toContainText(/already used|display order/i, {
        timeout: 5000
      });

    } finally {
      await cancelFormIfOpen();
    }
  });

  // TC-SETUP-005
  test('TC-SETUP-005: edits Category name and toggles Active/Inactive status', async () => {
    const categoryName = uniqueName('EditCat');
    const updatedName = `${categoryName}-Edited`;

    // Create independent test data
    await createCategory(categoryName, uniqueOrder());

    await page.locator('#lms-search').fill(categoryName);

    await page.getByRole('button', {
      name: `Edit ${categoryName}`
    }).click();

    await expect(
      page.locator('#lms-category-form')
    ).toBeVisible();

    await page.getByRole('textbox', {
      name: /Category name/i
    }).fill(updatedName);

    const activeSwitch = page.locator('#lms-category-active');

    // Ensure final status is Inactive
    if (await activeSwitch.isChecked()) {
      await activeSwitch.uncheck();
    } else {
      await activeSwitch.check();
    }

    await expect(
      page.locator('#lms-category-form')
    ).toContainText('Inactive');

    await page.getByRole('button', {
      name: /Save|Update/i
    }).click();

    await expect(
      page.locator('#lms-category-form')
    ).toBeHidden({ timeout: 10000 });

    await page.locator('#lms-search').fill(updatedName);

    await expect(
      page.locator('table').getByText(updatedName, { exact: true })
    ).toBeVisible({ timeout: 10000 });

    await expect(
      page.locator('table').getByText('Inactive', { exact: true })
    ).toBeVisible();
  });

  // TC-SETUP-007
  test('TC-SETUP-007: displays no-data message without Clear Filter link', async () => {
    await page.locator('#lms-search').fill('__NoSuchCategory99999__');

    await expect(
      page.locator('table').getByText('No categories match these filters.')
    ).toBeVisible();

    await expect(
      page.locator('table').getByRole('button', {
        name: /Clear Filter/i
      })
    ).toHaveCount(0);

    await page.locator('#lms-search').fill('');
  });

  // TC-SETUP-006
  test('TC-SETUP-006: deletes the test Category and removes it from the table', async () => {
    const categoryToDelete = uniqueName('DeleteCat');

    // Create independent test data
    await createCategory(categoryToDelete, uniqueOrder());

    // Delete the category
    await deleteCategory(categoryToDelete);

    await page.locator('#lms-search').fill('');
  });

});
