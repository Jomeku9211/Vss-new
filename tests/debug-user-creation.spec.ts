import { test, expect } from '@playwright/test';

test('Debug page content', async ({ page }) => {
  // Listen for console messages
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));
  
  await page.goto('http://localhost:5173');
  
  // Wait longer for the page to load
  await page.waitForTimeout(5000);
  
  // Take a screenshot
  await page.screenshot({ path: 'debug-page.png' });
  
  // Check if the root div has content
  const rootContent = await page.locator('#root').innerHTML().catch(() => '');
  console.log('Root div content:', rootContent);
  
  // Check if there are any script errors
  const scripts = await page.locator('script').count();
  console.log('Number of scripts:', scripts);
  
  // Check what elements are visible
  const title = await page.title();
  console.log('Page title:', title);
  
  // Check for common elements
  const hasLoginForm = await page.locator('input[name="username"]').isVisible().catch(() => false);
  const hasDashboard = await page.locator('text=Dashboard').isVisible().catch(() => false);
  const hasStocks = await page.locator('text=Stocks').isVisible().catch(() => false);
  
  console.log('Has login form:', hasLoginForm);
  console.log('Has dashboard:', hasDashboard);
  console.log('Has stocks:', hasStocks);
  
  // Login first
  if (!hasDashboard) {
    await page.fill('input#username', 'vivekptr');
    await page.fill('input#password', 'Sysedit88');
    await page.click('button[type="submit"]');
    await page.waitForSelector('text=Dashboard', { timeout: 15000 });
  }
  
  // Now check for Users page
  {
    
    const hasUsers = await page.locator('text=Users').isVisible().catch(() => false);
    console.log('Has Users link:', hasUsers);
    
    if (hasUsers) {
      await page.click('text=Users');
      await page.waitForLoadState('networkidle');
      
      // Check what's actually on the users page
      const pageContent = await page.locator('main').innerHTML().catch(() => '');
      console.log('Users page content:', pageContent.slice(0, 500));
      
      const hasAddUser = await page.locator('button:has-text("Add User")').isVisible().catch(() => false);
      console.log('Has Add User button:', hasAddUser);
      
      if (hasAddUser) {
        // Click Add User to see the modal
        await page.click('button:has-text("Add User")');
        await page.waitForSelector('div[role="dialog"]');
        
        // Check if the new roles are available
        const roleOptions = await page.locator('select[name="role"] option').allTextContents();
        console.log('Available roles:', roleOptions);
      }
    }
  }
});
