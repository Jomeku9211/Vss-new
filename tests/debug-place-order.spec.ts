import { test, expect } from '@playwright/test';

test('Debug Place Order', async ({ page }) => {
  // Capture console errors
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('CONSOLE ERROR:', msg.text());
    }
  });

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

  console.log('✅ Logged in successfully');

  // Try to go to Place Order
  await page.getByRole('link', { name: 'Place Order' }).click();
  
  // Wait a bit and check what's on the page
  await page.waitForTimeout(3000);
  
  const pageContent = await page.content();
  console.log('Page title:', await page.title());
  console.log('Page URL:', page.url());
  
  // Check if there are any error messages
  const errorElements = await page.locator('[class*="error"], [class*="Error"]').all();
  for (const element of errorElements) {
    console.log('Error element:', await element.textContent());
  }
});
