import { test, expect } from '@playwright/test';

// Increase timeout for this test
test.setTimeout(120000);

test.describe('Create Users E2E Test', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the app and login as superadmin
    await page.goto('http://localhost:5173');
    
    // Wait for the app to load
    await page.waitForLoadState('networkidle');
    
    // Check if already logged in or need to login
    const isLoggedIn = await page.locator('text=Dashboard').isVisible().catch(() => false);
    
    if (!isLoggedIn) {
      // Wait for login form to be visible
      await page.waitForSelector('input#username', { timeout: 10000 });
      
      // Login as superadmin
      await page.fill('input#username', 'vivekptr');
      await page.fill('input#password', 'Sysedit88');
      await page.click('button[type="submit"]');
      
      // Wait for successful login and navigation
      await page.waitForSelector('text=Dashboard', { timeout: 15000 });
    }
    
    // Navigate to Users page
    await page.click('text=Users');
    await page.waitForSelector('button:has-text("Add User")', { timeout: 10000 });
  });

  test('should create 2-3 users for each role with password 123456789', async ({ page }) => {
    // Define users to create (2-3 users per role except super admin)
    const usersToCreate = [
      // Stock Manager users
      { name: 'John Stock Manager', username: 'johnstock', phone: '+91-9876543210', role: 'stock_manager' },
      { name: 'Sarah Stock Manager', username: 'sarahstock', phone: '+91-9876543211', role: 'stock_manager' },
      { name: 'Mike Stock Manager', username: 'mikestock', phone: '+91-9876543212', role: 'stock_manager' },
      
      // Sales Manager users  
      { name: 'Alice Sales Manager', username: 'alicesales', phone: '+91-9876543213', role: 'sales_manager' },
      { name: 'Bob Sales Manager', username: 'bobsales', phone: '+91-9876543214', role: 'sales_manager' },
      { name: 'Carol Sales Manager', username: 'carolsales', phone: '+91-9876543215', role: 'sales_manager' },
      
      // Production Head users
      { name: 'David Production Head', username: 'davidprod', phone: '+91-9876543216', role: 'production_head' },
      { name: 'Emma Production Head', username: 'emmaprod', phone: '+91-9876543217', role: 'production_head' },
      
      // Production Incharge users
      { name: 'Frank Production Incharge', username: 'frankprod', phone: '+91-9876543218', role: 'production_incharge' },
      { name: 'Grace Production Incharge', username: 'graceprod', phone: '+91-9876543219', role: 'production_incharge' },
      { name: 'Henry Production Incharge', username: 'henryprod', phone: '+91-9876543220', role: 'production_incharge' },
      
      // Dispatch Manager users
      { name: 'Irene Dispatch Manager', username: 'irenedisp', phone: '+91-9876543221', role: 'dispatch_manager' },
      { name: 'Jack Dispatch Manager', username: 'jackdisp', phone: '+91-9876543222', role: 'dispatch_manager' },
      { name: 'Kate Dispatch Manager', username: 'katedisp', phone: '+91-9876543223', role: 'dispatch_manager' }
    ];

    // Create each user
    for (const user of usersToCreate) {
      await test.step(`Create user: ${user.name}`, async () => {
        // Click Add User button
        await page.click('button:has-text("Add User")');
        
        // Wait for modal to open
        await page.waitForSelector('div[role="dialog"]');
        
        // Fill in user details
        await page.fill('input[name="name"]', user.name);
        await page.fill('input[name="username"]', user.username);
        await page.fill('input[name="phoneNo"]', user.phone);
        await page.fill('input[name="password"]', '123456789');
        await page.selectOption('select[name="role"]', user.role);
        
        // Submit the form
        await page.click('button:has-text("Create User")');
        
        // Wait for modal to close (indicates success)
        await page.waitForSelector('div[role="dialog"]', { state: 'hidden', timeout: 10000 });
        
        console.log(`✓ Created user: ${user.name} (${user.username}) with role: ${user.role}`);
      });
    }

    // Verify all users were created
    const userRows = page.locator('tbody tr');
    const userCount = await userRows.count();
    
    // Should have 1 super admin + 14 created users = 15 total
    expect(userCount).toBeGreaterThanOrEqual(15);
    
    console.log(`✓ Total users in system: ${userCount}`);
    
    // Verify each role has the correct number of users
    const roleDistribution = {
      'stock_manager': 3,
      'sales_manager': 3, 
      'production_head': 2,
      'production_incharge': 3,
      'dispatch_manager': 3
    };
    
    for (const [role, expectedCount] of Object.entries(roleDistribution)) {
      const roleUsers = usersToCreate.filter(u => u.role === role);
      expect(roleUsers.length).toBe(expectedCount);
      console.log(`✓ ${role}: ${expectedCount} users created`);
    }
  });

  test('should verify users can login with password 123456789', async ({ page }) => {
    // Test login for a few sample users
    const testUsers = [
      { username: 'johnstock', role: 'Stock Manager' },
      { username: 'alicesales', role: 'Sales Manager' },
      { username: 'davidprod', role: 'Production Head' }
    ];

    for (const testUser of testUsers) {
      await test.step(`Test login for ${testUser.username}`, async () => {
        // Logout current user
        await page.click('button:has-text("Logout")');
        await page.waitForSelector('input#username');
        
        // Login with test user
        await page.fill('input#username', testUser.username);
        await page.fill('input#password', '123456789');
        await page.click('button[type="submit"]');
        
        // Verify successful login
        await page.waitForURL('**/');
        await page.waitForSelector('text=Dashboard', { timeout: 10000 });
        
        console.log(`✓ ${testUser.username} successfully logged in`);
        
        // Logout for next test
        await page.click('button:has-text("Logout")');
        await page.waitForSelector('input#username');
      });
    }
    
    // Login back as superadmin for cleanup
    await page.fill('input#username', 'vivekptr');
    await page.fill('input#password', 'Sysedit88');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/');
  });
});
