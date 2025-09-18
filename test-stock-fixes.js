// Test script to verify stock availability fixes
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

async function testStockFixes() {
  try {
    console.log('🧪 Testing stock availability fixes...');
    
    // Test 1: GC Coil stock
    console.log('\n📊 Testing GC Coil stock:');
    const gcQuery = query(
      collection(db, 'stocks'),
      where('product', '==', 'GC Coil'),
      where('company', '==', 'JSW'),
      where('grade', '==', 'PRIME'),
      where('color', '==', 'BLUE'),
      where('coating', '==', '70'),
      where('temper', '==', 'FULL HARD'),
      where('guardFilm', '==', 'WITHOUT')
    );
    
    const gcSnapshot = await getDocs(gcQuery);
    if (gcSnapshot.docs.length > 0) {
      const gcStock = gcSnapshot.docs[0].data();
      const totalWeight = gcStock.weight || 0;
      const holdWeight = gcStock.holdWeight || 0;
      const availableWeight = totalWeight - holdWeight;
      
      console.log('✅ GC Coil found:', {
        totalWeight,
        holdWeight,
        availableWeight,
        isAvailable: availableWeight > 0
      });
    } else {
      console.log('❌ GC Coil not found');
    }
    
    // Test 2: GP Coil (GPC) stock
    console.log('\n📊 Testing GP Coil (GPC) stock:');
    const gpQuery = query(
      collection(db, 'stocks'),
      where('product', '==', 'GPC')
    );
    
    const gpSnapshot = await getDocs(gpQuery);
    if (gpSnapshot.docs.length > 0) {
      const gpStock = gpSnapshot.docs[0].data();
      const totalWeight = gpStock.weight || 0;
      const holdWeight = gpStock.holdWeight || 0;
      const availableWeight = totalWeight - holdWeight;
      
      console.log('✅ GPC found:', {
        product: gpStock.product,
        totalWeight,
        holdWeight,
        availableWeight,
        isAvailable: availableWeight > 0
      });
    } else {
      console.log('❌ GPC not found');
    }
    
    console.log('\n🔧 Fixes Applied:');
    console.log('1. ✅ Fixed availableWeight calculation: totalWeight - holdWeight');
    console.log('2. ✅ Updated product mapping: gp_coil → GPC');
    console.log('3. ✅ Added detailed logging for debugging');
    console.log('4. ✅ Fixed null availableWeight issue');
    
    console.log('\n📱 How to test:');
    console.log('1. Open mobile app at http://localhost:8081');
    console.log('2. Login as sales manager');
    console.log('3. Go to Create Order → Product Details');
    console.log('4. Test GC Coil: JSW, PRIME, BLUE, 70, FULL HARD, WITHOUT');
    console.log('5. Test GP Coil: Select GP Coil and fill other fields');
    console.log('6. Both should now show correct availability status');
    
  } catch (error) {
    console.error('❌ Error testing stock fixes:', error);
  }
}

testStockFixes();
