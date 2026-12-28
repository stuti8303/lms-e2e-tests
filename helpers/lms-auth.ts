import { expect, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

function loadEnvOnce() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf-8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvOnce();

export const LMS_TENANT = process.env.LMS_TENANT || 'wfm-experts';

export function lmsSetupUrl(subPath: string): string {
  return `/${LMS_TENANT}/dashboard/setup/lms-setup/${subPath}`;
}

export function lmsLearningUrl(subPath: string): string {
  return `/${LMS_TENANT}/dashboard/lms/learning/${subPath}`;
}

export function dashboardUrl(): string {
  return `/${LMS_TENANT}/dashboard`;
}

export async function attachDuePopupHandler(page: Page): Promise<void> {
  await page.addLocatorHandler(
    page.locator('app-lms-due-popup dialog[open]'),
    async () => {
      await page.locator('app-lms-due-popup').getByRole('button', { name: 'Later' }).click();
    }
  );
}

export async function loginAsAdmin(page: Page): Promise<void> {
  const email = process.env.LMS_ADMIN_EMAIL || 'utkarsh.shukla@wfmexperts.com';
  const password = process.env.LMS_ADMIN_PASSWORD || '123';

  await attachDuePopupHandler(page);
  await page.goto(`/${LMS_TENANT}/login`);
  await page.getByPlaceholder('Email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page).not.toHaveURL(new RegExp(`/${LMS_TENANT}/login`), { timeout: 15000 });
}

export async function loginAsUser(page: Page, email: string, password: string): Promise<void> {
  await attachDuePopupHandler(page);
  await page.goto(`/${LMS_TENANT}/login`);
  await page.getByPlaceholder('Email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page).not.toHaveURL(new RegExp(`/${LMS_TENANT}/login`), { timeout: 15000 });
}
