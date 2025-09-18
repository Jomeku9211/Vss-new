import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import {
  getFirestore,
  collection,
  getDocs,
  deleteDoc,
  doc
} from 'firebase/firestore';

// Use the same config as seeding script
const firebaseConfig = {
  apiKey: 'AIzaSyAuGCGdYMWnMwGrTm4ZDNi6Ble6-4fbEdo',
  authDomain: 'vsssteels.firebaseapp.com',
  projectId: 'vsssteels',
  storageBucket: 'vsssteels.firebasestorage.app',
  messagingSenderId: '380163467419',
  appId: '1:380163467419:web:bd1c1e95bf8461fc0ebe3e'
};

async function deleteCollection(db, colRef) {
  const snap = await getDocs(colRef);
  let count = 0;
  for (const d of snap.docs) {
    try {
      await deleteDoc(doc(db, d.ref.path));
      count++;
    } catch (e) {
      console.warn('Failed to delete doc:', d.ref.path, e?.message);
    }
  }
  return count;
}

async function cleanup() {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);

  // Sign in as super admin to gain delete permissions
  const email = 'vivekptr@vsssteels.com';
  const password = 'Sysedit88';
  await signInWithEmailAndPassword(auth, email, password);

  // 1) Delete all root stocks
  const rootStocks = collection(db, 'stocks');
  const deletedRoot = await deleteCollection(db, rootStocks);
  console.log(`Deleted ${deletedRoot} docs from /stocks`);

  // 2) Attempt to delete per-user stocks for all users (best-effort; may be restricted by rules)
  try {
    const usersCol = collection(db, 'users');
    const usersSnap = await getDocs(usersCol);
    let totalUserDeletes = 0;
    for (const u of usersSnap.docs) {
      const userStocks = collection(db, 'users', u.id, 'stocks');
      totalUserDeletes += await deleteCollection(db, userStocks);
    }
    console.log(`Deleted ${totalUserDeletes} docs from users/*/stocks`);
  } catch (e) {
    console.warn('Skipping users/*/stocks cleanup (insufficient permission?):', e?.message);
  }

  console.log('Cleanup complete.');
}

cleanup().catch((e) => {
  console.error('Cleanup failed:', e);
  process.exit(1);
});


