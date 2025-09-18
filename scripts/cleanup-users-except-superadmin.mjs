// Deletes all docs from users collection except the superadmin (matching email or username)
// Usage: Set GOOGLE_APPLICATION_CREDENTIALS and run: node scripts/cleanup-users-except-superadmin.mjs

import { initializeApp, applicationDefault, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import fs from 'node:fs';
import path from 'node:path';

function initAdminApp() {
  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  const explicitProjectId = process.env.FIREBASE_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT || process.env.PROJECT_ID;
  if (credPath && fs.existsSync(credPath)) {
    const key = JSON.parse(fs.readFileSync(credPath, 'utf8'));
    return initializeApp({ credential: cert(key), projectId: explicitProjectId || key.project_id });
  }
  const localKey = path.resolve(process.cwd(), 'serviceAccountKey.json');
  if (fs.existsSync(localKey)) {
    const key = JSON.parse(fs.readFileSync(localKey, 'utf8'));
    return initializeApp({ credential: cert(key), projectId: explicitProjectId || key.project_id });
  }
  return initializeApp({ credential: applicationDefault(), projectId: explicitProjectId });
}

async function ensureSuperadmin(db, auth, username, email) {
  // try to find users doc by uid via email
  let userRecord;
  try {
    userRecord = await auth.getUserByEmail(email);
  } catch {
    userRecord = await auth.createUser({ email, password: '12345678', displayName: username, emailVerified: true });
  }
  const uid = userRecord.uid;
  await db.collection('users').doc(uid).set({ role: 'superadmin', email, username, updatedAt: new Date() }, { merge: true });
  await db.collection('usernames').doc(username).set({ email }, { merge: true });
  return uid;
}

async function main() {
  initAdminApp();
  const db = getFirestore();
  const auth = getAuth();

  const username = process.env.SUPERADMIN_USERNAME || 'vivekptr';
  const domain = process.env.SEED_LOGIN_EMAIL_DOMAIN || process.env.VITE_LOGIN_EMAIL_DOMAIN || 'example.com';
  const email = `${username}@${domain}`;

  // WIPE ALL: delete every document in users collection
  const wipeAll = (process.env.WIPE_ALL || '').toLowerCase();
  if (wipeAll === '1' || wipeAll === 'true' || wipeAll === 'yes') {
    const snap = await db.collection('users').get();
    const batch = db.batch();
    let deleteCount = 0;
    snap.forEach((doc) => {
      batch.delete(doc.ref);
      deleteCount++;
    });
    if (deleteCount > 0) await batch.commit();
    console.log(`Wiped users collection: deleted ${deleteCount} docs`);
    return;
  }

  // If KEEP_USER_UID or KEEP_USERNAME is provided, use Firestore-only cleanup
  const keepUidEnv = process.env.KEEP_USER_UID || '';
  const keepUsernameEnv = process.env.KEEP_USERNAME || '';

  let keepUid = keepUidEnv;
  if (!keepUid && keepUsernameEnv) {
    // try resolve uid by users collection where username matches
    const qs = await db.collection('users').where('username', '==', keepUsernameEnv).get();
    if (!qs.empty) keepUid = qs.docs[0].id;
  }

  if (keepUid) {
    const snap = await db.collection('users').get();
    const batch = db.batch();
    let deleteCount = 0;
    snap.forEach((doc) => {
      if (doc.id !== keepUid) {
        batch.delete(doc.ref);
        deleteCount++;
      }
    });
    if (deleteCount > 0) await batch.commit();
    console.log(`Deleted ${deleteCount} user docs; preserved uid=${keepUid}${keepUsernameEnv ? ` (username=${keepUsernameEnv})` : ''}`);
    return;
  }

  // Default path: ensure superadmin via Auth and preserve that uid
  const superUid = await ensureSuperadmin(db, auth, username, email);

  const snap = await db.collection('users').get();
  const batch = db.batch();
  let deleteCount = 0;
  snap.forEach((doc) => {
    if (doc.id !== superUid) {
      batch.delete(doc.ref);
      deleteCount++;
    }
  });
  if (deleteCount > 0) await batch.commit();
  console.log(`Deleted ${deleteCount} user docs; preserved superadmin ${username}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
