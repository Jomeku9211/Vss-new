// Migration script to consolidate user collections
// Usage: node scripts/migrate-user-collections.mjs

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
    console.log('[migration] Using credentials file for project:', projectId);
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
    console.log('[migration] Using local serviceAccountKey.json for project:', projectId);
    return initializeApp({ credential: cert(key), projectId });
  }
  
  // try application default
  try {
    if (!explicitProjectId) {
      console.error('Missing project id. Set FIREBASE_PROJECT_ID or ensure your service account JSON has project_id.');
      process.exit(1);
    }
    console.log('[migration] Using application default credentials for project:', explicitProjectId);
    return initializeApp({ credential: applicationDefault(), projectId: explicitProjectId });
  } catch (err) {
    console.error('Failed to initialize Firebase Admin SDK:', err.message);
    console.error('Please set GOOGLE_APPLICATION_CREDENTIALS or place serviceAccountKey.json in the project root.');
    process.exit(1);
  }
}

async function migrateUserCollections() {
  console.log('🔄 Starting user collection migration...');
  console.log('📊 This will consolidate users, usernames, and admins into a single users collection');
  
  initAdminApp();
  const db = getFirestore();
  
  try {
    // 1. Get all users from users collection
    console.log('\n📋 Step 1: Reading users collection...');
    const usersSnapshot = await db.collection('users').get();
    console.log(`Found ${usersSnapshot.size} users`);
    
    // 2. Get all usernames from usernames collection
    console.log('\n📋 Step 2: Reading usernames collection...');
    const usernamesSnapshot = await db.collection('usernames').get();
    console.log(`Found ${usernamesSnapshot.size} usernames`);
    
    // 3. Check if admins collection exists
    console.log('\n📋 Step 3: Checking admins collection...');
    const adminsSnapshot = await db.collection('admins').get();
    console.log(`Found ${adminsSnapshot.size} admins`);
    
    // 4. Create username lookup map
    console.log('\n🔗 Step 4: Creating username lookup map...');
    const usernameMap = new Map();
    usernamesSnapshot.docs.forEach(doc => {
      const data = doc.data();
      usernameMap.set(doc.id, data.email);
    });
    console.log(`Created lookup map for ${usernameMap.size} usernames`);
    
    // 5. Create admin lookup map
    console.log('\n🔗 Step 5: Creating admin lookup map...');
    const adminMap = new Map();
    adminsSnapshot.docs.forEach(doc => {
      const data = doc.data();
      adminMap.set(doc.id, data);
    });
    console.log(`Created lookup map for ${adminMap.size} admins`);
    
    // 6. Update users with missing data
    console.log('\n🔄 Step 6: Updating users with missing data...');
    const batch = db.batch();
    let updatedCount = 0;
    let addedUsernameCount = 0;
    let addedAdminDataCount = 0;
    
    for (const userDoc of usersSnapshot.docs) {
      const userData = userDoc.data();
      const email = userData.email;
      const uid = userDoc.id;
      
      let needsUpdate = false;
      const updateData = {};
      
      // Add username if missing
      if (!userData.username) {
        const username = Array.from(usernameMap.entries())
          .find(([_, userEmail]) => userEmail === email)?.[0];
        
        if (username) {
          updateData.username = username;
          needsUpdate = true;
          addedUsernameCount++;
        }
      }
      
      // Add admin data if user is in admins collection
      if (adminMap.has(uid)) {
        const adminData = adminMap.get(uid);
        if (adminData.role && adminData.role !== userData.role) {
          updateData.role = adminData.role;
          needsUpdate = true;
          addedAdminDataCount++;
        }
        
        // Add any other admin-specific fields
        if (adminData.permissions && !userData.permissions) {
          updateData.permissions = adminData.permissions;
          needsUpdate = true;
        }
      }
      
      // Add isActive field if missing
      if (userData.isActive === undefined) {
        updateData.isActive = true;
        needsUpdate = true;
      }
      
      // Add updatedAt if missing
      if (!userData.updatedAt) {
        updateData.updatedAt = new Date();
        needsUpdate = true;
      }
      
      if (needsUpdate) {
        batch.update(userDoc.ref, updateData);
        updatedCount++;
      }
    }
    
    if (updatedCount > 0) {
      await batch.commit();
      console.log(`✅ Updated ${updatedCount} users`);
      console.log(`   - Added usernames: ${addedUsernameCount}`);
      console.log(`   - Added admin data: ${addedAdminDataCount}`);
    } else {
      console.log('ℹ️  No users needed updating');
    }
    
    // 7. Create backup of old collections (optional)
    console.log('\n💾 Step 7: Creating backup of old collections...');
    const backupData = {
      users: usersSnapshot.docs.map(doc => ({ id: doc.id, data: doc.data() })),
      usernames: usernamesSnapshot.docs.map(doc => ({ id: doc.id, data: doc.data() })),
      admins: adminsSnapshot.docs.map(doc => ({ id: doc.id, data: doc.data() })),
      migratedAt: new Date().toISOString()
    };
    
    const backupPath = `backup-user-collections-${Date.now()}.json`;
    fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2));
    console.log(`✅ Backup created: ${backupPath}`);
    
    // 8. Optionally delete old collections when requested
    console.log('\n⚠️  Step 8: Clean up old collections');
    const shouldDelete = String(process.env.DELETE_LEGACY || '').toLowerCase() === '1' || String(process.env.DELETE_LEGACY || '').toLowerCase() === 'true';
    if (shouldDelete) {
      console.log('DELETE_LEGACY=1 set — deleting old collections...');
      const delBatch1 = db.batch();
      usernamesSnapshot.docs.forEach(doc => delBatch1.delete(doc.ref));
      await delBatch1.commit();
      console.log('✅ Deleted usernames collection');

      if (!adminsSnapshot.empty) {
        const delBatch2 = db.batch();
        adminsSnapshot.docs.forEach(doc => delBatch2.delete(doc.ref));
        await delBatch2.commit();
        console.log('✅ Deleted admins collection');
      }
    } else {
      console.log('🛡️  Safety mode: Not deleting old collections automatically');
      if (usernamesSnapshot.size > 0) console.log(`   - usernames still present (${usernamesSnapshot.size} docs)`);
      if (adminsSnapshot.size > 0) console.log(`   - admins still present (${adminsSnapshot.size} docs)`);
      console.log('Set DELETE_LEGACY=1 to remove them automatically after backup.');
    }
    
    console.log('\n🎉 Migration completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Users processed: ${usersSnapshot.size}`);
    console.log(`   - Users updated: ${updatedCount}`);
    console.log(`   - Usernames mapped: ${addedUsernameCount}`);
    console.log(`   - Admin data merged: ${addedAdminDataCount}`);
    console.log(`   - Backup created: ${backupPath}`);
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

// Run migration
migrateUserCollections().catch((e) => {
  console.error('❌ Migration error:', e);
  process.exit(1);
});
