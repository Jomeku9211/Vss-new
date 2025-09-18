import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db, isFirebaseReady } from '../lib/firebase';
import { onAuth } from '../lib/authClient';
import { signInWithPassword } from '../lib/authClient';
import LogoUrl from '../images/Logo.svg';

export function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      // Basic client-side guard for visibility
      if (!isFirebaseReady) {
        setError('App is starting… please wait a moment and try again.');
        return;
      }
      if (!isFirebaseReady || !auth || !db) {
        throw new Error('Firebase is not configured. Set VITE_FIREBASE_* in .env');
      }
  // Build email from username if needed
  // eslint-disable-next-line no-console
  console.log('[Login] Signing in…');
  await signInWithPassword(username, password);
  console.log('[Login] Auth success. Redirecting…');
  navigate('/app');
    } catch (err: any) {
      const message = err?.message || 'Login failed';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  // If already signed in, skip login
  useEffect(() => {
    if (!isFirebaseReady || !auth || !db) return;
    const unsub = onAuth(async (user) => {
      if (user) navigate('/app', { replace: true });
    });
    return () => unsub();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-light p-4 font-inter">
      <div className="w-full max-w-md bg-white rounded-xl shadow-card p-8">
        <div className="mb-6 text-center">
          <div className="flex flex-col items-center gap-2">
            <img
              src={LogoUrl}
              alt="VSS Steels"
              className="h-10 w-auto"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
            />
            <h1 className="font-poppins text-2xl font-semibold text-primary">VSS Steels</h1>
            <p className="text-neutral-gray">Sign in to continue</p>
          </div>
        </div>
        {!isFirebaseReady && (
          <div className="mb-4 text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-md p-3">
            Initializing app… please wait a few seconds and try again.
          </div>
        )}
        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">
            {error}
          </div>
        )}
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="username" className="block text-sm text-neutral-dark mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={loading || !isFirebaseReady}
              className="w-full rounded-lg border border-neutral-light px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-gray-50"
              placeholder={'your-username'}
              id="username"
              autoComplete="username"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm text-neutral-dark mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading || !isFirebaseReady}
              className="w-full rounded-lg border border-neutral-light px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-gray-50"
              placeholder="••••••••"
              id="password"
              autoComplete="current-password"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !isFirebaseReady}
            className="w-full bg-accent-green text-white px-4 py-2.5 rounded-lg font-medium transition-all hover:bg-accent-green/90 disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
