import { test, expect } from '@playwright/test';

test.describe('Users management', () => {
  test('create multiple users with same password and then remove them', async ({ page }) => {
    // Login as superadmin in mock mode
    await page.goto('/');
    await page.getByLabel('Username').fill('vivekptr');
  await page.getByLabel('Password').fill('Sysedit88');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('**/app');

    // Navigate to Users (only visible to admin/superadmin)
    await page.getByRole('link', { name: 'Users' }).click();
    await expect(page).toHaveURL(/\/users$/);
    await expect(page.getByText('User Management')).toBeVisible();

    // Create users
    const roles = ['Admin', 'StockManager', 'Sales Representative'];
    const baseNames = ['Alice Alpha', 'Bob Beta', 'Charlie Gamma'];
    for (let i = 0; i < baseNames.length; i++) {
      await page.getByRole('button', { name: 'Add User' }).click();
      const modal = page.getByRole('dialog', { name: 'Add New User' });
      await expect(modal).toBeVisible();

      await page.getByLabel('Full Name').fill(baseNames[i]);
      const uname = baseNames[i].split(' ')[0].toLowerCase();
      await page.getByLabel('Username').fill(uname);
      await page.getByLabel('Phone Number').fill('+1 555 0101');
      await page.getByLabel('Role').selectOption(roles[i]);

      await page.getByRole('button', { name: 'Create User' }).click();
      // Expect a new card with username slug
      await expect(page.getByText(`/${uname}`)).toBeVisible();
    }

    // Remove the created users (by usernames)
    for (const uname of ['alice', 'bob', 'charlie']) {
  const card = page.locator('text=/' + uname + '').first();
  await expect(card).toBeVisible();
  // Open menu on this card by finding the nearest More actions button
  const parentCard = card.locator('ancestor=div').first();
  await parentCard.getByRole('button', { name: 'More actions' }).click();
  await parentCard.getByRole('button', { name: 'Delete' }).click();
    }
  });
});
