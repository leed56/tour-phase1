import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import AppIntegrated from './AppIntegrated.tsx';
import AdminDashboardScreen from './components/AdminDashboardScreen.tsx';
import AdminLoginScreen from './components/AdminLoginScreen.tsx';
import AppContentBridge from './components/AppContentBridge.tsx';
import { getFirebaseAuth } from './services/firebase';
import { onAuthStateChanged, type User } from 'firebase/auth';
import './index.css';

const isAdminRoute = window.location.pathname.startsWith('/admin');

function AdminAuthRouter() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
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

  return user ? (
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