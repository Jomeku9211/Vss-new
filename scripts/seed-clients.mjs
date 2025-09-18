// Seed script to create sample clients for testing
// Usage: node scripts/seed-clients.mjs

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
      console.error('Missing project id. Set FIREBASE_PROJECT_ID or ensure your service account JSON has project_id.');
      process.exit(1);
    }
    console.log('[seed] Using application default credentials for project:', explicitProjectId);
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

  const sampleClients = [
    {
      clientName: 'Rajesh Kumar',
      firmName: 'Kumar Steel Works',
      email: 'rajesh@kumarsteel.com',
      phone: '9876543210',
      address: '123 Industrial Area, Bhopal',
      city: 'Bhopal'
    },
    {
      clientName: 'Priya Sharma',
      firmName: 'Sharma Industries',
      email: 'priya@sharmaind.com',
      phone: '9876543211',
      address: '456 Commercial Street, Indore',
      city: 'Indore'
    },
    {
      clientName: 'Amit Patel',
      firmName: 'Patel Metal Works',
      email: 'amit@patelmetal.com',
      phone: '9876543212',
      address: '789 Business Park, Jabalpur',
      city: 'Jabalpur'
    },
    {
      clientName: 'Sunita Singh',
      firmName: 'Singh Steel Solutions',
      email: 'sunita@singhsteel.com',
      phone: '9876543213',
      address: '321 Manufacturing Zone, Gwalior',
      city: 'Gwalior'
    },
    {
      clientName: 'Vikram Jain',
      firmName: 'Jain Metal Corporation',
      email: 'vikram@jainmetal.com',
      phone: '9876543214',
      address: '654 Industrial Estate, Ujjain',
      city: 'Ujjain'
    }
  ];

  try {
    const batch = db.batch();
    
    for (const client of sampleClients) {
      const clientRef = db.collection('clients').doc();
      batch.set(clientRef, {
        ...client,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
    
    await batch.commit();
    console.log(`Successfully created ${sampleClients.length} sample clients`);
  } catch (error) {
    console.error('Error creating clients:', error);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
