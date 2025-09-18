import { test, expect } from '@playwright/test';

test('Debug Place Order Content', async ({ page }) => {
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
  await page.waitForTimeout(5000);
  
  // Check what text is actually on the page
  const allText = await page.locator('body').textContent();
  console.log('All text on page:', allText);
  
  // Check for specific elements
  const headings = await page.locator('h1, h2, h3').all();
  for (const heading of headings) {
    console.log('Heading:', await heading.textContent());
  }
  
  // Check for buttons
  const buttons = await page.locator('button').all();
  for (const button of buttons) {
    console.log('Button:', await button.textContent());
  }
});
