import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from './firebase';

const isMock = (import.meta.env.VITE_AUTH_TEST_MODE as string | undefined) === 'mock';

type MinimalUser = Pick<User, 'email'> | { email: string | null };

// Simple in-memory mock state for tests
let mockCurrentUser: MinimalUser | null = null;
const mockListeners: Array<(u: MinimalUser | null) => void> = [];

export function buildLoginEmail(username: string): string {
  const u = username.trim();
  return u;
}

async function resolveLoginIdentifier(username: string): Promise<string> {
  const u = username.trim();
  if (u.includes('@')) return u; // already an email
  
  // Try to find user by username in users collection
  try {
    if (!db) throw new Error('db-not-ready');
    const { collection, query, where, getDocs } = await import('firebase/firestore');
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('username', '==', u));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const userDoc = querySnapshot.docs[0];
      const userData = userDoc.data();
      const email = userData.email;
      if (email && email.includes('@')) return email;
    }
  } catch (e) {
    // If query fails, fall through to domain fallback
  }
  
  // Fallback: use env domain if configured
  const envDomain = (import.meta.env.VITE_LOGIN_EMAIL_DOMAIN as string | undefined) || '';
  if (envDomain) return `${u}@${envDomain}`;
  
  // If mock mode, allow raw username through
  const isMock = (import.meta.env.VITE_AUTH_TEST_MODE as string | undefined) === 'mock';
  if (isMock) return u;
  
  throw new Error('Username not found. Ask admin to map your username or enter full email.');
}

export async function signInWithPassword(username: string, password: string) {
  const identifier = await resolveLoginIdentifier(username);
  if (isMock) {
    mockCurrentUser = { email: identifier } as any;
    mockListeners.forEach((cb) => cb(mockCurrentUser));
    return { user: mockCurrentUser } as any;
  }
  const { signInWithEmailAndPassword } = await import('firebase/auth');
  return signInWithEmailAndPassword(auth!, identifier, password);
}

export function onAuth(cb: (user: MinimalUser | null) => void) {
  if (isMock) {
    mockListeners.push(cb);
    // notify soon for initial state
    setTimeout(() => cb(mockCurrentUser), 0);
    return () => {
      const i = mockListeners.indexOf(cb);
      if (i >= 0) mockListeners.splice(i, 1);
    };
  }
  // If auth is not ready, no-op unsubscribe and schedule a null callback
  if (!auth) {
    setTimeout(() => cb(null), 0);
    return () => {};
  }
  return onAuthStateChanged(auth, cb as any);
}
