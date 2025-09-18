// Check user role script
// Usage: node scripts/check-user-role.mjs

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
    console.log('[check] Using credentials file for project:', projectId);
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
    console.log('[check] Using local serviceAccountKey.json for project:', projectId);
    return initializeApp({ credential: cert(key), projectId });
  }
  
  // try application default
  try {
    if (!explicitProjectId) {
      console.error('Missing project id. Set FIREBASE_PROJECT_ID or ensure your service account JSON has project_id.');
      process.exit(1);
    }
    console.log('[check] Using application default credentials for project:', explicitProjectId);
    return initializeApp({ credential: applicationDefault(), projectId: explicitProjectId });
  } catch (err) {
    console.error('Failed to initialize Firebase Admin SDK:', err.message);
    console.error('Please set GOOGLE_APPLICATION_CREDENTIALS or place serviceAccountKey.json in the project root.');
    process.exit(1);
  }
}

async function main() {
  initAdminApp();
  const db = getFirestore();

  try {
    console.log('\n=== CHECKING ALL USERS AND THEIR ROLES ===');
    const usersSnapshot = await db.collection('users').get();
    console.log(`Found ${usersSnapshot.size} users`);
    
    usersSnapshot.docs.forEach((doc, index) => {
      const data = doc.data();
      console.log(`\nUser ${index + 1}:`);
      console.log('ID:', doc.id);
      console.log('Email:', data.email);
      console.log('Name:', data.name);
      console.log('Role:', data.role);
      console.log('Status:', data.status);
    });

    // Check if there are any users with superadmin role
    const superAdmins = usersSnapshot.docs.filter(doc => {
      const data = doc.data();
      return data.role === 'superadmin' || data.role === 'Super Admin';
    });
    
    console.log(`\n=== SUPERADMINS FOUND: ${superAdmins.length} ===`);
    superAdmins.forEach((doc, index) => {
      const data = doc.data();
      console.log(`SuperAdmin ${index + 1}: ${data.email} (${data.name})`);
    });

  } catch (error) {
    console.error('Error checking users:', error);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
