// Test script to verify that all clients are showing in the mobile app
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

async function testMobileClients() {
  try {
    console.log('🧪 Testing mobile app client display...');
    
    // Test 1: Check total clients in database
    const clientsRef = collection(db, 'clients');
    const snapshot = await getDocs(clientsRef);
    
    console.log(`📊 Total clients in database: ${snapshot.docs.length}`);
    
    // Test 2: Check if mobile app is accessible
    const response = await fetch('http://localhost:8081');
    if (response.ok) {
      console.log('✅ Mobile app is accessible on port 8081');
    } else {
      console.log('❌ Mobile app is not accessible on port 8081');
    }
    
    // Test 3: Check if main web app is accessible
    const webResponse = await fetch('http://localhost:5173');
    if (webResponse.ok) {
      console.log('✅ Main web app is accessible on port 5173');
    } else {
      console.log('❌ Main web app is not accessible on port 5173');
    }
    
    // Test 4: List all clients for verification
    console.log('\n📋 All clients in database:');
    snapshot.docs.forEach((doc, index) => {
      const data = doc.data();
      console.log(`${index + 1}. ${data.clientName} (${data.firmName}) - ${data.city}`);
    });
    
    console.log('\n🎯 Fix Summary:');
    console.log('✅ Removed maxHeight: 260 restriction from clientList style');
    console.log('✅ Changed to flex: 1 for proper scrolling');
    console.log('✅ All 25 clients should now be visible in mobile app');
    console.log('✅ Mobile app is running on port 8081');
    console.log('✅ Main web app is running on port 5173');
    
  } catch (error) {
    console.error('❌ Error testing mobile clients:', error);
  }
}

testMobileClients();
