// Firebase web SDK initialization using Vite env variables
// IMPORTANT: Do NOT paste service account credentials in the client.
// Provide the web app config via Vite env vars prefixed with VITE_.

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence, type Auth } from 'firebase/auth';
import { initializeFirestore, type Firestore } from 'firebase/firestore';
import { getAnalytics, isSupported as analyticsIsSupported, type Analytics } from 'firebase/analytics';

// Vite exposes env vars on import.meta.env for keys prefixed with VITE_
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string,
  // Optional: measurementId for analytics
  measurementId: (import.meta.env.VITE_FIREBASE_MEASUREMENT_ID as string) || undefined,
};

function initApp(): FirebaseApp {
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    // Provide a helpful error early during startup
    throw new Error(
      'Missing Firebase config. Set VITE_FIREBASE_* env vars in a .env file.'
    );
  }
  return getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
}

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;
let analytics: Analytics | undefined;

try {
  app = initApp();
  auth = getAuth(app);
  // Ensure durable persistence across tabs/reloads
  try { void setPersistence(auth, browserLocalPersistence); } catch {}
  // Improve reliability behind ad blockers / strict networks
  db = initializeFirestore(app, {
    // Use auto-detection for better compatibility
    experimentalAutoDetectLongPolling: true,
    // Avoid fetch streams to bypass network/ad-blockers
    useFetchStreams: false as any,
  } as any);
  if (firebaseConfig.measurementId) {
    analyticsIsSupported()
      .then((supported) => {
        if (supported) analytics = getAnalytics(app);
      })
      .catch(() => {});
  }
} catch (err) {
  // Defer throwing until actually used to avoid breaking non-Firebase routes
  // eslint-disable-next-line no-console
  console.error('Firebase initialization error:', err);
}

const isFirebaseReady = Boolean(app && auth && db);

export { app, auth, db, analytics, isFirebaseReady };
