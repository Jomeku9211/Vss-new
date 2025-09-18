import { test, expect } from '@playwright/test';

// Increase timeout for this test
test.setTimeout(300000);

test.describe('Place Orders E2E Test', () => {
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
  });

  test('should place 3 orders with 3-4 products each', async ({ page }) => {

    // Define 3 orders with 3-4 products each using existing stock combinations
    const orders = [
      {
        client: { name: 'ABC Steel Works', email: 'orders@abcsteel.com', phone: '+91-9876543210' },
        products: [
          { product: 'HR Sheet', company: 'NSAIL', grade: 'PRIME', color: 'REG', coating: '70', temper: 'FULL HARD', guardFilm: 'WITHOUT', thickness: '2.5', width: '1000', length: '2000', pieces: '5', rate: '52' },
          { product: 'HR Coil', company: 'JSW', grade: 'SECOND', color: 'BLUE', coating: '80', temper: 'SEMI HARD', guardFilm: 'SKYLINE', thickness: '3.0', width: '1200', length: '1500', pieces: '8', rate: '58' },
          { product: 'CR Sheet', company: 'TATA', grade: 'PRIME', color: 'HITE', coating: '90', temper: 'SOFT', guardFilm: 'HINDUSTAN', thickness: '1.5', width: '800', length: '1000', pieces: '12', rate: '65' },
          { product: 'CR Coil', company: 'AMNS', grade: 'PRIME', color: 'YELLOW', coating: '100', temper: 'EXTRA SOFT', guardFilm: 'ASIA', thickness: '2.0', width: '900', length: '1200', pieces: '6', rate: '70' }
        ]
      },
      {
        client: { name: 'XYZ Metal Corp', email: 'sales@xyzmetal.com', phone: '+91-9876543211' },
        products: [
          { product: 'HR Sheet', company: 'ESSAR', grade: 'SECOND', color: 'DARK GREY', coating: '120', temper: 'DD', guardFilm: 'RANGOLI', thickness: '4.0', width: '1500', length: '3000', pieces: '3', rate: '55' },
          { product: 'HR Coil', company: 'JSW', grade: 'SECOND', color: 'BLUE', coating: '80', temper: 'SEMI HARD', guardFilm: 'SKYLINE', thickness: '3.0', width: '1200', length: '1500', pieces: '10', rate: '60' },
          { product: 'CR Sheet', company: 'TATA', grade: 'PRIME', color: 'HITE', coating: '90', temper: 'SOFT', guardFilm: 'HINDUSTAN', thickness: '1.5', width: '800', length: '1000', pieces: '15', rate: '62' }
        ]
      },
      {
        client: { name: 'DEF Industries', email: 'procurement@defind.com', phone: '+91-9876543212' },
        products: [
          { product: 'CR Coil', company: 'AMNS', grade: 'PRIME', color: 'YELLOW', coating: '100', temper: 'EXTRA SOFT', guardFilm: 'ASIA', thickness: '2.0', width: '900', length: '1200', pieces: '7', rate: '72' },
          { product: 'HR Sheet', company: 'NSAIL', grade: 'PRIME', color: 'REG', coating: '70', temper: 'FULL HARD', guardFilm: 'WITHOUT', thickness: '2.5', width: '1000', length: '2000', pieces: '4', rate: '50' },
          { product: 'HR Coil', company: 'JSW', grade: 'SECOND', color: 'BLUE', coating: '80', temper: 'SEMI HARD', guardFilm: 'SKYLINE', thickness: '3.0', width: '1200', length: '1500', pieces: '9', rate: '57' },
          { product: 'CR Sheet', company: 'TATA', grade: 'PRIME', color: 'HITE', coating: '90', temper: 'SOFT', guardFilm: 'HINDUSTAN', thickness: '1.5', width: '800', length: '1000', pieces: '18', rate: '68' }
        ]
      }
    ];

    // Navigate to Place Order page
    await page.getByRole('link', { name: 'Place Order' }).click();
    await expect(page.getByText('Create New Order')).toBeVisible();

    // Process each order
    for (let orderIndex = 0; orderIndex < orders.length; orderIndex++) {
      const order = orders[orderIndex];
      
      await test.step(`Create Order ${orderIndex + 1}: ${order.client.name}`, async () => {
        // Step 1: Fill client details directly in the form
        await page.fill('input[name="clientName"]', order.client.name);
        await page.fill('input[name="firmName"]', order.client.name + ' Corp');
        await page.fill('input[name="email"]', order.client.email);
        await page.fill('input[name="phone"]', order.client.phone);
        await page.fill('input[name="address"]', '123 Main Street');
        await page.fill('input[name="city"]', 'Mumbai');
        await page.fill('input[name="deliveryDate"]', '2024-12-31');
        
        // Click Next to go to product selection
        await page.getByRole('button', { name: 'Next - Select Product' }).click();
        await page.waitForSelector('text=Product Category Selection');

        // Step 2: Add products
        for (let productIndex = 0; productIndex < order.products.length; productIndex++) {
          const product = order.products[productIndex];
          
          await test.step(`Add Product ${productIndex + 1}: ${product.product}`, async () => {
            // Select product category
            await page.selectOption('select[name="product"]', product.product);
            await page.selectOption('select[name="company"]', product.company);
            await page.selectOption('select[name="grade"]', product.grade);
            await page.selectOption('select[name="color"]', product.color);
            await page.selectOption('select[name="coating"]', product.coating);
            await page.selectOption('select[name="temper"]', product.temper);
            await page.selectOption('select[name="guardFilm"]', product.guardFilm);
            
            // Click Next to go to dimensions
            await page.click('button:has-text("Next - Configure Product")');
            await page.waitForSelector('text=Product Configuration');
            
            // Configure dimensions
            await page.selectOption('select[name="thicknessUnit"]', 'mm');
            await page.fill('input[name="thickness"]', product.thickness);
            await page.selectOption('select[name="widthUnit"]', 'mm');
            await page.fill('input[name="width"]', product.width);
            await page.selectOption('select[name="lengthUnit"]', 'mm');
            await page.fill('input[name="length"]', product.length);
            await page.fill('input[name="pieces"]', product.pieces);
            
            // Wait for stock availability check
            await page.waitForTimeout(2000);
            
            // Enter rate
            await page.fill('input[name="rate"]', product.rate);
            
            // Add to cart
            await page.click('button:has-text("Add With GST")');
            
            // Wait for item to be added to cart
            await page.waitForTimeout(1000);
            
            console.log(`✓ Added product ${productIndex + 1}: ${product.product} - ${product.company} - ${product.grade}`);
            
            // If not the last product, go back to add another
            if (productIndex < order.products.length - 1) {
              await page.click('button:has-text("Add Another Product")');
              await page.waitForSelector('text=Select Product Category');
            }
          });
        }

        // Step 3: Review and submit order
        await page.click('button:has-text("Review Order")');
        await page.waitForSelector('text=Order Review');
        
        // Verify order details
        await expect(page.locator('text=' + order.client.name)).toBeVisible();
        
        // Submit order
        await page.click('button:has-text("Place Order")');
        
        // Wait for success message
        await page.waitForSelector('text=Order placed successfully!', { timeout: 15000 });
        
        console.log(`✓ Order ${orderIndex + 1} placed successfully for ${order.client.name} with ${order.products.length} products`);
        
        // If not the last order, start a new one
        if (orderIndex < orders.length - 1) {
          await page.click('button:has-text("Create Another Order")');
          await page.waitForSelector('text=Select Client');
        }
      });
    }

    // Verify all orders were created
    await test.step('Verify orders in system', async () => {
      await page.click('text=Orders');
      await page.waitForSelector('text=Orders Management');
      
      // Check that we have at least 3 orders
      const orderRows = page.locator('tbody tr');
      const orderCount = await orderRows.count();
      expect(orderCount).toBeGreaterThanOrEqual(3);
      
      console.log(`✓ Total orders in system: ${orderCount}`);
    });
  });
});
