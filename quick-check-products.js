// Quick check of products in database
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, limit } = require('firebase/firestore');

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

async function quickCheck() {
  try {
    const stocksRef = collection(db, 'stocks');
    const snapshot = await getDocs(stocksRef);
    
    const products = new Set();
    snapshot.docs.forEach(doc => {
      const data = doc.data();
      products.add(data.product);
    });
    
    console.log('Products in database:');
    Array.from(products).sort().forEach(p => console.log(`"${p}"`));
    
  } catch (error) {
    console.error('Error:', error);
  }
}

quickCheck();
