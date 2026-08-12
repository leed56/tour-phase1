import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import AppIntegrated from './AppIntegrated.tsx';
import AdminDashboardScreen from './components/AdminDashboardScreen.tsx';
import AdminLoginScreen from './components/AdminLoginScreen.tsx';
import AppContentBridge from './components/AppContentBridge.tsx';
import { getFirebaseAuth } from './services/firebase';
import { getIdTokenResult, onAuthStateChanged } from 'firebase/auth';
import './index.css';

const isAdminRoute = window.location.pathname.startsWith('/admin');

// Mirrors the admin allowlist enforced server-side in firestore.rules / storage.rules.
const ADMIN_EMAILS = ['admin@ceylonroyaltravels.com', 'qa-admin@ceylonroyaltravels.com'];

function AdminAuthRouter() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      const tokenResult = await getIdTokenResult(currentUser);
      const hasAdminClaim = tokenResult.claims.admin === true;
      const hasAdminEmail = Boolean(currentUser.email && ADMIN_EMAILS.includes(currentUser.email));
      setIsAdmin(hasAdminClaim || hasAdminEmail);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-white">
        <div className="text-center">
          <p className="cinzel text-xs uppercase tracking-[0.3em] text-gold animate-pulse">
            Authenticating...
          </p>
        </div>
      </div>
    );
  }

  return isAdmin ? (
    <AdminDashboardScreen onBack={() => { window.location.href = '/'; }} />
  ) : (
    <AdminLoginScreen onLogin={() => {}} />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAdminRoute ? (
      <AdminAuthRouter />
    ) : (
      <AppContentBridge>
        <AppIntegrated />
      </AppContentBridge>
    )}
  </StrictMode>,
);