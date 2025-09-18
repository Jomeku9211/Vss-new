// Debug script to check stock availability for specific product configuration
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

async function debugStockCheck() {
  try {
    console.log('🔍 Debugging stock check for: GC COIL, JSW, PRIME, BLUE, 70, FULL HARD, WITHOUT');
    
    // Test 1: Check all stocks in database
    console.log('\n📊 All stocks in database:');
    const stocksRef = collection(db, 'stocks');
    const allStocksSnapshot = await getDocs(stocksRef);
    
    console.log(`Total stocks: ${allStocksSnapshot.docs.length}`);
    
    allStocksSnapshot.docs.forEach((doc, index) => {
      const data = doc.data();
      console.log(`${index + 1}. ${data.product} | ${data.company} | ${data.grade} | ${data.color} | ${data.coating} | ${data.temper} | ${data.guardFilm} | Available: ${data.availableWeight}`);
    });
    
    // Test 2: Search for specific configuration
    console.log('\n🔍 Searching for specific configuration:');
    console.log('Product: gc_coil');
    console.log('Company: JSW');
    console.log('Grade: PRIME');
    console.log('Color: BLUE');
    console.log('Coating: 70');
    console.log('Temper: FULL HARD');
    console.log('Guard Film: WITHOUT');
    
    // Test 3: Check with exact match
    const exactQuery = query(
      stocksRef,
      where('product', '==', 'gc_coil'),
      where('company', '==', 'JSW'),
      where('grade', '==', 'PRIME'),
      where('color', '==', 'BLUE'),
      where('coating', '==', '70'),
      where('temper', '==', 'FULL HARD'),
      where('guardFilm', '==', 'WITHOUT')
    );
    
    const exactSnapshot = await getDocs(exactQuery);
    console.log(`\nExact match results: ${exactSnapshot.docs.length}`);
    
    if (exactSnapshot.docs.length > 0) {
      exactSnapshot.docs.forEach((doc, index) => {
        const data = doc.data();
        console.log(`✅ Found exact match ${index + 1}:`, {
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
      console.log('❌ No exact match found');
    }
    
    // Test 4: Check for similar configurations
    console.log('\n🔍 Checking for similar configurations:');
    
    // Check for GC COIL with JSW
    const gcCoilQuery = query(
      stocksRef,
      where('product', '==', 'gc_coil'),
      where('company', '==', 'JSW')
    );
    
    const gcCoilSnapshot = await getDocs(gcCoilQuery);
    console.log(`GC COIL + JSW results: ${gcCoilSnapshot.docs.length}`);
    
    if (gcCoilSnapshot.docs.length > 0) {
      gcCoilSnapshot.docs.forEach((doc, index) => {
        const data = doc.data();
        console.log(`GC COIL + JSW ${index + 1}:`, {
          grade: data.grade,
          color: data.color,
          coating: data.coating,
          temper: data.temper,
          guardFilm: data.guardFilm,
          availableWeight: data.availableWeight
        });
      });
    }
    
    // Test 5: Check case sensitivity
    console.log('\n🔍 Checking case sensitivity issues:');
    const caseVariations = [
      { product: 'gc_coil', company: 'JSW', grade: 'PRIME', color: 'BLUE', coating: '70', temper: 'FULL HARD', guardFilm: 'WITHOUT' },
      { product: 'gc_coil', company: 'jsw', grade: 'prime', color: 'blue', coating: '70', temper: 'full hard', guardFilm: 'without' },
      { product: 'gc_coil', company: 'JSW', grade: 'prime', color: 'BLUE', coating: '70', temper: 'FULL HARD', guardFilm: 'WITHOUT' },
      { product: 'gc_coil', company: 'JSW', grade: 'PRIME', color: 'blue', coating: '70', temper: 'FULL HARD', guardFilm: 'WITHOUT' },
    ];
    
    for (const variation of caseVariations) {
      const variationQuery = query(
        stocksRef,
        where('product', '==', variation.product),
        where('company', '==', variation.company),
        where('grade', '==', variation.grade),
        where('color', '==', variation.color),
        where('coating', '==', variation.coating),
        where('temper', '==', variation.temper),
        where('guardFilm', '==', variation.guardFilm)
      );
      
      const variationSnapshot = await getDocs(variationQuery);
      if (variationSnapshot.docs.length > 0) {
        console.log(`✅ Found match with variation:`, variation);
        variationSnapshot.docs.forEach((doc, index) => {
          const data = doc.data();
          console.log(`  Available weight: ${data.availableWeight}`);
        });
      }
    }
    
    console.log('\n🎯 Debug Summary:');
    console.log('1. Check if the exact configuration exists in database');
    console.log('2. Check for case sensitivity issues');
    console.log('3. Check if the API is using the correct field names');
    console.log('4. Check if the mobile app is sending the correct parameters');
    
  } catch (error) {
    console.error('❌ Error debugging stock check:', error);
  }
}

debugStockCheck();
