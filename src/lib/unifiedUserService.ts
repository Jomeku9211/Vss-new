// Unified User Service - Single collection approach
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  type DocumentData,
  type QuerySnapshot
} from 'firebase/firestore';
import { db } from './firebase';

// Unified User Interface
export interface UnifiedUser {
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

// User Role Enum
export enum UserRole {
  SUPERADMIN = 'superadmin',
  ADMIN = 'admin',
  STOCKMANAGER = 'stockmanager',
  SALESMANAGER = 'salesmanager',
  PRODUCTIONINCHARGE = 'productionincharge',
  DISPATCHMANAGER = 'dispatchmanager',
  USER = 'user'
}

// Permission Enum
export enum UserPermission {
  // User Management
  CREATE_USERS = 'create_users',
  EDIT_USERS = 'edit_users',
  DELETE_USERS = 'delete_users',
  VIEW_USERS = 'view_users',
  
  // Stock Management
  CREATE_STOCKS = 'create_stocks',
  EDIT_STOCKS = 'edit_stocks',
  DELETE_STOCKS = 'delete_stocks',
  VIEW_STOCKS = 'view_stocks',
  
  // Order Management
  CREATE_ORDERS = 'create_orders',
  EDIT_ORDERS = 'edit_orders',
  DELETE_ORDERS = 'delete_orders',
  VIEW_ORDERS = 'view_orders',
  
  // Reports
  VIEW_REPORTS = 'view_reports',
  EXPORT_REPORTS = 'export_reports',
  
  // System
  SYSTEM_ADMIN = 'system_admin',
  BACKUP_DATA = 'backup_data'
}

// Role-based permissions mapping
export const ROLE_PERMISSIONS: Record<UserRole, UserPermission[]> = {
  [UserRole.SUPERADMIN]: Object.values(UserPermission),
  [UserRole.ADMIN]: [
    UserPermission.CREATE_USERS,
    UserPermission.EDIT_USERS,
    UserPermission.VIEW_USERS,
    UserPermission.CREATE_STOCKS,
    UserPermission.EDIT_STOCKS,
    UserPermission.DELETE_STOCKS,
    UserPermission.VIEW_STOCKS,
    UserPermission.CREATE_ORDERS,
    UserPermission.EDIT_ORDERS,
    UserPermission.DELETE_ORDERS,
    UserPermission.VIEW_ORDERS,
    UserPermission.VIEW_REPORTS,
    UserPermission.EXPORT_REPORTS
  ],
  [UserRole.STOCKMANAGER]: [
    UserPermission.CREATE_STOCKS,
    UserPermission.EDIT_STOCKS,
    UserPermission.DELETE_STOCKS,
    UserPermission.VIEW_STOCKS,
    UserPermission.VIEW_ORDERS,
    UserPermission.VIEW_REPORTS
  ],
  [UserRole.SALESMANAGER]: [
    UserPermission.CREATE_ORDERS,
    UserPermission.EDIT_ORDERS,
    UserPermission.VIEW_ORDERS,
    UserPermission.VIEW_STOCKS,
    UserPermission.VIEW_REPORTS
  ],
  [UserRole.PRODUCTIONINCHARGE]: [
    UserPermission.VIEW_ORDERS,
    UserPermission.EDIT_ORDERS,
    UserPermission.VIEW_STOCKS,
    UserPermission.VIEW_REPORTS
  ],
  [UserRole.DISPATCHMANAGER]: [
    UserPermission.VIEW_ORDERS,
    UserPermission.EDIT_ORDERS,
    UserPermission.VIEW_STOCKS,
    UserPermission.VIEW_REPORTS
  ],
  [UserRole.USER]: [
    UserPermission.VIEW_ORDERS,
    UserPermission.VIEW_STOCKS
  ]
};

export class UnifiedUserService {
  private static readonly COLLECTION_NAME = 'users';

  // Get user by UID (most common case)
  static async getUserByUid(uid: string): Promise<UnifiedUser | null> {
    try {
      if (!db) throw new Error('Database not initialized');
      
      const userDoc = await getDoc(doc(db, this.COLLECTION_NAME, uid));
      return userDoc.exists() ? this.mapDocumentToUser(userDoc) : null;
    } catch (error) {
      console.error('Error getting user by UID:', error);
      return null;
    }
  }

  // Get user by username
  static async getUserByUsername(username: string): Promise<UnifiedUser | null> {
    try {
      if (!db) throw new Error('Database not initialized');
      
      const userQuery = query(
        collection(db, this.COLLECTION_NAME), 
        where('username', '==', username),
        limit(1)
      );
      const snapshot = await getDocs(userQuery);
      return snapshot.empty ? null : this.mapDocumentToUser(snapshot.docs[0]);
    } catch (error) {
      console.error('Error getting user by username:', error);
      return null;
    }
  }

  // Get user by email
  static async getUserByEmail(email: string): Promise<UnifiedUser | null> {
    try {
      if (!db) throw new Error('Database not initialized');
      
      const userQuery = query(
        collection(db, this.COLLECTION_NAME), 
        where('email', '==', email),
        limit(1)
      );
      const snapshot = await getDocs(userQuery);
      return snapshot.empty ? null : this.mapDocumentToUser(snapshot.docs[0]);
    } catch (error) {
      console.error('Error getting user by email:', error);
      return null;
    }
  }

  // Get all users
  static async getAllUsers(): Promise<UnifiedUser[]> {
    try {
      if (!db) throw new Error('Database not initialized');
      
      const userQuery = query(
        collection(db, this.COLLECTION_NAME),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(userQuery);
      return snapshot.docs.map(doc => this.mapDocumentToUser(doc));
    } catch (error) {
      console.error('Error getting all users:', error);
      return [];
    }
  }

  // Get users by role
  static async getUsersByRole(role: UserRole): Promise<UnifiedUser[]> {
    try {
      if (!db) throw new Error('Database not initialized');
      
      const userQuery = query(
        collection(db, this.COLLECTION_NAME),
        where('role', '==', role),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(userQuery);
      return snapshot.docs.map(doc => this.mapDocumentToUser(doc));
    } catch (error) {
      console.error('Error getting users by role:', error);
      return [];
    }
  }

  // Create new user
  static async createUser(userData: Omit<UnifiedUser, 'uid' | 'createdAt' | 'updatedAt'>): Promise<string | null> {
    try {
      if (!db) throw new Error('Database not initialized');
      
      const now = new Date();
      const userDoc = {
        ...userData,
        createdAt: now,
        updatedAt: now,
        permissions: userData.permissions || ROLE_PERMISSIONS[userData.role] || []
      };
      
      const docRef = await addDoc(collection(db, this.COLLECTION_NAME), userDoc);
      return docRef.id;
    } catch (error) {
      console.error('Error creating user:', error);
      return null;
    }
  }

  // Update user
  static async updateUser(uid: string, updateData: Partial<UnifiedUser>): Promise<boolean> {
    try {
      if (!db) throw new Error('Database not initialized');
      
      const userRef = doc(db, this.COLLECTION_NAME, uid);
      const updatePayload = {
        ...updateData,
        updatedAt: new Date()
      };
      
      await updateDoc(userRef, updatePayload);
      return true;
    } catch (error) {
      console.error('Error updating user:', error);
      return false;
    }
  }

  // Delete user
  static async deleteUser(uid: string): Promise<boolean> {
    try {
      if (!db) throw new Error('Database not initialized');
      
      await deleteDoc(doc(db, this.COLLECTION_NAME, uid));
      return true;
    } catch (error) {
      console.error('Error deleting user:', error);
      return false;
    }
  }

  // Check if username is available
  static async isUsernameAvailable(username: string): Promise<boolean> {
    try {
      const user = await this.getUserByUsername(username);
      return user === null;
    } catch (error) {
      console.error('Error checking username availability:', error);
      return false;
    }
  }

  // Check if email is available
  static async isEmailAvailable(email: string): Promise<boolean> {
    try {
      const user = await this.getUserByEmail(email);
      return user === null;
    } catch (error) {
      console.error('Error checking email availability:', error);
      return false;
    }
  }

  // Update last login
  static async updateLastLogin(uid: string): Promise<boolean> {
    try {
      return await this.updateUser(uid, { lastLoginAt: new Date() });
    } catch (error) {
      console.error('Error updating last login:', error);
      return false;
    }
  }

  // Check user permissions
  static hasPermission(user: UnifiedUser, permission: UserPermission): boolean {
    return user.permissions.includes(permission);
  }

  // Check if user has role
  static hasRole(user: UnifiedUser, role: UserRole): boolean {
    return user.role === role;
  }

  // Check if user is admin
  static isAdmin(user: UnifiedUser): boolean {
    return [UserRole.SUPERADMIN, UserRole.ADMIN].includes(user.role);
  }

  // Check if user is active
  static isActive(user: UnifiedUser): boolean {
    return user.isActive;
  }

  // Map Firestore document to UnifiedUser
  private static mapDocumentToUser(doc: any): UnifiedUser {
    const data = doc.data();
    return {
      uid: doc.id,
      email: data.email || '',
      username: data.username || '',
      displayName: data.displayName || data.name || '',
      emailVerified: data.emailVerified || false,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
      lastLoginAt: data.lastLoginAt?.toDate(),
      role: data.role || UserRole.USER,
      permissions: data.permissions || ROLE_PERMISSIONS[data.role] || [],
      phone: data.phone,
      department: data.department,
      isActive: data.isActive !== undefined ? data.isActive : true,
      createdBy: data.createdBy,
      notes: data.notes
    };
  }
}

// Helper functions for backward compatibility
export const getUserByUid = UnifiedUserService.getUserByUid;
export const getUserByUsername = UnifiedUserService.getUserByUsername;
export const getUserByEmail = UnifiedUserService.getUserByEmail;
export const getAllUsers = UnifiedUserService.getAllUsers;
export const createUser = UnifiedUserService.createUser;
export const updateUser = UnifiedUserService.updateUser;
export const deleteUser = UnifiedUserService.deleteUser;
