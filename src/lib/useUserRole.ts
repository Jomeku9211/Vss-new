import { useEffect, useState } from 'react';
import { onAuth } from './authClient';
import { db } from './firebase';
import { doc, getDoc } from 'firebase/firestore';

export type AppRole = 'superadmin' | 'admin' | 'stockmanager' | 'user' | 'guest';

export function useUserRole() {
  const [role, setRole] = useState<AppRole>('guest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuth(async (user: any) => {
      if (!user) {
        setRole('guest');
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const uid = (user as any).uid || null;
        const email = ((user as any).email || '').toLowerCase();
        const localPart = (email.split('@')[0] || email).toLowerCase();
        const isMock = (import.meta.env.VITE_AUTH_TEST_MODE as string | undefined) === 'mock';
        if (isMock && localPart === 'vivekptr') {
          setRole('superadmin');
          setLoading(false);
          return;
        }
        if (uid) {
          // Query users collection by UID field instead of document ID
          const { collection, query, where, getDocs } = await import('firebase/firestore');
          const usersRef = collection(db!, 'users');
          const q = query(usersRef, where('uid', '==', uid));
          const querySnapshot = await getDocs(q);
          
          console.log('[useUserRole] Looking for UID:', uid);
          console.log('[useUserRole] Found documents:', querySnapshot.size);
          
          if (!querySnapshot.empty) {
            const userDoc = querySnapshot.docs[0];
            const userData = userDoc.data();
            const r = userData.role as string | undefined;
            const norm = (r || '').toLowerCase();
            console.log('[useUserRole] User data:', { username: userData.username, role: r, normalized: norm });
            if (norm === 'superadmin') setRole('superadmin');
            else if (norm === 'admin') setRole('admin');
            else if (norm === 'stockmanager' || norm === 'stock manager') setRole('stockmanager');
            else setRole('user');
          } else {
            console.log('[useUserRole] No user found with UID:', uid);
            setRole('user');
          }
        } else {
          console.log('[useUserRole] No UID provided');
          setRole('user');
        }
        setError(null);
      } catch (e: any) {
        setError(e?.message || 'role-error');
        setRole('user');
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  return { role, loading, error } as const;
}
