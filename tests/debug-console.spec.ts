import { test, expect } from '@playwright/test';

test.describe('Debug Console Errors', () => {
  test('should check for console errors after login', async ({ page }) => {
    // Listen to console messages
    const consoleMessages: string[] = [];
    page.on('console', msg => {
      consoleMessages.push(`${msg.type()}: ${msg.text()}`);
    });
    
    // Listen to page errors
    const pageErrors: string[] = [];
    page.on('pageerror', error => {
      pageErrors.push(`Page error: ${error.message}`);
    });
    
    // Go to the app
    await page.goto('http://localhost:5173');
    
    // Login
    await page.fill('input[type="text"]', 'vivekptr');
    await page.fill('input[type="password"]', 'Sysedit88');
    await page.click('button:has-text("Sign In")');
    
    // Wait for navigation and any errors
    await page.waitForTimeout(5000);
    
    // Log all console messages
    console.log('Console messages:');
    consoleMessages.forEach(msg => console.log(msg));
    
    // Log page errors
    console.log('Page errors:');
    pageErrors.forEach(error => console.log(error));
    
    // Take screenshot
    await page.screenshot({ path: 'debug-console-errors.png' });
    
    // Check current URL
    console.log('Current URL:', page.url());
    
    // Check if we're on the right page
    if (page.url().includes('/app')) {
      console.log('Successfully navigated to /app');
      
      // Check for any visible content
      const visibleText = await page.textContent('body');
      console.log('Visible text on /app:', visibleText);
      
      // Check for specific elements
      const addStockButton = page.locator('button:has-text("Add Stock")');
      const addStockExists = await addStockButton.count() > 0;
      console.log('Add Stock button exists:', addStockExists);
      
      const stockManagement = page.locator('text=Stock Management');
      const stockManagementExists = await stockManagement.count() > 0;
      console.log('Stock Management text exists:', stockManagementExists);
      
      // Check for any error messages
      const errorMessages = page.locator('[class*="error"], [class*="Error"], .error-message');
      const errorCount = await errorMessages.count();
      console.log('Error elements found:', errorCount);
      
      for (let i = 0; i < errorCount; i++) {
        const errorText = await errorMessages.nth(i).textContent();
        console.log(`Error ${i}: ${errorText}`);
      }
    } else {
      console.log('Failed to navigate to /app, current URL:', page.url());
    }
  });
});
