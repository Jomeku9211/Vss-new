// Debug script to check what's actually in the database
// Usage: node scripts/debug-database.mjs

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
    console.log('[debug] Using credentials file for project:', projectId);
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
    console.log('[debug] Using local serviceAccountKey.json for project:', projectId);
    return initializeApp({ credential: cert(key), projectId });
  }
  
  // try application default
  try {
    if (!explicitProjectId) {
      console.error('Missing project id. Set FIREBASE_PROJECT_ID or ensure your service account JSON has project_id.');
      process.exit(1);
    }
    console.log('[debug] Using application default credentials for project:', explicitProjectId);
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
    console.log('\n=== CHECKING STOCKS COLLECTION ===');
    const stocksSnapshot = await db.collection('stocks').get();
    console.log(`Found ${stocksSnapshot.size} stocks`);
    
    if (stocksSnapshot.size > 0) {
      console.log('\nFirst stock document:');
      const firstStock = stocksSnapshot.docs[0];
      console.log('ID:', firstStock.id);
      console.log('Data:', JSON.stringify(firstStock.data(), null, 2));
    }

    console.log('\n=== CHECKING USERS COLLECTION ===');
    const usersSnapshot = await db.collection('users').get();
    console.log(`Found ${usersSnapshot.size} users`);
    
    if (usersSnapshot.size > 0) {
      console.log('\nFirst user document:');
      const firstUser = usersSnapshot.docs[0];
      console.log('ID:', firstUser.id);
      console.log('Data:', JSON.stringify(firstUser.data(), null, 2));
    }

    console.log('\n=== CHECKING CLIENTS COLLECTION ===');
    const clientsSnapshot = await db.collection('clients').get();
    console.log(`Found ${clientsSnapshot.size} clients`);
    
    if (clientsSnapshot.size > 0) {
      console.log('\nFirst client document:');
      const firstClient = clientsSnapshot.docs[0];
      console.log('ID:', firstClient.id);
      console.log('Data:', JSON.stringify(firstClient.data(), null, 2));
    }

  } catch (error) {
    console.error('Error checking database:', error);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
