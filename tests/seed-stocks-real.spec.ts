import { test, expect } from '@playwright/test';

test.describe('Seed stocks (real)', () => {
  test('wipe and seed, verify 6 products and entries with batches', async ({ page }) => {
    // Login first
    await page.goto('/');
    await expect(page.getByText('Sign in to continue')).toBeVisible();
    await page.getByLabel('Username').fill('vivekptr');
    await page.getByLabel('Password').fill('Sysedit88');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('**/app', { timeout: 20000 });

    // Go to dev seed page (dev-only route)
    await page.goto('/__seed_stocks');
    await expect(page.getByText('Dev: Wipe & Seed Stocks')).toBeVisible();

    // Wipe
    await page.getByRole('button', { name: 'Wipe All Stocks' }).click();
    // We don't have a direct status; give Firestore time, then proceed to seed
    await page.waitForTimeout(1500);

    // Seed
    await page.getByRole('button', { name: 'Seed 6 products • 20 entries' }).click();
    await expect(page.getByText('Seed complete.')).toBeVisible({ timeout: 30000 });

    // Verify in app
    await page.goto('/app');
    await expect(page.getByText('Stock Management')).toBeVisible();

    // Expect 6 rows (one per productKey). Find table rows under tbody
    const rows = page.locator('tbody tr');
    await expect(rows).toHaveCount(6);

    // Open first row entries modal and assert a Batch appears
    await rows.first().click();
    await expect(page.getByText('Stock Entries')).toBeVisible();
    await expect(page.getByText('Batch', { exact: false })).toBeVisible();
  });
});
