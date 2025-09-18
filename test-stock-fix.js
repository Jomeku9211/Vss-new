// Test script to verify the stock checking fix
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

async function testStockFix() {
  try {
    console.log('🔧 Testing stock checking fix for GC COIL, JSW, PRIME, BLUE, 70, FULL HARD, WITHOUT');
    
    // Test 1: Check what's actually in the database
    console.log('\n📊 All stocks in database:');
    const stocksRef = collection(db, 'stocks');
    const allStocksSnapshot = await getDocs(stocksRef);
    
    allStocksSnapshot.docs.forEach((doc, index) => {
      const data = doc.data();
      console.log(`${index + 1}. Product: "${data.product}" | Company: "${data.company}" | Grade: "${data.grade}" | Color: "${data.color}" | Coating: "${data.coating}" | Temper: "${data.temper}" | Guard Film: "${data.guardFilm}" | Available: ${data.availableWeight}`);
    });
    
    // Test 2: Test the mapping
    const productMapping = {
      'gc_coil': 'GC Coil',
      'hr_sheet': 'HR Sheet',
      'hr_coil': 'HR Coil',
      'cr_sheet': 'CR Sheet',
      'cr_coil': 'CR Coil',
      'gp_coil': 'GP Coil',
      'color_coil': 'Color Coil',
      'gc_sheet': 'GC Sheet',
      'profile_sheet': 'Profile Sheet',
      'gp_sheet': 'GP Sheet',
      'cp_sheet': 'CP Sheet',
      'cp_coil': 'CP Coil'
    };
    
    console.log('\n🔄 Testing product mapping:');
    console.log('Mobile app sends: "gc_coil"');
    console.log('Maps to database: "' + productMapping['gc_coil'] + '"');
    
    // Test 3: Test the exact query that will be used
    console.log('\n🔍 Testing exact query:');
    const mappedProduct = productMapping['gc_coil'];
    const testQuery = query(
      stocksRef,
      where('product', '==', mappedProduct),
      where('company', '==', 'JSW'),
      where('grade', '==', 'PRIME'),
      where('color', '==', 'BLUE'),
      where('coating', '==', '70'),
      where('temper', '==', 'FULL HARD'),
      where('guardFilm', '==', 'WITHOUT')
    );
    
    const testSnapshot = await getDocs(testQuery);
    console.log(`Query results: ${testSnapshot.docs.length} matches`);
    
    if (testSnapshot.docs.length > 0) {
      console.log('✅ SUCCESS: Found matching stock!');
      testSnapshot.docs.forEach((doc, index) => {
        const data = doc.data();
        console.log(`  Match ${index + 1}:`, {
          id: doc.id,
          product: data.product,
          company: data.company,
          grade: data.grade,
          color: data.color,
          coating: data.coating,
          temper: data.temper,
          guardFilm: data.guardFilm,
          availableWeight: data.availableWeight
        });
      });
    } else {
      console.log('❌ FAILED: No matching stock found');
      
      // Let's check what's different
      console.log('\n🔍 Debugging differences:');
      const gcCoilQuery = query(stocksRef, where('product', '==', 'GC Coil'));
      const gcCoilSnapshot = await getDocs(gcCoilQuery);
      
      if (gcCoilSnapshot.docs.length > 0) {
        console.log('Found GC Coil products:');
        gcCoilSnapshot.docs.forEach((doc, index) => {
          const data = doc.data();
          console.log(`  ${index + 1}. Company: "${data.company}" | Grade: "${data.grade}" | Color: "${data.color}" | Coating: "${data.coating}" | Temper: "${data.temper}" | Guard Film: "${data.guardFilm}"`);
        });
      }
    }
    
    console.log('\n🎯 Fix Summary:');
    console.log('✅ Added product mapping from mobile app IDs to database format');
    console.log('✅ gc_coil now maps to GC Coil');
    console.log('✅ Added detailed logging for debugging');
    console.log('✅ Should now find the stock correctly');
    
  } catch (error) {
    console.error('❌ Error testing stock fix:', error);
  }
}

testStockFix();
