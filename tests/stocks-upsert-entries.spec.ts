import { test, expect } from '@playwright/test';

const E2E_LOGIN = process.env.E2E_LOGIN || 'vivekptr';
const E2E_PASSWORD = process.env.E2E_PASSWORD || 'Sysedit88';

// Verifies: same 10-field combo sums weight, entries modal shows all entries.
// Runs in real mode: ensure VITE_AUTH_TEST_MODE=real

test('stocks upsert sums weight and entries modal shows history', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Sign in to continue')).toBeVisible();
  await page.getByLabel('Username').fill(E2E_LOGIN);
  await page.getByLabel('Password').fill(E2E_PASSWORD);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.waitForURL('**/app', { timeout: 15000 });
  await expect(page.getByText('Stock Management')).toBeVisible();

  // Add a specific combination twice with different weights
  const combo = {
    product: 'GPC',
    company: 'JSW',
    grade: 'PRIME',
    color: 'BLUE',
    coating: '70',
    temper: 'FULL HARD',
    guardFilm: 'WITHOUT',
    thickness: '0.500',
    width: '1000',
    length: '12',
  } as const;

  async function addWithWeight(w: number) {
    await page.getByRole('button', { name: 'Add Stock' }).click();
    const modal = page.getByRole('dialog', { name: 'Create Stock' });
    await expect(modal).toBeVisible();

    await page.selectOption('select[name="product"]', { label: combo.product });
    await page.waitForSelector('select[name="grade"]:not([disabled])');
    await page.selectOption('select[name="company"]', { label: combo.company });
    await page.selectOption('select[name="grade"]', { label: combo.grade });
    await page.selectOption('select[name="color"]', { label: combo.color });
    await page.selectOption('select[name="coating"]', { label: combo.coating });
    await page.selectOption('select[name="temper"]', { label: combo.temper });
    await page.selectOption('select[name="guardFilm"]', { label: combo.guardFilm });

  await page.getByPlaceholder('Thickness').fill(combo.thickness);
  await page.locator('input[name="width"]').fill(combo.width);
  await page.locator('input[name="length"]').fill(combo.length);
  await page.locator('input[name="weight"]').fill(String(w));

    await page.getByRole('button', { name: 'Create Stock' }).click();
  }

  // Compute productKey same as app (uppercase; thickness 3dp; width/length integers)
  const productKey = [
    combo.product,
    combo.company,
    combo.grade,
    combo.color,
    combo.coating,
    combo.temper,
    combo.guardFilm,
    Number(combo.thickness).toFixed(3),
    String(Math.round(Number(combo.width))),
    String(Math.round(Number(combo.length)))
  ].join('|').toUpperCase();

  const table = page.locator('table');
  await expect(table).toBeVisible();
  const targetRow = table.locator(`tbody tr[data-product-key="${productKey}"]`);
  const existsBefore = await targetRow.count();
  let baselineWeight = 0;
  if (existsBefore > 0) {
    const baselineText = await targetRow.locator('td').nth(10).innerText();
    baselineWeight = parseInt(baselineText);
  }

  // First add (+100)
  await addWithWeight(100);
  await expect(targetRow).toHaveCount(1, { timeout: 10000 });
  await expect(targetRow.locator('td').nth(10)).toContainText(`${baselineWeight + 100}`);

  // Second add (same combo) with different weight
  await addWithWeight(25);

  // The same row should reflect summed weight (baseline + 125)
  await expect(targetRow).toHaveCount(1, { timeout: 10000 });
  await expect(targetRow.locator('td').nth(10)).toContainText(`${baselineWeight + 125}`);

  // Click the row to open entries modal and verify two entries
  await targetRow.click();
  const modal = page.getByRole('dialog', { name: 'Stock Entries' });
  await expect(modal).toBeVisible();
  const items = modal.locator('li');
  await expect(items).toHaveCount(2, { timeout: 5000 }).catch(async () => {
    // If there were prior entries, the count will be > 2; ensure at least 2
    const cnt = await items.count();
    expect(cnt).toBeGreaterThanOrEqual(2);
  });
  // Top two should correspond to our adds
  await expect(items.nth(0)).toContainText('+25');
  await expect(items.nth(1)).toContainText('+100');
});
