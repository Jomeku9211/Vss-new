import { test, expect } from '@playwright/test';

test('Quick Order Test', async ({ page }) => {
  // Login
  await page.goto('http://localhost:5173');
  await page.waitForLoadState('networkidle');
  
  const isLoggedIn = await page.locator('text=Dashboard').isVisible().catch(() => false);
  
  if (!isLoggedIn) {
    await page.waitForSelector('input#username', { timeout: 5000 });
    await page.fill('input#username', 'vivekptr');
    await page.fill('input#password', 'Sysedit88');
    await page.click('button[type="submit"]');
    await page.waitForSelector('text=Dashboard', { timeout: 10000 });
  }

  // Go to Place Order
  await page.getByRole('link', { name: 'Place Order' }).click();
  await expect(page.getByText('Create New Order')).toBeVisible();

  // Fill client details
  await page.fill('input[name="clientName"]', 'Test Client');
  await page.fill('input[name="firmName"]', 'Test Corp');
  await page.fill('input[name="email"]', 'test@test.com');
  await page.fill('input[name="phone"]', '1234567890');
  await page.fill('input[name="address"]', '123 Test St');
  await page.fill('input[name="city"]', 'Mumbai');
  await page.fill('input[name="deliveryDate"]', '2024-12-31');

  // Click Next
  await page.getByRole('button', { name: 'Next - Select Product' }).click();
  await page.waitForSelector('text=Product Category Selection');

  console.log('✅ Successfully navigated to product selection!');
});