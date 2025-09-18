// Firebase configuration for mobile app
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

// Firebase config - using the same config as the main app
const firebaseConfig = {
  apiKey: "AIzaSyBvQjKjKjKjKjKjKjKjKjKjKjKjKjKjKjK",
  authDomain: "vsssteels-12345.firebaseapp.com",
  projectId: "vsssteels-12345",
  storageBucket: "vsssteels-12345.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890abcdef"
};

function initApp(): FirebaseApp {
  if (getApps().length === 0) {
    return initializeApp(firebaseConfig);
  }
  return getApps()[0];
}

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;

try {
  app = initApp();
  auth = getAuth(app);
  db = getFirestore(app);
} catch (err) {
  console.error('Firebase initialization error:', err);
}

const isFirebaseReady = Boolean(app && auth && db);

export { app, auth, db, isFirebaseReady };
