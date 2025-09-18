import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, serverTimestamp, runTransaction } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAuGCGdYMWnMwGrTm4ZDNi6Ble6-4fbEdo",
  authDomain: "vsssteels.firebaseapp.com",
  projectId: "vsssteels",
  storageBucket: "vsssteels.firebasestorage.app",
  messagingSenderId: "380163467419",
  appId: "1:380163467419:web:bd1c1e95bf8461fc0ebe3e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Login credentials
const EMAIL = 'vivekptr@vss.com';
const PASSWORD = 'Sysedit88';

// Product combinations with high weights
const stockData = [
  {
    product: 'hr_sheet',
    company: 'NSAIL',
    grade: 'PRIME',
    color: 'REG',
    coating: '70',
    temper: 'FULL HARD',
    guardFilm: 'WITHOUT',
    thickness: 2.5,
    width: 1000,
    length: 2000,
    totalWeight: 500, // 500kg total
    availableWeight: 500,
    holdWeight: 0
  },
  {
    product: 'hr_coil',
    company: 'JSW',
    grade: 'SECOND',
    color: 'BLUE',
    coating: '80',
    temper: 'SEMI HARD',
    guardFilm: 'SKYLINE',
    thickness: 3.0,
    width: 1200,
    length: 1500,
    totalWeight: 750, // 750kg total
    availableWeight: 750,
    holdWeight: 0
  },
  {
    product: 'cr_sheet',
    company: 'TATA',
    grade: 'PRIME',
    color: 'HITE',
    coating: '90',
    temper: 'SOFT',
    guardFilm: 'HINDUSTAN',
    thickness: 1.5,
    width: 800,
    length: 1000,
    totalWeight: 300, // 300kg total
    availableWeight: 300,
    holdWeight: 0
  },
  {
    product: 'cr_coil',
    company: 'AMNS',
    grade: 'PRIME',
    color: 'YELLOW',
    coating: '100',
    temper: 'EXTRA SOFT',
    guardFilm: 'ASIA',
    thickness: 2.0,
    width: 900,
    length: 1200,
    totalWeight: 400, // 400kg total
    availableWeight: 400,
    holdWeight: 0
  },
  {
    product: 'hr_sheet',
    company: 'ESSAR',
    grade: 'SECOND',
    color: 'DARK GREY',
    coating: '120',
    temper: 'DD',
    guardFilm: 'RANGOLI',
    thickness: 4.0,
    width: 1500,
    length: 3000,
    totalWeight: 1000, // 1000kg total
    availableWeight: 1000,
    holdWeight: 0
  },
  {
    product: 'hr_coil',
    company: 'SAIL',
    grade: 'PRIME',
    color: 'BRICK RED',
    coating: '150',
    temper: 'EDD',
    guardFilm: 'WITHOUT',
    thickness: 2.8,
    width: 1100,
    length: 1800,
    totalWeight: 600, // 600kg total
    availableWeight: 600,
    holdWeight: 0
  },
  {
    product: 'cr_sheet',
    company: 'ASIAN',
    grade: 'TEST',
    color: 'ENVIR GREEN',
    coating: '180',
    temper: '2062',
    guardFilm: 'SKYLINE',
    thickness: 1.2,
    width: 700,
    length: 900,
    totalWeight: 250, // 250kg total
    availableWeight: 250,
    holdWeight: 0
  },
  {
    product: 'hr_sheet',
    company: 'NSAIL',
    grade: 'DEFECTIVE',
    color: 'ROAL BLUE',
    coating: '70',
    temper: '1079',
    guardFilm: 'HINDUSTAN',
    thickness: 3.5,
    width: 1300,
    length: 2500,
    totalWeight: 800, // 800kg total
    availableWeight: 800,
    holdWeight: 0
  }
];

function generateProductKey(data) {
  return `${data.product}_${data.company}_${data.grade}_${data.color}_${data.coating}_${data.temper}_${data.guardFilm}_${data.thickness}_${data.width}_${data.length}`;
}

function generateBatchNumber() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function seedHeavyStocks() {
  try {
    console.log('🔐 Logging in...');
    await signInWithEmailAndPassword(auth, EMAIL, PASSWORD);
    console.log('✅ Logged in successfully');

    console.log('🌱 Seeding heavy stock data...');
    
    for (const stock of stockData) {
      const productKey = generateProductKey(stock);
      const stockRef = doc(db, 'stocks', productKey);
      
      // Create stock document
      await setDoc(stockRef, {
        ...stock,
        productKey,
        createdBy: auth.currentUser?.uid || null,
        createdByEmail: auth.currentUser?.email || null,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        entriesCount: 1
      });

      // Create multiple batch entries to reach the target weight
      const entriesRef = collection(stockRef, 'entries');
      const batchSize = 50; // 50kg per batch
      const numBatches = Math.ceil(stock.totalWeight / batchSize);
      
      for (let i = 0; i < numBatches; i++) {
        const batchWeight = i === numBatches - 1 
          ? stock.totalWeight - (i * batchSize) // Last batch gets remaining weight
          : batchSize;
        
        await setDoc(doc(entriesRef), {
          delta: batchWeight,
          at: serverTimestamp(),
          by: auth.currentUser?.uid || null,
          byName: auth.currentUser?.displayName || 'System',
          batchNo: generateBatchNumber()
        });
      }

      console.log(`✅ Created stock: ${productKey} with ${stock.totalWeight}kg (${numBatches} batches)`);
    }

    console.log('🎉 Heavy stock seeding completed successfully!');
    console.log(`📊 Total products: ${stockData.length}`);
    console.log(`⚖️  Total weight: ${stockData.reduce((sum, stock) => sum + stock.totalWeight, 0)}kg`);
    
  } catch (error) {
    console.error('❌ Error seeding heavy stocks:', error);
    throw error;
  } finally {
    process.exit(0);
  }
}

// Run the seeding
seedHeavyStocks();
