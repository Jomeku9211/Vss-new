import { test, expect } from '@playwright/test';

const E2E_LOGIN = process.env.E2E_LOGIN || 'vivekptr';
const E2E_PASSWORD = process.env.E2E_PASSWORD || 'Sysedit88';

test.describe('Add Stocks flow', () => {
  test('should add 20 stocks and show them in the table', async ({ page }) => {
    // Login (mock mode super admin)
    await page.goto('/');
    await expect(page.getByText('Sign in to continue')).toBeVisible();
  await page.getByLabel('Username').fill(E2E_LOGIN);
  await page.getByLabel('Password').fill(E2E_PASSWORD);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('**/app', { timeout: 15000 });
    await expect(page.getByText('Stock Management')).toBeVisible();

    // Baseline count
    const table = page.locator('table');
    await expect(table).toBeVisible();
    const rows = table.locator('tbody tr');
    const initialCount = await rows.count();

  const products = ['GPC', 'GPS', 'Acce', 'GC Coil', 'HR', 'CR', 'Color Coil', 'Profile Sheet', 'GP Coil', 'CP Sheet', 'GC Sheet', 'HR Sheet', 'HR Coil', 'CR Sheet', 'CR Coil'] as const;
  const companies = ['NSAIL', 'JSW', 'Manoj', 'AMNS', 'TATA', 'ESSAR', 'SAIL', 'ASIAN'] as const;
  const grades = ['PRIME', 'SECOND', 'DEFECTIVE', 'TEST'] as const;
  const colors = ['REG','SP','TL','BLUE','HITE','SECO RED','BRICK RED','YELLOW','DARK GREY','LiGHT GREAY','ENVIR GREEN','ROAL BLUE'] as const;
  const coatings = ['70', '80', '90', '100', '120', '150', '180'] as const;
  const tempers = ['FULL HARD', 'SEMI HARD', 'SOFT', 'EXTRA SOFT', 'DD', 'EDD', '2062', '1079'] as const;
  const guardFilms = ['WITHOUT', 'SKYLINE', 'HINDUSTAN', 'ASIA', 'RANGOLI'] as const;

  for (let i = 0; i < 20; i++) {
      await page.getByRole('button', { name: 'Add Stock' }).click();
  // Wait for modal (unique heading)
  const modal = page.getByRole('dialog', { name: 'Create Stock' });
  await expect(modal).toBeVisible();

      // Fill selects by name attributes
  await page.selectOption('select[name="product"]', { label: products[i % products.length] });
      // grade is disabled until product is selected; give it a moment
      await page.waitForSelector('select[name="grade"]:not([disabled])');
  await page.selectOption('select[name="company"]', { label: companies[i % companies.length] });
  await page.selectOption('select[name="grade"]', { label: grades[i % grades.length] });
  await page.selectOption('select[name="color"]', { label: colors[i % colors.length] });
  await page.selectOption('select[name="coating"]', { label: coatings[i % coatings.length] });
  await page.selectOption('select[name="temper"]', { label: tempers[i % tempers.length] });
  await page.selectOption('select[name="guardFilm"]', { label: guardFilms[i % guardFilms.length] });

      // Fill numeric inputs using placeholders
      await page.getByPlaceholder('Thickness').fill((0.4 + (i % 5) * 0.1).toFixed(2));
      await page.getByPlaceholder('Width').fill((900 + (i % 4) * 50).toString());
      await page.getByPlaceholder('Length').fill((10 + (i % 5)).toString());
      await page.getByPlaceholder('Weight').fill((50 + i).toString());

      await page.getByRole('button', { name: 'Create Stock' }).click();
      // Wait for table to reflect the new row
  await expect(rows).toHaveCount(initialCount + i + 1, { timeout: 8000 });
      // If modal is still visible for any reason, close it via Cancel
      if (await modal.isVisible()) {
        await page.getByRole('button', { name: 'Cancel' }).click();
        await expect(modal).toBeHidden({ timeout: 2000 });
      }
    }

    // Verify count increased by 20
    const finalCount = await rows.count();
    expect(finalCount).toBe(initialCount + 20);
  });

  test('should delete 3 newly added stocks from the table', async ({ page }) => {
    // Login (mock mode super admin)
    await page.goto('/');
    await expect(page.getByText('Sign in to continue')).toBeVisible();
  await page.getByLabel('Username').fill(E2E_LOGIN);
  await page.getByLabel('Password').fill(E2E_PASSWORD);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('**/app', { timeout: 15000 });
    await expect(page.getByText('Stock Management')).toBeVisible();

    const table = page.locator('table');
    await expect(table).toBeVisible();
    const rows = table.locator('tbody tr');
    const initialCount = await rows.count();

    // Add 5 stocks
  const products = ['GPC', 'GPS', 'Acce', 'GC Coil', 'HR', 'CR', 'Color Coil', 'Profile Sheet', 'GP Coil', 'CP Sheet', 'GC Sheet', 'HR Sheet', 'HR Coil', 'CR Sheet', 'CR Coil'] as const;
  const companies = ['NSAIL', 'JSW', 'Manoj', 'AMNS', 'TATA', 'ESSAR', 'SAIL', 'ASIAN'] as const;
  const grades = ['PRIME', 'SECOND', 'DEFECTIVE', 'TEST'] as const;
  const colors = ['REG','SP','TL','BLUE','HITE','SECO RED','BRICK RED','YELLOW','DARK GREY','LiGHT GREAY','ENVIR GREEN','ROAL BLUE'] as const;
  const coatings = ['70', '80', '90', '100', '120', '150', '180'] as const;
  const tempers = ['FULL HARD', 'SEMI HARD', 'SOFT', 'EXTRA SOFT', 'DD', 'EDD', '2062', '1079'] as const;
  const guardFilms = ['WITHOUT', 'SKYLINE', 'HINDUSTAN', 'ASIA', 'RANGOLI'] as const;

    for (let i = 0; i < 5; i++) {
      await page.getByRole('button', { name: 'Add Stock' }).click();
      const modal = page.getByRole('dialog', { name: 'Create Stock' });
      await expect(modal).toBeVisible();

      await page.selectOption('select[name="product"]', { label: products[i % products.length] });
      await page.waitForSelector('select[name="grade"]:not([disabled])');
      await page.selectOption('select[name="company"]', { label: companies[i % companies.length] });
      await page.selectOption('select[name="grade"]', { label: grades[i % grades.length] });
      await page.selectOption('select[name="color"]', { label: colors[i % colors.length] });
      await page.selectOption('select[name="coating"]', { label: coatings[i % coatings.length] });
      await page.selectOption('select[name="temper"]', { label: tempers[i % tempers.length] });
      await page.selectOption('select[name="guardFilm"]', { label: guardFilms[i % guardFilms.length] });

      await page.getByPlaceholder('Thickness').fill((0.5 + (i % 3) * 0.1).toFixed(2));
      await page.getByPlaceholder('Width').fill((900 + (i % 4) * 50).toString());
      await page.getByPlaceholder('Length').fill((10 + (i % 5)).toString());
      await page.getByPlaceholder('Weight').fill((60 + i).toString());

      await page.getByRole('button', { name: 'Create Stock' }).click();
      await expect(rows).toHaveCount(initialCount + i + 1, { timeout: 8000 });
    }

    const countAfterAdd = await rows.count();
    expect(countAfterAdd).toBe(initialCount + 5);

    // Delete the last 3 rows (newly added entries are appended)
    for (let d = 0; d < 3; d++) {
      const currentCount = await rows.count();
      // delete button within last row
      const lastRow = rows.nth(currentCount - 1);
      await lastRow.locator('[title="Delete"]').click();
      await expect(rows).toHaveCount(currentCount - 1, { timeout: 5000 });
    }

    const finalCount = await rows.count();
    expect(finalCount).toBe(initialCount + 2);
  });
});
