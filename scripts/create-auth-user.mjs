// Create Firebase Auth user script
// Usage: node scripts/create-auth-user.mjs

import { initializeApp, applicationDefault, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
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
    console.log('[auth] Using credentials file for project:', projectId);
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
    console.log('[auth] Using local serviceAccountKey.json for project:', projectId);
    return initializeApp({ credential: cert(key), projectId });
  }
  
  // try application default
  try {
    if (!explicitProjectId) {
      console.error('Missing project id. Set FIREBASE_PROJECT_ID or ensure your service account JSON has project_id.');
      process.exit(1);
    }
    console.log('[auth] Using application default credentials for project:', explicitProjectId);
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
  const auth = getAuth();

  try {
    // Check if superadmin auth user already exists
    let superadminUid;
    try {
      const userRecord = await auth.getUserByEmail('superadmin@vsssteels.com');
      superadminUid = userRecord.uid;
      console.log('Superadmin auth user already exists with UID:', superadminUid);
    } catch (error) {
      // User doesn't exist, create it
      console.log('Creating superadmin auth user...');
      const userRecord = await auth.createUser({
        email: 'superadmin@vsssteels.com',
        password: 'admin123',
        displayName: 'Super Admin',
        emailVerified: true
      });
      superadminUid = userRecord.uid;
      console.log('Created superadmin auth user with UID:', superadminUid);
    }

    // Update the Firestore user document with the auth UID
    const superadminSnapshot = await db.collection('users').where('email', '==', 'superadmin@vsssteels.com').get();
    
    if (!superadminSnapshot.empty) {
      const superadminDoc = superadminSnapshot.docs[0];
      await superadminDoc.ref.update({
        uid: superadminUid,
        updatedAt: new Date()
      });
      console.log('Updated Firestore user with auth UID');
    } else {
      // Create new Firestore user document
      await db.collection('users').doc(superadminUid).set({
        email: 'superadmin@vsssteels.com',
        name: 'Super Admin',
        role: 'superadmin',
        status: 'active',
        username: 'superadmin',
        phoneNo: '9999999999',
        avatar: 'https://ui-avatars.com/api/?name=Super+Admin&background=1A263B&color=fff',
        uid: superadminUid,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log('Created new Firestore user document');
    }

    console.log('\n=== LOGIN CREDENTIALS ===');
    console.log('Email: superadmin@vsssteels.com');
    console.log('Password: admin123');
    console.log('Role: superadmin');

  } catch (error) {
    console.error('Error creating auth user:', error);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
