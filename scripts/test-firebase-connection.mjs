import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, onSnapshot } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBvQZvQZvQZvQZvQZvQZvQZvQZvQZvQZvQ",
  authDomain: "vsssteels.firebaseapp.com",
  projectId: "vsssteels",
  storageBucket: "vsssteels.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456789"
};

async function testFirebaseConnection() {
  try {
    console.log('🔥 Initializing Firebase...');
    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);
    const auth = getAuth(app);

    console.log('🔐 Signing in anonymously...');
    await signInAnonymously(auth);
    console.log('✅ Anonymous sign-in successful');

    console.log('📊 Testing stocks collection...');
    const stocksRef = collection(db, 'stocks');
    const stocksSnapshot = await getDocs(stocksRef);
    console.log(`✅ Stocks collection: ${stocksSnapshot.size} documents`);
    
    if (stocksSnapshot.size > 0) {
      const firstDoc = stocksSnapshot.docs[0];
      console.log('📄 First stock document:', {
        id: firstDoc.id,
        data: firstDoc.data()
      });
    }

    console.log('👥 Testing users collection...');
    const usersRef = collection(db, 'users');
    const usersSnapshot = await getDocs(usersRef);
    console.log(`✅ Users collection: ${usersSnapshot.size} documents`);
    
    if (usersSnapshot.size > 0) {
      const firstDoc = usersSnapshot.docs[0];
      console.log('📄 First user document:', {
        id: firstDoc.id,
        data: firstDoc.data()
      });
    }

    console.log('🎉 All tests passed! Firebase connection is working.');

  } catch (error) {
    console.error('❌ Firebase test failed:', error);
    console.error('Error details:', {
      code: error.code,
      message: error.message,
      stack: error.stack
    });
  }
}

testFirebaseConnection();
