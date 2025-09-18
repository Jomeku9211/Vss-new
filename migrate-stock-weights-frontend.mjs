import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, updateDoc, doc } from 'firebase/firestore';

// Firebase config from .env
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function migrateStockWeights() {
  console.log('🔄 Starting stock weight migration...');
  
  try {
    // Get all stocks
    const stocksSnapshot = await getDocs(collection(db, 'stocks'));
    console.log(`📊 Found ${stocksSnapshot.size} stocks to migrate`);
    
    let migratedCount = 0;
    let errorCount = 0;
    
    for (const stockDoc of stocksSnapshot.docs) {
      try {
        const data = stockDoc.data();
        const stockId = stockDoc.id;
        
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
          updatedAt: new Date()
        };
        
        // Update the document
        await updateDoc(doc(db, 'stocks', stockId), updateData);
        
        console.log(`✅ Migrated stock ${stockId}: ${currentWeight}kg total, ${currentWeight}kg available, 0kg hold`);
        migratedCount++;
        
      } catch (error) {
        console.error(`❌ Error migrating stock ${stockDoc.id}:`, error.message);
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
