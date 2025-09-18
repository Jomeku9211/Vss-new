// Test script to check how many clients are in Firebase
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

async function testClients() {
  try {
    console.log('Testing Firebase connection...');
    const clientsRef = collection(db, 'clients');
    const snapshot = await getDocs(clientsRef);
    
    console.log(`Found ${snapshot.docs.length} clients in database:`);
    
    snapshot.docs.forEach((doc, index) => {
      const data = doc.data();
      console.log(`${index + 1}. ${data.clientName} (${data.firmName}) - ${data.city}`);
    });
    
  } catch (error) {
    console.error('Error testing clients:', error);
  }
}

testClients();

