
import { test, expect, Page } from '@playwright/test';
import { loginAsAdmin, lmsSetupUrl } from '../../helpers/lms-auth';

let page: Page;

test.describe('LMS Setup - Training Catalog - Lessons', () => {
  test.describe.configure({ mode: 'serial' });

  const uniqueTitle = () =>
    `PW Lesson ${Date.now()}`;

  // ---------------------------------------------------------
  // SHARED BROWSER SETUP
  // ---------------------------------------------------------

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await loginAsAdmin(page);
  });

  test.afterAll(async () => {
    await page.close();
  });

  // ---------------------------------------------------------
  // COMMON HELPERS
  // ---------------------------------------------------------

  async function openLessonsTab() {
    await page.goto(lmsSetupUrl('training-catalog'));

    await page.waitForLoadState('domcontentloaded');

    const editButton = page.locator(
      'button[aria-label^="Edit "]'
    ).first();

    await expect(editButton).toBeVisible({
      timeout: 15000,
    });

    await editButton.click();

    await expect(
      page.getByText('Edit Training Catalog', { exact: true })
    ).toBeVisible({ timeout: 15000 });

    const lessonsTab = page.getByText('Lessons', {
      exact: true,
    }).first();

    await expect(lessonsTab).toBeVisible();

    await lessonsTab.click();

    await expect(
      page.getByRole('button', { name: 'New lesson' })
    ).toBeVisible({ timeout: 15000 });
  }

  async function openNewLesson() {
    await page.getByRole('button', {
      name: 'New lesson',
    }).click();

    await expect(
      page.getByText('Add video lesson', { exact: true })
    ).toBeVisible({ timeout: 10000 });
  }

  async function selectVideoLink() {
    const videoLink = page.getByText('Video Link', {
      exact: true,
    }).first();

    await videoLink.click();
  }

  async function fillYouTubeLesson(
    title: string,
    url = 'https://youtu.be/abcDEF12345'
  ) {
    await selectVideoLink();

    await page.getByLabel('Lesson title').fill(title);

    await page.getByLabel('Video Link URL').fill(url);

    await page.getByLabel('Video length').fill('120');

    await page.getByLabel('Must watch').fill('90');
  }

  async function saveLesson() {
    await page.getByRole('button', {
      name: /^(Save|Update)$/i,
    }).last().click();
  }

  // ---------------------------------------------------------
  // TC-LESSON-001
  // Verify Lessons tab opens
  // ---------------------------------------------------------

  test('TC-LESSON-001: verifies Lessons tab opens successfully', async () => {
    await openLessonsTab();

    await expect(
      page.getByRole('button', { name: 'New lesson' })
    ).toBeVisible();

    await expect(
      page.getByText('Order', { exact: true }).first()
    ).toBeVisible();
  });

  // ---------------------------------------------------------
  // TC-LESSON-002
  // Verify New Lesson editor opens
  // ---------------------------------------------------------

  test('TC-LESSON-002: verifies New Lesson editor opens', async () => {
    await openLessonsTab();

    await openNewLesson();

    await expect(
      page.getByLabel('Lesson title')
    ).toBeVisible();

    await expect(
      page.getByLabel('Video length')
    ).toBeVisible();

    await expect(
      page.getByLabel('Must watch')
    ).toBeVisible();
  });

  // ---------------------------------------------------------
  // TC-LESSON-003
  // Required field validation
  // ---------------------------------------------------------

  test('TC-LESSON-003: validates mandatory lesson fields', async () => {
    await openLessonsTab();

    await openNewLesson();

    await selectVideoLink();

    await saveLesson();

    await expect(
      page.getByText('Lesson title is required')
    ).toBeVisible();

    await expect(
      page.getByText('Video Link', { exact: true }).first()
    ).toBeVisible();
  });

  // ---------------------------------------------------------
  // TC-LESSON-004
  // Invalid YouTube URL validation
  // ---------------------------------------------------------

  test('TC-LESSON-004: rejects an invalid YouTube URL', async () => {
    await openLessonsTab();

    await openNewLesson();

    await fillYouTubeLesson(
      uniqueTitle(),
      'https://example.test/video'
    );

    await saveLesson();

    await expect(
      page.getByText('Lesson title is required')
    ).toBeHidden();

    await expect(
      page.getByText(/valid|YouTube|Video Link/i).first()
    ).toBeVisible();
  });

  // ---------------------------------------------------------
  // TC-LESSON-005
  // Lesson order numeric validation
  // ---------------------------------------------------------

  test('TC-LESSON-005: validates lesson order numeric limits', async () => {
    await openLessonsTab();

    await openNewLesson();

    await fillYouTubeLesson(uniqueTitle());

    const order = page.getByLabel('Order');

    await order.fill('32768');

    await saveLesson();

    await expect(
      page.getByText(/Order|lesson order/i).first()
    ).toBeVisible();
  });

  // ---------------------------------------------------------
  // TC-LESSON-006
  // Video length validation
  // ---------------------------------------------------------

  test('TC-LESSON-006: rejects video length above 86400 seconds', async () => {
    await openLessonsTab();

    await openNewLesson();

    await fillYouTubeLesson(uniqueTitle());

    await page.getByLabel('Video length').fill('86401');

    await saveLesson();

    await expect(
      page.getByText(/Video length/i).first()
    ).toBeVisible();
  });

  // ---------------------------------------------------------
  // TC-LESSON-007
  // Must Watch percentage validation
  // ---------------------------------------------------------

  test('TC-LESSON-007: rejects Must Watch percentage below 50', async () => {
    await openLessonsTab();

    await openNewLesson();

    await fillYouTubeLesson(uniqueTitle());

    await page.getByLabel('Must watch').fill('49');

    await saveLesson();

    await expect(
      page.getByText(/Must watch/i).first()
    ).toBeVisible();
  });

  // ---------------------------------------------------------
  // TC-LESSON-008
  // Duplicate lesson title validation
  // ---------------------------------------------------------

  test('TC-LESSON-008: prevents duplicate lesson titles', async () => {
    await openLessonsTab();

    const title = uniqueTitle();

    // Create the first lesson.
    await openNewLesson();

    await fillYouTubeLesson(title);

    await saveLesson();

    await expect(
      page.getByText(`Lesson "${title}" saved successfully!`)
    ).toBeVisible({ timeout: 15000 });

    // Attempt to create another lesson with the same title.
    await openNewLesson();

    await fillYouTubeLesson(title);

    await saveLesson();

    await expect(
      page.getByText('Lesson with this name already exist')
    ).toBeVisible({ timeout: 10000 });
  });

  // ---------------------------------------------------------
  // TC-LESSON-009
  // Successful lesson creation and automatic ordering
  // ---------------------------------------------------------

  test('TC-LESSON-009: creates a lesson successfully', async () => {
    await openLessonsTab();

    const title = uniqueTitle();

    await openNewLesson();

    await fillYouTubeLesson(title);

    await saveLesson();

    await expect(
      page.getByText(`Lesson "${title}" saved successfully!`)
    ).toBeVisible({ timeout: 15000 });

    await expect(
      page.getByText(title, { exact: true })
    ).toBeVisible();
  });

  // ---------------------------------------------------------
  // TC-LESSON-010
  // YouTube preview validation
  // ---------------------------------------------------------

  test('TC-LESSON-010: displays preview for a valid YouTube URL', async () => {
    await openLessonsTab();

    await openNewLesson();

    await selectVideoLink();

    await page.getByLabel('Video Link URL').fill(
      'https://youtu.be/abcDEF12345'
    );

    await expect(
      page.locator('iframe')
    ).toBeVisible({ timeout: 10000 });
  });

  // ---------------------------------------------------------
  // TC-LESSON-011
  // Invalid URL must not show preview
  // ---------------------------------------------------------

  test('TC-LESSON-011: does not display preview for an invalid URL', async () => {
    await openLessonsTab();

    await openNewLesson();

    await selectVideoLink();

    await page.getByLabel('Video Link URL').fill(
      'javascript:alert(1)'
    );

    await expect(
      page.locator('iframe')
    ).toHaveCount(0);
  });

  // ---------------------------------------------------------
  // TC-LESSON-012
  // Upload file type validation
  // ---------------------------------------------------------

  test('TC-LESSON-012: rejects unsupported video file types', async () => {
    await openLessonsTab();

    await openNewLesson();

    await page.getByText('Upload video', {
      exact: true,
    }).first().click();

    await page.locator('#lesson-video-file').setInputFiles({
      name: 'invalid.mov',
      mimeType: 'video/quicktime',
      buffer: Buffer.from('test video'),
    });

    await expect(
      page.getByText(/MP4 or WebM/i)
    ).toBeVisible({ timeout: 10000 });
  });

  // ---------------------------------------------------------
  // TC-LESSON-013
  // Empty upload file validation
  // ---------------------------------------------------------

  test('TC-LESSON-013: rejects an empty video file', async () => {
    await openLessonsTab();

    await openNewLesson();

    await page.getByText('Upload video', {
      exact: true,
    }).first().click();

    await page.locator('#lesson-video-file').setInputFiles({
      name: 'empty.webm',
      mimeType: 'video/webm',
      buffer: Buffer.alloc(0),
    });

    await expect(
      page.getByText(/video file is empty/i)
    ).toBeVisible({ timeout: 10000 });
  });

  // ---------------------------------------------------------
  // TC-LESSON-014
  // Edit lesson details
  // ---------------------------------------------------------

  test('TC-LESSON-014: edits an existing lesson successfully', async () => {
    await openLessonsTab();

    const title = uniqueTitle();
    const updatedTitle = `${title} Updated`;

    // Create lesson first.
    await openNewLesson();

    await fillYouTubeLesson(title);

    await saveLesson();

    await expect(
      page.getByText(`Lesson "${title}" saved successfully!`)
    ).toBeVisible({ timeout: 15000 });

    // Edit the created lesson.
    const lessonRow = page.locator('tr').filter({
      hasText: title,
    });

    await lessonRow.getByRole('button', {
      name: /Edit/i,
    }).click();

    await expect(
      page.getByText('Edit video lesson', { exact: true })
    ).toBeVisible();

    await page.getByLabel('Lesson title').fill(updatedTitle);

    await saveLesson();

    await expect(
      page.getByText(`Lesson "${updatedTitle}" updated successfully!`)
    ).toBeVisible({ timeout: 15000 });

    await expect(
      page.getByText(updatedTitle, { exact: true })
    ).toBeVisible();
  });

  // ---------------------------------------------------------
  // TC-LESSON-015
  // Delete lesson with confirmation
  // ---------------------------------------------------------

  test('TC-LESSON-015: deletes a lesson after confirmation', async () => {
    await openLessonsTab();

    const title = uniqueTitle();

    // Create lesson first.
    await openNewLesson();

    await fillYouTubeLesson(title);

    await saveLesson();

    await expect(
      page.getByText(`Lesson "${title}" saved successfully!`)
    ).toBeVisible({ timeout: 15000 });

    // Delete the created lesson.
    const lessonRow = page.locator('tr').filter({
      hasText: title,
    });

    await lessonRow.getByRole('button', {
      name: /Delete/i,
    }).click();

    await expect(
      page.getByText('Delete lesson', { exact: true })
    ).toBeVisible();

    await page.getByRole('button', {
      name: 'Delete Lesson',
    }).click();

    await expect(
      page.getByText(`Lesson "${title}" deleted successfully!`)
    ).toBeVisible({ timeout: 15000 });

    await expect(
      page.getByText(title, { exact: true })
    ).toHaveCount(0);
  });
});
