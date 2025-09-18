// Set a user's Firestore role by UID
// Usage:
//   export FIREBASE_PROJECT_ID=<project>
//   export GOOGLE_APPLICATION_CREDENTIALS=/abs/path/to/serviceAccountKey.json
//   node scripts/set-user-role.mjs <UID> <role>
// Or via npm:
//   npm run set:user:role -- <UID> <role>

import { initializeApp, applicationDefault, cert } from 'firebase-admin/app';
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
    console.log('[set-role] Using credentials file for project:', projectId);
    return initializeApp({ credential: cert(key), projectId });
  }
  const localKey = path.resolve(process.cwd(), 'serviceAccountKey.json');
  if (fs.existsSync(localKey)) {
    const key = JSON.parse(fs.readFileSync(localKey, 'utf8'));
    const projectId = explicitProjectId || key.project_id;
    if (!projectId) {
      console.error('Missing project id. Set FIREBASE_PROJECT_ID or ensure your service account JSON has project_id.');
      process.exit(1);
    }
    console.log('[set-role] Using local serviceAccountKey.json for project:', projectId);
    return initializeApp({ credential: cert(key), projectId });
  }
  if (!explicitProjectId) {
    console.error('Application Default Credentials found, but FIREBASE_PROJECT_ID is not set. Please export FIREBASE_PROJECT_ID.');
    process.exit(1);
  }
  console.log('[set-role] Using application default credentials for project:', explicitProjectId);
  return initializeApp({ credential: applicationDefault(), projectId: explicitProjectId });
}

async function main() {
  const [uid, role] = process.argv.slice(2);
  if (!uid || !role) {
    console.error('Usage: node scripts/set-user-role.mjs <UID> <role>');
    process.exit(1);
  }
  initAdminApp();
  const db = getFirestore();
  const docRef = db.collection('users').doc(uid);
  await docRef.set({ role: String(role).toLowerCase(), updatedAt: new Date() }, { merge: true });
  console.log(`[set-role] Set users/${uid}.role = ${String(role).toLowerCase()}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
