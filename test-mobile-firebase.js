// Test script to verify mobile app Firebase connection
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

async function testMobileFirebase() {
  try {
    console.log('🔥 Testing mobile Firebase connection...');
    console.log('🔥 Config:', firebaseConfig);
    
    const clientsRef = collection(db, 'clients');
    console.log('🔥 Fetching clients from collection...');
    
    const snapshot = await getDocs(clientsRef);
    console.log(`🔥 Found ${snapshot.docs.length} clients in database`);
    
    if (snapshot.docs.length > 0) {
      console.log('🔥 First few clients:');
      snapshot.docs.slice(0, 5).forEach((doc, index) => {
        const data = doc.data();
        console.log(`  ${index + 1}. ${data.clientName} (${data.firmName}) - ${data.city}`);
      });
      
      if (snapshot.docs.length > 5) {
        console.log(`  ... and ${snapshot.docs.length - 5} more clients`);
      }
    } else {
      console.log('🔥 No clients found in database');
    }
    
  } catch (error) {
    console.error('🔥 Error testing mobile Firebase:', error);
    console.error('🔥 Error details:', error.message);
  }
}

testMobileFirebase();

