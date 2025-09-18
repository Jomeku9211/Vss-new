# Unified User Management System Design

## 🚨 Current Problem

You're absolutely right! The current system has **redundant collections**:

1. **`users`** - Main user data with roles, email, etc.
2. **`usernames`** - Username to email mapping (redundant!)
3. **`admins`** - Separate admin collection (unnecessary!)

This creates:
- ❌ Data duplication
- ❌ Inconsistent queries
- ❌ Complex maintenance
- ❌ Potential data sync issues
- ❌ Unnecessary Firebase reads/writes

## 🎯 Unified Solution

### **Single Collection: `users`**

```typescript
// Unified User Document Structure
interface User {
  // Core Identity
  uid: string;                    // Firebase Auth UID (document ID)
  email: string;                  // Primary email
  username: string;               // Unique username
  displayName: string;            // Display name
  
  // Authentication
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
  
  // Authorization
  role: 'superadmin' | 'admin' | 'stockmanager' | 'salesmanager' | 'productionincharge' | 'dispatchmanager' | 'user';
  permissions: string[];          // Granular permissions
  
  // Profile
  phone?: string;
  department?: string;
  isActive: boolean;
  
  // Metadata
  createdBy?: string;             // Who created this user
  notes?: string;
}
```

## 🔄 Migration Strategy

### **Phase 1: Create Migration Script**
```typescript
// migrate-user-collections.mjs
async function migrateUserCollections() {
  // 1. Read all users from 'users' collection
  // 2. Read all usernames from 'usernames' collection  
  // 3. Merge data into unified structure
  // 4. Update 'users' collection with complete data
  // 5. Delete 'usernames' collection
  // 6. Update all code references
}
```

### **Phase 2: Update Authentication Code**
```typescript
// Before (Multiple Collections)
const userQuery = query(collection(db, 'users'), where('uid', '==', uid));
const usernameQuery = query(collection(db, 'usernames'), where('username', '==', username));

// After (Single Collection)
const userQuery = query(collection(db, 'users'), where('uid', '==', uid));
const usernameQuery = query(collection(db, 'users'), where('username', '==', username));
```

## 📊 Benefits of Unified System

### **1. Simplified Queries**
```typescript
// Get user by UID
const user = await getDoc(doc(db, 'users', uid));

// Get user by username
const userQuery = query(collection(db, 'users'), where('username', '==', username));
const user = await getDocs(userQuery);

// Get user by email
const userQuery = query(collection(db, 'users'), where('email', '==', email));
const user = await getDocs(userQuery);
```

### **2. Single Source of Truth**
- All user data in one place
- No data synchronization issues
- Easier to maintain and debug

### **3. Better Performance**
- Fewer database reads
- No cross-collection queries
- Faster authentication

### **4. Easier Maintenance**
- One collection to manage
- Simpler backup/restore
- Clear data structure

## 🛠️ Implementation Plan

### **Step 1: Create Migration Script**
```bash
# Create migration script
touch scripts/migrate-user-collections.mjs
```

### **Step 2: Update User Service**
```typescript
// src/lib/userService.ts
export class UserService {
  static async getUserByUid(uid: string): Promise<User | null> {
    const userDoc = await getDoc(doc(db, 'users', uid));
    return userDoc.exists() ? userDoc.data() as User : null;
  }
  
  static async getUserByUsername(username: string): Promise<User | null> {
    const userQuery = query(collection(db, 'users'), where('username', '==', username));
    const snapshot = await getDocs(userQuery);
    return snapshot.empty ? null : snapshot.docs[0].data() as User;
  }
  
  static async getUserByEmail(email: string): Promise<User | null> {
    const userQuery = query(collection(db, 'users'), where('email', '==', email));
    const snapshot = await getDocs(userQuery);
    return snapshot.empty ? null : snapshot.docs[0].data() as User;
  }
}
```

### **Step 3: Update Authentication**
```typescript
// src/lib/authClient.ts
export async function authenticateUser(username: string, password: string) {
  // 1. Get user by username from unified collection
  const user = await UserService.getUserByUsername(username);
  if (!user) throw new Error('User not found');
  
  // 2. Authenticate with Firebase Auth
  const userCredential = await signInWithEmailAndPassword(auth, user.email, password);
  
  // 3. Return user data
  return {
    uid: userCredential.user.uid,
    ...user
  };
}
```

### **Step 4: Update All References**
- Replace `usernames` collection queries with `users` collection
- Remove `admins` collection references
- Update user creation logic
- Update user management UI

## 🎯 Migration Script Example

```typescript
// scripts/migrate-user-collections.mjs
async function migrateUserCollections() {
  console.log('🔄 Starting user collection migration...');
  
  // 1. Get all users
  const usersSnapshot = await db.collection('users').get();
  const usernamesSnapshot = await db.collection('usernames').get();
  
  console.log(`Found ${usersSnapshot.size} users and ${usernamesSnapshot.size} usernames`);
  
  // 2. Create username lookup map
  const usernameMap = new Map();
  usernamesSnapshot.docs.forEach(doc => {
    const data = doc.data();
    usernameMap.set(doc.id, data.email);
  });
  
  // 3. Update users with username data
  const batch = db.batch();
  let updatedCount = 0;
  
  for (const userDoc of usersSnapshot.docs) {
    const userData = userDoc.data();
    const email = userData.email;
    
    // Find username for this email
    const username = Array.from(usernameMap.entries())
      .find(([_, userEmail]) => userEmail === email)?.[0];
    
    if (username && !userData.username) {
      batch.update(userDoc.ref, { username });
      updatedCount++;
    }
  }
  
  await batch.commit();
  console.log(`✅ Updated ${updatedCount} users with username data`);
  
  // 4. Delete usernames collection
  const deleteBatch = db.batch();
  usernamesSnapshot.docs.forEach(doc => {
    deleteBatch.delete(doc.ref);
  });
  await deleteBatch.commit();
  
  console.log('✅ Deleted usernames collection');
  console.log('🎉 Migration completed successfully!');
}
```

## 📈 Expected Results

### **Before Migration:**
- 3 collections: `users`, `usernames`, `admins`
- Complex cross-collection queries
- Data duplication
- Maintenance overhead

### **After Migration:**
- 1 collection: `users`
- Simple, fast queries
- Single source of truth
- Easy maintenance

## 🚀 Next Steps

1. **Create migration script** ✅
2. **Test migration on development database**
3. **Update all authentication code**
4. **Update user management UI**
5. **Run migration on production**
6. **Monitor and verify results**

This unified approach will make your user management system much cleaner, faster, and easier to maintain!
