import { test, expect } from '@playwright/test';

const E2E_LOGIN = process.env.E2E_LOGIN || 'vivekptr';
const E2E_PASSWORD = process.env.E2E_PASSWORD || 'Sysedit88';

test.describe('Users management (real)', () => {
  test('create three users then delete them', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Sign in to continue')).toBeVisible();
    await page.getByLabel('Username').fill(E2E_LOGIN);
    await page.getByLabel('Password').fill(E2E_PASSWORD);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('**/app', { timeout: 15000 });

    // Navigate to Users page
    await page.getByRole('link', { name: 'Users' }).click();
    await expect(page).toHaveURL(/\/users$/);
    await expect(page.getByText('User Management')).toBeVisible();

    const roles = ['Admin', 'StockManager', 'Sales Representative'];
    const baseNames = ['Alice Alpha', 'Bob Beta', 'Charlie Gamma'];

    for (let i = 0; i < baseNames.length; i++) {
      await page.getByRole('button', { name: 'Add User' }).click();
      const modal = page.getByRole('dialog', { name: 'Add New User' });
      await expect(modal).toBeVisible();

  await page.getByPlaceholder('John Doe').fill(baseNames[i]);
  const uname = baseNames[i].split(' ')[0].toLowerCase();
  await page.getByPlaceholder('username').fill(uname);
  await page.getByPlaceholder('+1 (555) 123-4567').fill('+1 555 0101');
  await page.selectOption('select[name="role"]', { label: roles[i] });

      await page.getByRole('button', { name: 'Create User' }).click();
      await expect(page.getByText(`/${uname}`)).toBeVisible();
    }

    // Cleanup: delete the created users
    for (const uname of ['alice', 'bob', 'charlie']) {
      const card = page.locator(`text=/${uname}`).first();
      await expect(card).toBeVisible();
      const parentCard = card.locator('ancestor=div').first();
      await parentCard.getByRole('button', { name: 'More actions' }).click();
      await parentCard.getByRole('button', { name: 'Delete' }).click();
    }
  });
});
