// Seed script to create superadmin user (vivekptr) and Firestore docs
// Usage:
//   1) Set GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/serviceAccountKey.json
//   2) Optionally set SEED_LOGIN_EMAIL_DOMAIN=yourdomain.com (or VITE_LOGIN_EMAIL_DOMAIN)
//   3) Run: npm run seed:superadmin

import { initializeApp, applicationDefault, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'node:fs';
import path from 'node:path';

function initAdminApp() {
  const explicitProjectId = process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT;
  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (credPath && fs.existsSync(credPath)) {
    const key = JSON.parse(fs.readFileSync(credPath, 'utf8'));
    const projectId = explicitProjectId || key.project_id;
    if (!projectId) {
      console.error('Missing project id. Set FIREBASE_PROJECT_ID or ensure your service account JSON has project_id.');
      process.exit(1);
    }
    console.log('[seed] Using credentials file for project:', projectId);
    return initializeApp({ credential: cert(key), projectId });
  }
  // fallback: look for ./serviceAccountKey.json
  const localKey = path.resolve(process.cwd(), 'serviceAccountKey.json');
  if (fs.existsSync(localKey)) {
    const key = JSON.parse(fs.readFileSync(localKey, 'utf8'));
    const projectId = explicitProjectId || key.project_id;
    if (!projectId) {
      console.error('Missing project id. Set FIREBASE_PROJECT_ID or ensure your service account JSON has project_id.');
      process.exit(1);
    }
    console.log('[seed] Using local serviceAccountKey.json for project:', projectId);
    return initializeApp({ credential: cert(key), projectId });
  }
  // try application default
  try {
    if (!explicitProjectId) {
      console.error('Application Default Credentials found, but FIREBASE_PROJECT_ID is not set. Please export FIREBASE_PROJECT_ID.');
      process.exit(1);
    }
    console.log('[seed] Using application default credentials for project:', explicitProjectId);
    return initializeApp({ credential: applicationDefault(), projectId: explicitProjectId });
  } catch (e) {
    console.error('No credentials provided. Set GOOGLE_APPLICATION_CREDENTIALS or place serviceAccountKey.json in project root.');
    process.exit(1);
  }
}

async function main() {
  initAdminApp();
  const auth = getAuth();
  const db = getFirestore();

  const username = process.env.SEED_USERNAME || 'vivekptr';
  const password = process.env.SEED_PASSWORD || 'Sysedit88';
  const domain = process.env.SEED_LOGIN_EMAIL_DOMAIN || process.env.VITE_LOGIN_EMAIL_DOMAIN || 'yourdomain.com';
  const email = `${username}@${domain}`;

  console.log('[seed] Target email:', email);

  let userRecord;
  try {
    userRecord = await auth.getUserByEmail(email);
    console.log('Auth user exists:', email);
  } catch {
    console.log('Creating auth user:', email);
    userRecord = await auth.createUser({ email, password, displayName: username, emailVerified: true });
  }

  const uid = userRecord.uid;
  const usersRef = db.collection('users').doc(uid);
  await usersRef.set({
    role: 'superadmin',
    email,
    username,
    updatedAt: new Date(),
    createdAt: userRecord.metadata?.creationTime ? new Date(userRecord.metadata.creationTime) : new Date(),
  }, { merge: true });
  console.log('Set users doc with role=superadmin');
  // Unified user system: stop using usernames collection
  console.log('Unified user system enabled: skipping usernames collection write');

  console.log('Done. Superadmin seeded:', { email, uid });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
