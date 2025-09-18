const admin = require('firebase-admin');

// Initialize Firebase Admin with environment variables
admin.initializeApp({
  credential: admin.credential.applicationDefault()
});

const db = admin.firestore();

async function migrateStockWeights() {
  console.log('🔄 Starting stock weight migration...');
  
  try {
    // Get all stocks
    const stocksSnapshot = await db.collection('stocks').get();
    console.log(`📊 Found ${stocksSnapshot.size} stocks to migrate`);
    
    let migratedCount = 0;
    let errorCount = 0;
    
    for (const doc of stocksSnapshot.docs) {
      try {
        const data = doc.data();
        const stockId = doc.id;
        
        // Check if already migrated
        if (data.totalWeight !== undefined && data.availableWeight !== undefined && data.holdWeight !== undefined) {
          console.log(`⏭️  Stock ${stockId} already migrated, skipping...`);
          continue;
        }
        
        // Get current weight (fallback to weight field)
        const currentWeight = data.weight || data.totalWeight || 0;
        
        // Set up new weight structure
        const updateData = {
          totalWeight: currentWeight,
          availableWeight: currentWeight, // Initially all weight is available
          holdWeight: 0, // No hold weight initially
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        };
        
        // Update the document
        await db.collection('stocks').doc(stockId).update(updateData);
        
        console.log(`✅ Migrated stock ${stockId}: ${currentWeight}kg total, ${currentWeight}kg available, 0kg hold`);
        migratedCount++;
        
      } catch (error) {
        console.error(`❌ Error migrating stock ${doc.id}:`, error.message);
        errorCount++;
      }
    }
    
    console.log('\n📈 Migration Summary:');
    console.log(`✅ Successfully migrated: ${migratedCount} stocks`);
    console.log(`❌ Errors: ${errorCount} stocks`);
    console.log(`📊 Total processed: ${stocksSnapshot.size} stocks`);
    
  } catch (error) {
    console.error('💥 Migration failed:', error);
  } finally {
    process.exit(0);
  }
}

// Run migration
migrateStockWeights();
