import type { User } from 'firebase/auth';
import { Firestore, doc, getDoc, collection, query, where, getDocs, limit } from 'firebase/firestore';

export type AdminCheck = { isAdmin: boolean; isSuperAdmin: boolean };

// Determine if a user is admin using only the users collection (and mock fallback).
export async function checkAdmin(user: User, db: Firestore): Promise<AdminCheck> {
  const email = (user.email || '').toLowerCase();
  const localPart = (email.split('@')[0] || (email || ''))?.toLowerCase();
  const isMock = (import.meta.env.VITE_AUTH_TEST_MODE as string | undefined) === 'mock';

  // Mock fallback for E2E: vivekptr is always superadmin
  if (isMock && localPart === 'vivekptr') {
    return { isAdmin: true, isSuperAdmin: true };
  }

  const parseRole = (val: string | undefined): { isAdmin: boolean; isSuperAdmin: boolean } => {
    const r = (val || '').toLowerCase().replace(/\s+|-/g, '');
    if (r === 'superadmin' || r === 'owner') return { isAdmin: true, isSuperAdmin: true };
    if (r === 'admin' || r === 'stockmanager' || r === 'stockmanager') return { isAdmin: true, isSuperAdmin: false };
    return { isAdmin: false, isSuperAdmin: false };
  };

  try {
    // Prefer users/{uid} to mirror security rules
    const uref = doc(db, 'users', user.uid);
    const usnap = await getDoc(uref);
    if (usnap.exists()) {
      const data = usnap.data() as any;
      const roleRes = parseRole(data.role as string | undefined);
      if (roleRes.isAdmin) return roleRes;
    }
  } catch {}

  // Fallback: look up by email when uid doc is missing (legacy data)
  try {
    if (email) {
      const qref = query(collection(db, 'users'), where('email', '==', email), limit(1));
      const qsnap = await getDocs(qref);
      if (!qsnap.empty) {
        const data = qsnap.docs[0].data() as any;
        const roleRes = parseRole(data.role as string | undefined);
        if (roleRes.isAdmin) return roleRes;
      }
    }
  } catch {}

  return { isAdmin: false, isSuperAdmin: false };
}
