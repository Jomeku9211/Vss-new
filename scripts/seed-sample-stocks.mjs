// Seed script to create sample stock data for testing
// Usage: node scripts/seed-sample-stocks.mjs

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

  const sampleStocks = [
    {
      product: 'GP Sheet',
      company: 'JSW',
      grade: 'PRIME',
      color: 'REG',
      coating: '80',
      temper: 'T2',
      guardFilm: 'Yes',
      thickness: 0.5,
      width: 1000,
      length: 2000,
      weight: 1000,
      pricePerKg: 120,
      productKey: 'GP_Sheet_JSW_PRIME_REG_80_T2_Yes_0.5_1000_2000',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      product: 'GP Coil',
      company: 'JSW',
      grade: 'PRIME',
      color: 'REG',
      coating: '80',
      temper: 'T2',
      guardFilm: 'Yes',
      thickness: 0.5,
      width: 1000,
      length: 2000,
      weight: 2000,
      productKey: 'GP_Coil_JSW_PRIME_REG_80_T2_Yes_0.5_1000_2000',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      product: 'HR Sheet',
      company: 'TATA',
      grade: 'PRIME',
      color: 'REG',
      coating: '70',
      temper: 'T1',
      guardFilm: 'No',
      thickness: 1.0,
      width: 1200,
      length: 2500,
      weight: 1500,
      productKey: 'HR_Sheet_TATA_PRIME_REG_70_T1_No_1.0_1200_2500',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      product: 'HR Coil',
      company: 'TATA',
      grade: 'PRIME',
      color: 'REG',
      coating: '70',
      temper: 'T1',
      guardFilm: 'No',
      thickness: 1.0,
      width: 1200,
      length: 2500,
      weight: 3000,
      productKey: 'HR_Coil_TATA_PRIME_REG_70_T1_No_1.0_1200_2500',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      product: 'GC Sheet',
      company: 'AMNS',
      grade: 'PRIME',
      color: 'BLUE',
      coating: '90',
      temper: 'T3',
      guardFilm: 'Yes',
      thickness: 0.8,
      width: 1100,
      length: 2200,
      weight: 1200,
      productKey: 'GC_Sheet_AMNS_PRIME_BLUE_90_T3_Yes_0.8_1100_2200',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      product: 'GC Coil',
      company: 'AMNS',
      grade: 'PRIME',
      color: 'BLUE',
      coating: '90',
      temper: 'T3',
      guardFilm: 'Yes',
      thickness: 0.8,
      width: 1100,
      length: 2200,
      weight: 2500,
      productKey: 'GC_Coil_AMNS_PRIME_BLUE_90_T3_Yes_0.8_1100_2200',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  try {
    const batch = db.batch();
    
    for (const stock of sampleStocks) {
      // Add random pricing to each stock item
      const stockWithPricing = {
        ...stock,
        pricePerKg: Math.floor(Math.random() * 200) + 50 // Random price between 50-250 per kg
      };
      const stockRef = db.collection('stocks').doc(stock.productKey);
      batch.set(stockRef, stockWithPricing);
    }
    
    await batch.commit();
    console.log(`Successfully created ${sampleStocks.length} sample stock items`);
  } catch (error) {
    console.error('Error creating stocks:', error);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
