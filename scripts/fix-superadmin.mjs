// Fix superadmin user script
// Usage: node scripts/fix-superadmin.mjs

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
    console.log('[fix] Using credentials file for project:', projectId);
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
    console.log('[fix] Using local serviceAccountKey.json for project:', projectId);
    return initializeApp({ credential: cert(key), projectId });
  }
  
  // try application default
  try {
    if (!explicitProjectId) {
      console.error('Missing project id. Set FIREBASE_PROJECT_ID or ensure your service account JSON has project_id.');
      process.exit(1);
    }
    console.log('[fix] Using application default credentials for project:', explicitProjectId);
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
    // Find the superadmin user
    const superadminSnapshot = await db.collection('users').where('role', '==', 'superadmin').get();
    
    if (superadminSnapshot.empty) {
      console.log('No superadmin found, creating one...');
      const superadminRef = db.collection('users').doc();
      await superadminRef.set({
        email: 'superadmin@vsssteels.com',
        name: 'Super Admin',
        role: 'superadmin',
        status: 'active',
        username: 'superadmin',
        phoneNo: '9999999999',
        avatar: 'https://ui-avatars.com/api/?name=Super+Admin&background=1A263B&color=fff',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log('Created superadmin user with ID:', superadminRef.id);
    } else {
      const superadminDoc = superadminSnapshot.docs[0];
      const data = superadminDoc.data();
      
      // Update the superadmin with complete data
      await superadminDoc.ref.update({
        email: data.email || 'superadmin@vsssteels.com',
        name: data.name || 'Super Admin',
        role: 'superadmin',
        status: 'active',
        username: data.username || 'superadmin',
        phoneNo: data.phoneNo || '9999999999',
        avatar: data.avatar || 'https://ui-avatars.com/api/?name=Super+Admin&background=1A263B&color=fff',
        updatedAt: new Date()
      });
      console.log('Updated superadmin user with ID:', superadminDoc.id);
    }

    // Also fix other users with missing data
    const allUsersSnapshot = await db.collection('users').get();
    
    for (const doc of allUsersSnapshot.docs) {
      const data = doc.data();
      const updates = {};
      
      if (!data.email) {
        updates.email = data.username ? `${data.username}@vsssteels.com` : `user${doc.id}@vsssteels.com`;
      }
      if (!data.name) {
        updates.name = data.username || 'User';
      }
      if (!data.status) {
        updates.status = 'active';
      }
      if (!data.avatar) {
        updates.avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name || data.username || 'User')}&background=1A263B&color=fff`;
      }
      if (!data.phoneNo) {
        updates.phoneNo = '9999999999';
      }
      
      if (Object.keys(updates).length > 0) {
        updates.updatedAt = new Date();
        await doc.ref.update(updates);
        console.log(`Updated user ${doc.id} with missing fields`);
      }
    }

    console.log('All users have been fixed!');

  } catch (error) {
    console.error('Error fixing users:', error);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
