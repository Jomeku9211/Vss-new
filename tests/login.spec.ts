import { test, expect } from '@playwright/test';

test.describe('Login flow (vivekptr)', () => {
  test('should log in and redirect to /app', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Sign in to continue')).toBeVisible();
    await page.getByLabel('Username').fill('vivekptr');
  await page.getByLabel('Password').fill('Sysedit88');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('**/app', { timeout: 15000 });
    await expect(page).toHaveURL(/\/app$/);
    // small smoke check
    await expect(page.getByText('Stock Management')).toBeVisible();
  });
});
