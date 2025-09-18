import { test, expect } from '@playwright/test';

const E2E_LOGIN = process.env.E2E_LOGIN || 'vivekptr';
const E2E_PASSWORD = process.env.E2E_PASSWORD || 'Sysedit88';

test.describe('Real User E2E Testing', () => {
  test.beforeEach(async ({ page }) => {
    // Login like a real user
    await page.goto('http://localhost:5173');
    await expect(page.getByText('Sign in to continue')).toBeVisible();
    await page.getByLabel('Username').fill(E2E_LOGIN);
    await page.getByLabel('Password').fill(E2E_PASSWORD);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('**/app', { timeout: 15000 });
    await expect(page.getByText('Stock Management')).toBeVisible();
  });

  test('should add 20 different product combinations with 200,000+ kg each', async ({ page }) => {
    // Add 20 different product combinations with high weights (200,000+ kg each)
    const stocks = [
      {
        product: 'HR Sheet',
        company: 'NSAIL',
        grade: 'PRIME',
        color: 'REG',
        coating: '70',
        temper: 'FULL HARD',
        guardFilm: 'WITHOUT',
        thickness: '2.5',
        width: '1000',
        length: '2000',
        weight: '250000'
      },
      {
        product: 'HR Coil',
        company: 'JSW',
        grade: 'SECOND',
        color: 'BLUE',
        coating: '80',
        temper: 'SEMI HARD',
        guardFilm: 'SKYLINE',
        thickness: '3.0',
        width: '1200',
        length: '1500',
        weight: '300000'
      },
      {
        product: 'CR Sheet',
        company: 'TATA',
        grade: 'PRIME',
        color: 'HITE',
        coating: '90',
        temper: 'SOFT',
        guardFilm: 'HINDUSTAN',
        thickness: '1.5',
        width: '800',
        length: '1000',
        weight: '220000'
      },
      {
        product: 'CR Coil',
        company: 'AMNS',
        grade: 'PRIME',
        color: 'YELLOW',
        coating: '100',
        temper: 'EXTRA SOFT',
        guardFilm: 'ASIA',
        thickness: '2.0',
        width: '900',
        length: '1200',
        weight: '280000'
      },
      {
        product: 'HR Sheet',
        company: 'ESSAR',
        grade: 'SECOND',
        color: 'DARK GREY',
        coating: '120',
        temper: 'DD',
        guardFilm: 'RANGOLI',
        thickness: '4.0',
        width: '1500',
        length: '3000',
        weight: '350000'
      },
      {
        product: 'HR Coil',
        company: 'SAIL',
        grade: 'PRIME',
        color: 'BRICK RED',
        coating: '150',
        temper: 'EDD',
        guardFilm: 'WITHOUT',
        thickness: '2.8',
        width: '1100',
        length: '1800',
        weight: '320000'
      },
      {
        product: 'GC Sheet',
        company: 'ASIAN',
        grade: 'TEST',
        color: 'ENVIR GREEN',
        coating: '180',
        temper: '2062',
        guardFilm: 'SKYLINE',
        thickness: '1.2',
        width: '700',
        length: '900',
        weight: '210000'
      },
      {
        product: 'GC Coil',
        company: 'TATA',
        grade: 'DEFECTIVE',
        color: 'ROAL BLUE',
        coating: '70',
        temper: '1079',
        guardFilm: 'HINDUSTAN',
        thickness: '3.5',
        width: '1300',
        length: '2500',
        weight: '380000'
      },
      {
        product: 'GP Coil',
        company: 'JSW',
        grade: 'PRIME',
        color: 'LiGHT GREAY',
        coating: '80',
        temper: 'FULL HARD',
        guardFilm: 'ASIA',
        thickness: '1.8',
        width: '850',
        length: '1100',
        weight: '240000'
      },
      {
        product: 'GP Coil',
        company: 'TATA',
        grade: 'SECOND',
        color: 'SECO RED',
        coating: '90',
        temper: 'SEMI HARD',
        guardFilm: 'RANGOLI',
        thickness: '2.2',
        width: '950',
        length: '1400',
        weight: '260000'
      },
      {
        product: 'Color Coil',
        company: 'AMNS',
        grade: 'PRIME',
        color: 'REG',
        coating: '100',
        temper: 'SOFT',
        guardFilm: 'WITHOUT',
        thickness: '2.0',
        width: '1000',
        length: '2000',
        weight: '290000'
      },
      {
        product: 'Profile Sheet',
        company: 'ESSAR',
        grade: 'PRIME',
        color: 'BLUE',
        coating: '120',
        temper: 'EXTRA SOFT',
        guardFilm: 'SKYLINE',
        thickness: '1.6',
        width: '750',
        length: '950',
        weight: '230000'
      },
      {
        product: 'CP Sheet',
        company: 'SAIL',
        grade: 'TEST',
        color: 'HITE',
        coating: '150',
        temper: 'DD',
        guardFilm: 'HINDUSTAN',
        thickness: '2.6',
        width: '1050',
        length: '1600',
        weight: '270000'
      },
      {
        product: 'CP Coil',
        company: 'ASIAN',
        grade: 'SECOND',
        color: 'YELLOW',
        coating: '180',
        temper: 'EDD',
        guardFilm: 'ASIA',
        thickness: '1.4',
        width: '800',
        length: '1000',
        weight: '250000'
      },
      {
        product: 'GPC',
        company: 'JSW',
        grade: 'PRIME',
        color: 'DARK GREY',
        coating: '70',
        temper: '2062',
        guardFilm: 'RANGOLI',
        thickness: '3.2',
        width: '1200',
        length: '2200',
        weight: '310000'
      },
      {
        product: 'GPS',
        company: 'TATA',
        grade: 'DEFECTIVE',
        color: 'BRICK RED',
        coating: '80',
        temper: '1079',
        guardFilm: 'WITHOUT',
        thickness: '1.0',
        width: '600',
        length: '800',
        weight: '200000'
      },
      {
        product: 'Acce',
        company: 'NSAIL',
        grade: 'PRIME',
        color: 'ENVIR GREEN',
        coating: '90',
        temper: 'FULL HARD',
        guardFilm: 'SKYLINE',
        thickness: '2.4',
        width: '1000',
        length: '1500',
        weight: '280000'
      },
      {
        product: 'HR Sheet',
        company: 'AMNS',
        grade: 'SECOND',
        color: 'ROAL BLUE',
        coating: '100',
        temper: 'SEMI HARD',
        guardFilm: 'HINDUSTAN',
        thickness: '1.7',
        width: '900',
        length: '1200',
        weight: '240000'
      },
      {
        product: 'CR Sheet',
        company: 'ESSAR',
        grade: 'TEST',
        color: 'LiGHT GREAY',
        coating: '120',
        temper: 'SOFT',
        guardFilm: 'ASIA',
        thickness: '2.9',
        width: '1100',
        length: '1900',
        weight: '320000'
      },
      {
        product: 'HR Coil',
        company: 'SAIL',
        grade: 'PRIME',
        color: 'SECO RED',
        coating: '150',
        temper: 'EXTRA SOFT',
        guardFilm: 'RANGOLI',
        thickness: '3.8',
        width: '1400',
        length: '2800',
        weight: '400000'
      }
    ];

    for (const stock of stocks) {
      // Click Add Stock button
      await page.getByRole('button', { name: 'Add Stock' }).click();
      
      // Fill in the form like a real user
      await page.selectOption('select[name="product"]', stock.product);
      await page.selectOption('select[name="company"]', stock.company);
      await page.selectOption('select[name="grade"]', stock.grade);
      await page.selectOption('select[name="color"]', stock.color);
      await page.selectOption('select[name="coating"]', stock.coating);
      await page.selectOption('select[name="temper"]', stock.temper);
      await page.selectOption('select[name="guardFilm"]', stock.guardFilm);
      await page.getByPlaceholder('Thickness').fill(stock.thickness);
      await page.getByPlaceholder('Width').fill(stock.width);
      await page.getByPlaceholder('Length').fill(stock.length);
      await page.getByPlaceholder('Weight').fill(stock.weight);
      
      // Submit the form (the button inside the modal)
      await page.getByRole('button', { name: 'Create Stock' }).click();
      
      // Wait for success message
      await expect(page.getByText('Stock added successfully!')).toBeVisible({ timeout: 10000 });
      
      // Close the modal
      await page.getByRole('button', { name: 'Close' }).click();
    }

    // Verify stocks were added
    const rows = page.locator('tbody tr');
    await expect(rows).toHaveCount(20);
    
    // Verify each stock has 200,000+ kg
    for (let i = 0; i < 20; i++) {
      const row = rows.nth(i);
      const weightCell = row.locator('td').nth(8); // Total Weight column
      const weightText = await weightCell.textContent();
      const weight = parseFloat(weightText?.replace(' Kg', '') || '0');
      expect(weight).toBeGreaterThanOrEqual(200000); // Each stock should have at least 200,000kg
      console.log(`Stock ${i + 1}: ${weight} kg`);
    }
    
    console.log('✅ Successfully added 20 different product combinations with 200,000+ kg each');
  });

  test('should create orders like a real user', async ({ page }) => {
    // First add some stocks
    await test.step('Add stocks', async () => {
      const stocks = [
        { product: 'HR Sheet', company: 'NSAIL', grade: 'PRIME', color: 'REG', coating: '70', temper: 'FULL HARD', guardFilm: 'WITHOUT', thickness: '2.5', width: '1000', length: '2000', weight: '500' },
        { product: 'HR Coil', company: 'JSW', grade: 'SECOND', color: 'BLUE', coating: '80', temper: 'SEMI HARD', guardFilm: 'SKYLINE', thickness: '3.0', width: '1200', length: '1500', weight: '750' },
        { product: 'CR Sheet', company: 'TATA', grade: 'PRIME', color: 'HITE', coating: '90', temper: 'SOFT', guardFilm: 'HINDUSTAN', thickness: '1.5', width: '800', length: '1000', weight: '300' }
      ];

      for (const stock of stocks) {
        await page.getByRole('button', { name: 'Create Stock' }).click();
        await page.selectOption('select[name="product"]', stock.product);
        await page.selectOption('select[name="company"]', stock.company);
        await page.selectOption('select[name="grade"]', stock.grade);
        await page.selectOption('select[name="color"]', stock.color);
        await page.selectOption('select[name="coating"]', stock.coating);
        await page.selectOption('select[name="temper"]', stock.temper);
        await page.selectOption('select[name="guardFilm"]', stock.guardFilm);
        await page.getByPlaceholder('Thickness').fill(stock.thickness);
        await page.getByPlaceholder('Width').fill(stock.width);
        await page.getByPlaceholder('Length').fill(stock.length);
        await page.getByPlaceholder('Weight').fill(stock.weight);
        await page.getByRole('button', { name: 'Create Stock' }).click();
        await expect(page.getByText('Stock added successfully!')).toBeVisible({ timeout: 10000 });
        await page.getByRole('button', { name: 'Close' }).click();
      }
    });

    // Now create orders
    await test.step('Create Order 1: ABC Steel Corp', async () => {
      // Navigate to Place Order
      await page.getByRole('link', { name: 'Place Order' }).click();
      await expect(page.getByText('Client Selection')).toBeVisible();

      // Create new client
      await page.getByRole('button', { name: 'Create New Client' }).click();
      await page.getByPlaceholder('John Doe').fill('ABC Steel Corp');
      await page.getByPlaceholder('john@example.com').fill('orders@abcsteel.com');
      await page.getByPlaceholder('+1 (555) 123-4567').fill('+91-9876543210');
      await page.getByRole('button', { name: 'Create Client' }).click();

      // Go to product selection
      await page.getByRole('button', { name: 'Next - Select Product' }).click();
      await expect(page.getByText('Product Category Selection')).toBeVisible();

      // Select HR Sheet
      await page.getByRole('button', { name: 'HR SHEET' }).click();
      await page.selectOption('select[name="company"]', 'NSAIL');
      await page.selectOption('select[name="grade"]', 'PRIME');
      await page.selectOption('select[name="color"]', 'REG');
      await page.selectOption('select[name="coating"]', '70');
      await page.selectOption('select[name="temper"]', 'FULL HARD');
      await page.selectOption('select[name="guardFilm"]', 'WITHOUT');
      await page.getByRole('button', { name: 'Next - Configure Product' }).click();

      // Configure product
      await expect(page.getByText('Product Configuration')).toBeVisible();
      await page.getByPlaceholder('Thickness').fill('2.5');
      await page.getByPlaceholder('Width').fill('1000');
      await page.getByPlaceholder('Length').fill('2000');
      await page.getByPlaceholder('Pieces').fill('10');
      await page.waitForTimeout(1000); // Wait for stock availability check
      await page.getByPlaceholder('Rate per kg').fill('50');
      await page.getByRole('button', { name: 'Add With GST' }).click();

      // Review and submit order
      await page.getByRole('button', { name: 'Next - Review Order' }).click();
      await expect(page.getByText('Order Review')).toBeVisible();
      await page.getByRole('button', { name: 'Submit Order' }).click();
      await expect(page.getByText('Order submitted successfully!')).toBeVisible();
    });

    await test.step('Create Order 2: XYZ Manufacturing', async () => {
      // Create another order
      await page.getByRole('button', { name: 'Create Another Order' }).click();
      
      // Create new client
      await page.getByRole('button', { name: 'Create New Client' }).click();
      await page.getByPlaceholder('John Doe').fill('XYZ Manufacturing');
      await page.getByPlaceholder('john@example.com').fill('purchase@xyz.com');
      await page.getByPlaceholder('+1 (555) 123-4567').fill('+91-9876543211');
      await page.getByRole('button', { name: 'Create Client' }).click();

      // Go to product selection
      await page.getByRole('button', { name: 'Next - Select Product' }).click();

      // Select CR Sheet
      await page.getByRole('button', { name: 'CR SHEET' }).click();
      await page.selectOption('select[name="company"]', 'TATA');
      await page.selectOption('select[name="grade"]', 'PRIME');
      await page.selectOption('select[name="color"]', 'HITE');
      await page.selectOption('select[name="coating"]', '90');
      await page.selectOption('select[name="temper"]', 'SOFT');
      await page.selectOption('select[name="guardFilm"]', 'HINDUSTAN');
      await page.getByRole('button', { name: 'Next - Configure Product' }).click();

      // Configure product
      await page.getByPlaceholder('Thickness').fill('1.5');
      await page.getByPlaceholder('Width').fill('800');
      await page.getByPlaceholder('Length').fill('1000');
      await page.getByPlaceholder('Pieces').fill('20');
      await page.waitForTimeout(1000);
      await page.getByPlaceholder('Rate per kg').fill('45');
      await page.getByRole('button', { name: 'Add With GST' }).click();

      // Review and submit order
      await page.getByRole('button', { name: 'Next - Review Order' }).click();
      await page.getByRole('button', { name: 'Submit Order' }).click();
      await expect(page.getByText('Order submitted successfully!')).toBeVisible();
    });

    await test.step('Create Order 3: DEF Industries (Multiple Products)', async () => {
      // Create another order with multiple products
      await page.getByRole('button', { name: 'Create Another Order' }).click();
      
      // Create new client
      await page.getByRole('button', { name: 'Create New Client' }).click();
      await page.getByPlaceholder('John Doe').fill('DEF Industries');
      await page.getByPlaceholder('john@example.com').fill('procurement@def.com');
      await page.getByPlaceholder('+1 (555) 123-4567').fill('+91-9876543212');
      await page.getByRole('button', { name: 'Create Client' }).click();

      // Go to product selection
      await page.getByRole('button', { name: 'Next - Select Product' }).click();

      // First product - HR Coil
      await page.getByRole('button', { name: 'HR COIL' }).click();
      await page.selectOption('select[name="company"]', 'JSW');
      await page.selectOption('select[name="grade"]', 'SECOND');
      await page.selectOption('select[name="color"]', 'BLUE');
      await page.selectOption('select[name="coating"]', '80');
      await page.selectOption('select[name="temper"]', 'SEMI HARD');
      await page.selectOption('select[name="guardFilm"]', 'SKYLINE');
      await page.getByRole('button', { name: 'Next - Configure Product' }).click();

      await page.getByPlaceholder('Thickness').fill('3.0');
      await page.getByPlaceholder('Width').fill('1200');
      await page.getByPlaceholder('Length').fill('1500');
      await page.getByPlaceholder('Pieces').fill('5');
      await page.waitForTimeout(1000);
      await page.getByPlaceholder('Rate per kg').fill('55');
      await page.getByRole('button', { name: 'Add With GST' }).click();

      // Add second product
      await page.getByRole('button', { name: 'Back to Product Selection' }).click();
      await page.getByRole('button', { name: 'CR SHEET' }).click();
      await page.selectOption('select[name="company"]', 'TATA');
      await page.selectOption('select[name="grade"]', 'PRIME');
      await page.selectOption('select[name="color"]', 'HITE');
      await page.selectOption('select[name="coating"]', '90');
      await page.selectOption('select[name="temper"]', 'SOFT');
      await page.selectOption('select[name="guardFilm"]', 'HINDUSTAN');
      await page.getByRole('button', { name: 'Next - Configure Product' }).click();

      await page.getByPlaceholder('Thickness').fill('1.5');
      await page.getByPlaceholder('Width').fill('800');
      await page.getByPlaceholder('Length').fill('1000');
      await page.getByPlaceholder('Pieces').fill('15');
      await page.waitForTimeout(1000);
      await page.getByPlaceholder('Rate per kg').fill('48');
      await page.getByRole('button', { name: 'Add With GST' }).click();

      // Review and submit order
      await page.getByRole('button', { name: 'Next - Review Order' }).click();
      await page.getByRole('button', { name: 'Submit Order' }).click();
      await expect(page.getByText('Order submitted successfully!')).toBeVisible();
    });

    // Continue creating more orders to reach 10-12 total
    await test.step('Create additional orders to reach 10-12 total', async () => {
      const additionalOrders = [
        { name: 'GHI Steel Works', email: 'orders@ghi.com', phone: '+91-9876543213', product: 'GC SHEET', company: 'ASIAN', grade: 'TEST', color: 'ENVIR GREEN', coating: '180', temper: '2062', guardFilm: 'SKYLINE', thickness: '1.2', width: '700', length: '900', pieces: '50', rate: '52' },
        { name: 'JKL Metal Corp', email: 'sales@jkl.com', phone: '+91-9876543214', product: 'GC COIL', company: 'TATA', grade: 'DEFECTIVE', color: 'ROAL BLUE', coating: '70', temper: '1079', guardFilm: 'HINDUSTAN', thickness: '3.5', width: '1300', length: '2500', pieces: '30', rate: '58' },
        { name: 'MNO Steel Ltd', email: 'orders@mno.com', phone: '+91-9876543215', product: 'GP COIL', company: 'JSW', grade: 'PRIME', color: 'LiGHT GREAY', coating: '80', temper: 'FULL HARD', guardFilm: 'ASIA', thickness: '1.8', width: '850', length: '1100', pieces: '40', rate: '47' },
        { name: 'PQR Industries', email: 'purchase@pqr.com', phone: '+91-9876543216', product: 'Color Coil', company: 'AMNS', grade: 'PRIME', color: 'REG', coating: '100', temper: 'SOFT', guardFilm: 'WITHOUT', thickness: '2.0', width: '1000', length: '2000', pieces: '25', rate: '65' },
        { name: 'STU Metal Works', email: 'orders@stu.com', phone: '+91-9876543217', product: 'Profile Sheet', company: 'ESSAR', grade: 'PRIME', color: 'BLUE', coating: '120', temper: 'EXTRA SOFT', guardFilm: 'SKYLINE', thickness: '1.6', width: '750', length: '950', pieces: '35', rate: '62' },
        { name: 'VWX Steel Corp', email: 'procurement@vwx.com', phone: '+91-9876543218', product: 'CP Sheet', company: 'SAIL', grade: 'TEST', color: 'HITE', coating: '150', temper: 'DD', guardFilm: 'HINDUSTAN', thickness: '2.6', width: '1050', length: '1600', pieces: '20', rate: '49' },
        { name: 'YZA Manufacturing', email: 'sales@yza.com', phone: '+91-9876543219', product: 'CP Coil', company: 'ASIAN', grade: 'SECOND', color: 'YELLOW', coating: '180', temper: 'EDD', guardFilm: 'ASIA', thickness: '1.4', width: '800', length: '1000', pieces: '45', rate: '54' },
        { name: 'BCD Steel Works', email: 'orders@bcd.com', phone: '+91-9876543220', product: 'GPC', company: 'JSW', grade: 'PRIME', color: 'DARK GREY', coating: '70', temper: '2062', guardFilm: 'RANGOLI', thickness: '3.2', width: '1200', length: '2200', pieces: '15', rate: '56' },
        { name: 'EFG Industries', email: 'purchase@efg.com', phone: '+91-9876543221', product: 'GPS', company: 'TATA', grade: 'DEFECTIVE', color: 'BRICK RED', coating: '80', temper: '1079', guardFilm: 'WITHOUT', thickness: '1.0', width: '600', length: '800', pieces: '60', rate: '46' }
      ];

      for (const order of additionalOrders) {
        await page.getByRole('button', { name: 'Create Another Order' }).click();
        
        // Create client
        await page.getByRole('button', { name: 'Create New Client' }).click();
        await page.getByPlaceholder('John Doe').fill(order.name);
        await page.getByPlaceholder('john@example.com').fill(order.email);
        await page.getByPlaceholder('+1 (555) 123-4567').fill(order.phone);
        await page.getByRole('button', { name: 'Create Client' }).click();

        // Go to product selection
        await page.getByRole('button', { name: 'Next - Select Product' }).click();

        // Select product
        await page.getByRole('button', { name: order.product }).click();
        await page.selectOption('select[name="company"]', order.company);
        await page.selectOption('select[name="grade"]', order.grade);
        await page.selectOption('select[name="color"]', order.color);
        await page.selectOption('select[name="coating"]', order.coating);
        await page.selectOption('select[name="temper"]', order.temper);
        await page.selectOption('select[name="guardFilm"]', order.guardFilm);
        await page.getByRole('button', { name: 'Next - Configure Product' }).click();

        // Configure product
        await page.getByPlaceholder('Thickness').fill(order.thickness);
        await page.getByPlaceholder('Width').fill(order.width);
        await page.getByPlaceholder('Length').fill(order.length);
        await page.getByPlaceholder('Pieces').fill(order.pieces);
        await page.waitForTimeout(1000);
        await page.getByPlaceholder('Rate per kg').fill(order.rate);
        await page.getByRole('button', { name: 'Add With GST' }).click();

        // Review and submit order
        await page.getByRole('button', { name: 'Next - Review Order' }).click();
        await page.getByRole('button', { name: 'Submit Order' }).click();
        await expect(page.getByText('Order submitted successfully!')).toBeVisible();
      }
    });

    // Verify we created 12 orders total (3 + 9 additional)
    console.log('✅ Successfully created 12 orders with real user workflow');
  });

  test('should test stock entry editing like a real user', async ({ page }) => {
    // First add a stock
    await page.getByRole('button', { name: 'Add Stock' }).click();
    await page.selectOption('select[name="product"]', 'HR Sheet');
    await page.selectOption('select[name="company"]', 'NSAIL');
    await page.selectOption('select[name="grade"]', 'PRIME');
    await page.selectOption('select[name="color"]', 'REG');
    await page.selectOption('select[name="coating"]', '70');
    await page.selectOption('select[name="temper"]', 'FULL HARD');
    await page.selectOption('select[name="guardFilm"]', 'WITHOUT');
    await page.getByPlaceholder('Thickness').fill('2.5');
    await page.getByPlaceholder('Width').fill('1000');
    await page.getByPlaceholder('Length').fill('2000');
    await page.getByPlaceholder('Weight').fill('500');
    await page.getByRole('button', { name: 'Add Stock' }).click();
    await expect(page.getByText('Stock added successfully!')).toBeVisible({ timeout: 10000 });
    await page.getByRole('button', { name: 'Close' }).click();

    // Click on the stock row to open entries
    const firstRow = page.locator('tbody tr').first();
    await firstRow.click();
    
    // Verify entries slider opens
    await expect(page.getByText('Stock Entries')).toBeVisible();
    
    // Test editing a batch weight
    const editButton = page.locator('button[title="Edit weight"]').first();
    await editButton.click();
    
    // Update the weight
    const weightInput = page.locator('input[type="number"]').first();
    await weightInput.fill('600');
    
    // Save the change
    const saveButton = page.locator('button[title="Save"]');
    await saveButton.click();
    
    // Verify the change was saved
    await expect(page.getByText('600 kg')).toBeVisible();
    
    // Close the entries slider
    await page.getByRole('button', { name: 'Close' }).click();
    
    // Verify the total weight was updated in the main table
    const totalWeightCell = firstRow.locator('td').nth(8);
    await expect(totalWeightCell).toContainText('600');
  });
});
