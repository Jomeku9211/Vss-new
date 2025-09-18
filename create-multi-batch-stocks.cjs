const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

const app = initializeApp({
  credential: cert(require('./vsssteels-firebase-adminsdk-fbsvc-3bc7f40a45.json')),
  projectId: 'vsssteels'
});

const db = getFirestore(app);

// 7 different product categories
const PRODUCT_CATEGORIES = [
  'hr_sheet', 'hr_coil', 'cr_sheet', 'cr_coil', 
  'gp_coil', 'color_coil', 'gc_sheet'
];

const COMPANIES = ['NSAIL', 'JSW', 'Manoj', 'AMNS', 'TATA'];
const GRADES = ['PRIME', 'SECOND', 'DEFECTIVE'];
const COLORS = ['REG', 'SP', 'TL', 'BLUE', 'HITE'];
const COATINGS = ['70', '80', '90', '100', '120'];
const TEMPERS = ['FULL HARD', 'SEMI HARD', 'SOFT', 'EXTRA SOFT'];
const GUARD_FILMS = ['WITHOUT', 'SKYLINE', 'HINDUSTAN', 'ASIA'];

// Thickness, width, length ranges for realistic steel products
const THICKNESS_RANGES = [0.5, 0.8, 1.0, 1.2, 1.5, 2.0, 2.5, 3.0];
const WIDTH_RANGES = [1000, 1200, 1250, 1500, 2000];
const LENGTH_RANGES = [2000, 2500, 3000, 4000, 6000];

function generateStockEntry(category, batchNumber) {
  const company = COMPANIES[Math.floor(Math.random() * COMPANIES.length)];
  const grade = GRADES[Math.floor(Math.random() * GRADES.length)];
  const color = COLORS[Math.floor(Math.random() * COLORS.length)];
  const coating = COATINGS[Math.floor(Math.random() * COATINGS.length)];
  const temper = TEMPERS[Math.floor(Math.random() * TEMPERS.length)];
  const guardFilm = GUARD_FILMS[Math.floor(Math.random() * GUARD_FILMS.length)];
  
  // Generate realistic dimensions
  const thickness = THICKNESS_RANGES[Math.floor(Math.random() * THICKNESS_RANGES.length)];
  const width = WIDTH_RANGES[Math.floor(Math.random() * WIDTH_RANGES.length)];
  const length = LENGTH_RANGES[Math.floor(Math.random() * LENGTH_RANGES.length)];
  
  // Generate weight (100-2000 kg per batch)
  const weight = Math.floor(Math.random() * 1900) + 100;
  
  // Generate price per kg (50-300)
  const pricePerKg = Math.floor(Math.random() * 250) + 50;

  // Create product key with proper format: product|company|grade|color|coating|temper|guardFilm|thickness|width|length
  const productKey = [
    category,
    company,
    grade,
    color,
    coating,
    temper,
    guardFilm,
    thickness.toFixed(3), // 3 decimal places for thickness
    String(Math.round(width)), // Round width to integer
    String(Math.round(length))  // Round length to integer
  ].join('|').toUpperCase();

  return {
    product: category,
    company,
    grade,
    color,
    coating,
    temper,
    guardFilm,
    thickness: Number(thickness.toFixed(3)),
    width: Math.round(width),
    length: Math.round(length),
    weight,
    pricePerKg,
    productKey,
    batchNumber: `BATCH-${batchNumber}`,
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date()
  };
}

async function createMultiBatchStocks() {
  try {
    console.log('=== DELETING ALL EXISTING STOCKS ===');
    const existingStocks = await db.collection('stocks').get();
    const batch = db.batch();
    
    existingStocks.docs.forEach(doc => {
      batch.delete(doc.ref);
    });
    
    if (existingStocks.docs.length > 0) {
      await batch.commit();
      console.log(`Deleted ${existingStocks.docs.length} existing stocks`);
    }

    console.log('\n=== CREATING 30 STOCK ENTRIES ACROSS 7 PRODUCT CATEGORIES ===');
    
    // Create 30 stock entries distributed across 7 categories
    const stocks = [];
    let batchCounter = 1;
    
    // Distribute 30 entries across 7 categories (roughly 4-5 entries per category)
    for (let i = 0; i < 30; i++) {
      const category = PRODUCT_CATEGORIES[i % PRODUCT_CATEGORIES.length];
      stocks.push(generateStockEntry(category, batchCounter++));
    }

    console.log(`Created ${stocks.length} stock entries`);

    // Group by product key to see how many unique products we have
    const productGroups = {};
    stocks.forEach(stock => {
      if (!productGroups[stock.productKey]) {
        productGroups[stock.productKey] = [];
      }
      productGroups[stock.productKey].push(stock);
    });

    console.log(`\nUnique product combinations: ${Object.keys(productGroups).length}`);
    
    // Show distribution by category
    const categoryCount = {};
    stocks.forEach(stock => {
      categoryCount[stock.product] = (categoryCount[stock.product] || 0) + 1;
    });
    
    console.log('\nDistribution by category:');
    Object.entries(categoryCount).forEach(([category, count]) => {
      console.log(`  ${category}: ${count} entries`);
    });

    // Create stocks using productKey as document ID
    // For multiple batches of same product, we'll use productKey + batchNumber as doc ID
    const createBatch = db.batch();
    stocks.forEach((stock, index) => {
      const docId = `${stock.productKey}_${stock.batchNumber}`;
      const stockRef = db.collection('stocks').doc(docId);
      createBatch.set(stockRef, stock);
    });

    await createBatch.commit();
    console.log('\n✅ Successfully created all stock entries!');

    // Show some examples
    console.log('\n=== SAMPLE STOCK ENTRIES ===');
    stocks.slice(0, 10).forEach((stock, index) => {
      console.log(`${index + 1}. ${stock.productKey}`);
      console.log(`   Batch: ${stock.batchNumber}, Weight: ${stock.weight}kg, Price: ₹${stock.pricePerKg}/kg`);
    });

    // Show products with multiple batches
    console.log('\n=== PRODUCTS WITH MULTIPLE BATCHES ===');
    Object.entries(productGroups).forEach(([productKey, entries]) => {
      if (entries.length > 1) {
        console.log(`${productKey}: ${entries.length} batches`);
        entries.forEach(entry => {
          console.log(`  - ${entry.batchNumber}: ${entry.weight}kg`);
        });
      }
    });

  } catch (error) {
    console.error('Error creating multi-batch stocks:', error);
  }
}

createMultiBatchStocks();
