import { test, expect } from '@playwright/test';

test.describe('Debug Test - Check what actually exists', () => {
  test('should check login page and app elements', async ({ page }) => {
    // Go to the app
    await page.goto('http://localhost:5173');
    
    // Take a screenshot to see what's there
    await page.screenshot({ path: 'debug-login.png' });
    
    // Check if we see login form
    await page.waitForTimeout(2000);
    
    // Check what text is actually visible
    const bodyText = await page.textContent('body');
    console.log('Body text:', bodyText);
    
    // Check if there's a login form
    const loginForm = page.locator('form');
    const formCount = await loginForm.count();
    console.log('Number of forms found:', formCount);
    
    // Check for username field
    const usernameField = page.locator('input[type="text"], input[name="username"], input[placeholder*="username" i]');
    const usernameCount = await usernameField.count();
    console.log('Username fields found:', usernameCount);
    
    // Check for password field
    const passwordField = page.locator('input[type="password"]');
    const passwordCount = await passwordField.count();
    console.log('Password fields found:', passwordCount);
    
    // Check for any buttons
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    console.log('Buttons found:', buttonCount);
    
    for (let i = 0; i < buttonCount; i++) {
      const buttonText = await buttons.nth(i).textContent();
      console.log(`Button ${i}: "${buttonText}"`);
    }
    
    // Try to login if we find the fields
    if (usernameCount > 0 && passwordCount > 0) {
      await usernameField.first().fill('vivekptr');
      await passwordField.first().fill('Sysedit88');
      
      // Look for sign in button
      const signInButton = page.locator('button:has-text("Sign In"), button:has-text("Login"), button:has-text("Submit")');
      const signInCount = await signInButton.count();
      console.log('Sign in buttons found:', signInCount);
      
      if (signInCount > 0) {
        await signInButton.first().click();
        await page.waitForTimeout(3000);
        
        // Take screenshot after login attempt
        await page.screenshot({ path: 'debug-after-login.png' });
        
        // Check what's on the page after login
        const afterLoginText = await page.textContent('body');
        console.log('After login text:', afterLoginText);
        
        // Check for Add Stock button
        const addStockButton = page.locator('button:has-text("Add Stock")');
        const addStockCount = await addStockButton.count();
        console.log('Add Stock buttons found:', addStockCount);
        
        // Check for any modals or forms
        const modals = page.locator('[role="dialog"], .modal, .popup');
        const modalCount = await modals.count();
        console.log('Modals found:', modalCount);
      }
    }
  });
});
