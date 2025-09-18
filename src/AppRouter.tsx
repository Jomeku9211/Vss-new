import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { App } from './App';
import { Users } from './pages/Users';
import { Orders } from './pages/Orders';
import { CreateOrder } from './pages/CreateOrder';
import { MultiStepCreateOrder } from './pages/MultiStepCreateOrder';
import { Dashboard } from './pages/Dashboard';
import Clients from './pages/Clients';
import { DevSeedUser } from './pages/DevSeedUser';
import { DevSeedStocks } from './pages/DevSeedStocks';
import { Login } from './pages/Login';
import { useEffect, useState } from 'react';
import { onAuth } from './lib/authClient';
import { auth, db } from './lib/firebase';
import { checkAdmin } from './lib/authz';
import { doc, getDoc } from 'firebase/firestore';

function ProtectedRoute({ children }: { children: JSX.Element }) {
  // Require an actual Firebase session (valid ID token) for access
  const [status, setStatus] = useState<'loading' | 'guest' | 'verifying' | 'authed'>('loading');
  const strict = (import.meta.env.VITE_STRICT_AUTH as string | undefined) === 'true';

  useEffect(() => {
    if (!auth) { setStatus('loading'); return; }
    const unsub = onAuth(async (u) => {
      if (!u) {
        setStatus('guest');
        return;
      }
      if (!strict) {
        setStatus('authed');
        return;
      }
      try {
        setStatus('verifying');
        // Check for an ID token without forcing a refresh to avoid network dependency
        // @ts-expect-error allow minimal user type
        let token = await (u.getIdToken ? u.getIdToken(false) : null);
        if (!token) {
          await new Promise((r) => setTimeout(r, 600));
          // @ts-expect-error allow minimal user type
          token = await (u.getIdToken ? u.getIdToken(false) : null);
        }
        setStatus(token ? 'authed' : 'guest');
      } catch (err) {
        setStatus('guest');
      }
    });
    return () => unsub();
  }, []);

  if (status === 'loading' || status === 'verifying') return <div className="p-6">Loading…</div>;
  if (status === 'guest') return <Navigate to="/login" replace />;
  return children;
}

function AdminOnly({ children }: { children: JSX.Element }) {
  const [status, setStatus] = useState<'loading' | 'guest' | 'verifying' | 'admin' | 'unauthorized'>('loading');
  const strict = (import.meta.env.VITE_STRICT_AUTH as string | undefined) === 'true';
  useEffect(() => {
    if (!auth || !db) { setStatus('loading'); return; }
    const unsub = onAuth(async (user) => {
      if (!user) return setStatus('guest');
      if (strict) {
        try {
          setStatus('verifying');
          // @ts-expect-error: getIdToken present on real Firebase User
          let token = await (user.getIdToken ? user.getIdToken(false) : null);
          if (!token) {
            await new Promise((r) => setTimeout(r, 600));
            // @ts-expect-error
            token = await (user.getIdToken ? user.getIdToken(false) : null);
          }
          if (!token) { setStatus('guest'); return; }
  } catch (err) {
          setStatus('guest');
          return;
        }
      }
      const res = await checkAdmin(user as any, db!);
      if (res.isSuperAdmin) {
        setStatus('admin');
        return;
      }
      if (res.isAdmin) {
        // Check role string to exclude stockmanager
        const uid = (user as any).uid;
        try {
          const uref = doc(db!, 'users', uid);
          const snap = await getDoc(uref);
          const role = ((snap.exists() ? (snap.data() as any).role : '') || '').toLowerCase();
          if (role === 'stockmanager' || role === 'stock manager') {
            setStatus('unauthorized');
          } else {
            setStatus('admin');
          }
  } catch (err) {
          setStatus('unauthorized');
        }
        return;
      }
      setStatus('unauthorized');
    });
    return () => unsub();
  }, []);
  if (status === 'loading' || status === 'verifying') return <div className="p-6">Loading…</div>;
  if (status === 'guest') return <Navigate to="/login" replace />;
  if (status === 'unauthorized') return <Navigate to="/app" replace />;
  return children;
}
export function AppRouter() {
  return <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
  {/* Public routes */}
  <Route path="/login" element={<Login />} />
  <Route path="/" element={<Navigate to="/login" replace />} />
  {/* Authenticated routes (any signed-in user) */}
  <Route path="/app" element={<ProtectedRoute><App /></ProtectedRoute>} />
  <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route
          path="/orders"
          element={
            <AdminOnly>
              <Orders />
            </AdminOnly>
          }
        />
        <Route
          path="/orders/new"
          element={
            <AdminOnly>
              {/* Redirect old Create Order to new multi-step Place Order */}
              <Navigate to="/orders/new-multi" replace />
            </AdminOnly>
          }
        />
        <Route
          path="/orders/new-multi"
          element={
            <AdminOnly>
              <MultiStepCreateOrder />
            </AdminOnly>
          }
        />
        <Route
          path="/users"
          element={
            <AdminOnly>
              <Users />
            </AdminOnly>
          }
        />
        <Route
          path="/clients"
          element={
            <AdminOnly>
              <Clients />
            </AdminOnly>
          }
        />
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>;
}