const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

const app = initializeApp({
  credential: cert(require('./vsssteels-firebase-adminsdk-fbsvc-3bc7f40a45.json')),
  projectId: 'vsssteels'
});

const db = getFirestore(app);

async function consolidateUsers() {
  try {
    console.log('=== CONSOLIDATING USER DATA ===');
    
    // Get all users
    const usersSnapshot = await db.collection('users').get();
    console.log('Found', usersSnapshot.size, 'users');
    
    // Update users to ensure they have all required fields
    for (const doc of usersSnapshot.docs) {
      const userData = doc.data();
      const updates = {};
      
      // Ensure username field exists
      if (!userData.username && userData.email) {
        updates.username = userData.email.split('@')[0];
      }
      
      // Ensure name field exists
      if (!userData.name && userData.displayName) {
        updates.name = userData.displayName;
      }
      
      // Ensure status field exists
      if (!userData.status) {
        updates.status = 'active';
      }
      
      // Update if needed
      if (Object.keys(updates).length > 0) {
        await doc.ref.update(updates);
        console.log('Updated user:', userData.email || userData.username, 'with:', updates);
      }
    }
    
    console.log('\n=== DELETING USERNAMES COLLECTION ===');
    // Delete all documents in usernames collection
    const usernamesSnapshot = await db.collection('usernames').get();
    const batch = db.batch();
    
    usernamesSnapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });
    
    await batch.commit();
    console.log('Deleted', usernamesSnapshot.size, 'username mappings');
    
    console.log('\n=== FINAL USERS COLLECTION ===');
    const finalUsersSnapshot = await db.collection('users').get();
    finalUsersSnapshot.forEach(doc => {
      const data = doc.data();
      console.log('Username:', data.username, '| Email:', data.email, '| Role:', data.role);
    });
    
    console.log('\n✅ Consolidation complete! Users collection now contains all user data.');
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

consolidateUsers();
