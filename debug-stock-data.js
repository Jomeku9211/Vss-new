// Debug script to check stock data structure
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, where } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAuGCGdYMWnMwGrTm4ZDNi6Ble6-4fbEdo",
  authDomain: "vsssteels.firebaseapp.com",
  projectId: "vsssteels",
  storageBucket: "vsssteels.firebasestorage.app",
  messagingSenderId: "380163467419",
  appId: "1:380163467419:web:bd1c1e95bf8461fc0ebe3e",
  measurementId: "G-92H778HQJT"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function debugStockData() {
  try {
    console.log('🔍 Debugging stock data structure...');
    
    const stocksRef = collection(db, 'stocks');
    const q = query(
      stocksRef,
      where('product', '==', 'GC Coil'),
      where('company', '==', 'JSW'),
      where('grade', '==', 'PRIME'),
      where('color', '==', 'BLUE'),
      where('coating', '==', '70'),
      where('temper', '==', 'FULL HARD'),
      where('guardFilm', '==', 'WITHOUT')
    );
    
    const snapshot = await getDocs(q);
    console.log(`📊 Found ${snapshot.docs.length} matching stocks`);
    
    if (snapshot.docs.length > 0) {
      const stock = snapshot.docs[0].data();
      console.log('\n📋 Complete stock data:');
      console.log(JSON.stringify(stock, null, 2));
      
      console.log('\n🔍 Field analysis:');
      console.log('availableWeight:', stock.availableWeight, '(type:', typeof stock.availableWeight, ')');
      console.log('weight:', stock.weight, '(type:', typeof stock.weight, ')');
      console.log('quantity:', stock.quantity, '(type:', typeof stock.quantity, ')');
      console.log('totalWeight:', stock.totalWeight, '(type:', typeof stock.totalWeight, ')');
      
      // Check all possible weight fields
      const weightFields = ['availableWeight', 'weight', 'quantity', 'totalWeight', 'available', 'stock'];
      console.log('\n🔍 All weight-related fields:');
      weightFields.forEach(field => {
        if (stock[field] !== undefined) {
          console.log(`${field}: ${stock[field]} (type: ${typeof stock[field]})`);
        }
      });
      
      // Try to find the correct field
      const numericFields = Object.keys(stock).filter(key => 
        typeof stock[key] === 'number' && !isNaN(stock[key])
      );
      console.log('\n🔍 Numeric fields:', numericFields);
      
    } else {
      console.log('❌ No stock found for the specified configuration');
    }
    
  } catch (error) {
    console.error('❌ Error debugging stock data:', error);
  }
}

debugStockData();
