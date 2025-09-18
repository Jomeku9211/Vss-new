import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

// Use the same config as the app
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY || "AIzaSyBvQZvQZvQZvQZvQZvQZvQZvQZvQZvQZvQ",
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || "vsssteels.firebaseapp.com",
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || "vsssteels",
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET || "vsssteels.appspot.com",
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: process.env.VITE_FIREBASE_APP_ID || "1:123456789:web:abcdef123456789"
};

async function checkAuthStatus() {
  try {
    console.log('🔥 Initializing Firebase...');
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const db = getFirestore(app);

    console.log('🔐 Checking authentication status...');
    
    // Check if user is signed in
    const user = auth.currentUser;
    if (user) {
      console.log('✅ User is signed in:', user.email || user.uid);
    } else {
      console.log('❌ No user is signed in');
    }

    // Try to access stocks collection
    console.log('📊 Testing stocks access...');
    try {
      const stocksRef = collection(db, 'stocks');
      const stocksSnapshot = await getDocs(stocksRef);
      console.log(`✅ Stocks accessible: ${stocksSnapshot.size} documents`);
    } catch (error) {
      console.error('❌ Stocks access failed:', error.message);
    }

    // Try to access users collection
    console.log('👥 Testing users access...');
    try {
      const usersRef = collection(db, 'users');
      const usersSnapshot = await getDocs(usersRef);
      console.log(`✅ Users accessible: ${usersSnapshot.size} documents`);
    } catch (error) {
      console.error('❌ Users access failed:', error.message);
    }

  } catch (error) {
    console.error('❌ Check failed:', error);
  }
}

checkAuthStatus();
