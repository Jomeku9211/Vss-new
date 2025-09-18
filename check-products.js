// Check what products are available in the database
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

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

async function checkProducts() {
  try {
    console.log('🔍 Checking all products in database...');
    
    const stocksRef = collection(db, 'stocks');
    const snapshot = await getDocs(stocksRef);
    
    console.log(`📊 Found ${snapshot.docs.length} total stocks`);
    
    // Get unique products
    const products = new Set();
    snapshot.docs.forEach(doc => {
      const data = doc.data();
      products.add(data.product);
    });
    
    console.log('\n📋 All products in database:');
    Array.from(products).sort().forEach(product => {
      console.log(`• "${product}"`);
    });
    
    // Check for GP Coil specifically
    console.log('\n🔍 Looking for GP Coil variations:');
    const gpVariations = Array.from(products).filter(p => 
      p.toLowerCase().includes('gp') || p.toLowerCase().includes('galvanized')
    );
    console.log('GP-related products:', gpVariations);
    
  } catch (error) {
    console.error('❌ Error checking products:', error);
  }
}

checkProducts();
