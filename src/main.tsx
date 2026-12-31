import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import AdminDashboardScreen from './components/AdminDashboardScreen.tsx';
import AdminLoginScreen from './components/AdminLoginScreen.tsx';
import { evaluateAdminTokenClaims } from './services/adminAuth';
import { getFirebaseAuth } from './services/firebase';
import { getIdTokenResult, onAuthStateChanged, signOut } from 'firebase/auth';
import './index.css';

function AdminAuthRouter() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const verifiedUidRef = useRef<string | null>(null);
  const activeRunRef = useRef(0);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    // Refresh the claims once per sign-in, outside the token refresh event.
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      const runId = ++activeRunRef.current;

      if (!currentUser) {
        verifiedUidRef.current = null;
        if (!cancelled && runId === activeRunRef.current) {
          setIsAdmin(false);
          // Preserve denial banner set right before programmatic signOut().
          setLoading(false);
        }
        return;
      }

      // Skip redundant forced refresh if this exact UID was already checked in this session mount.
      const shouldForceRefresh = verifiedUidRef.current !== currentUser.uid;
      if (shouldForceRefresh && !cancelled) {
        setLoading(true);
        setIsAdmin(false);
      }
      try {
        const tokenResult = await getIdTokenResult(currentUser, shouldForceRefresh);
        if (cancelled || runId !== activeRunRef.current) return;
        const check = evaluateAdminTokenClaims(tokenResult.claims);
        if (check.allowed) {
          verifiedUidRef.current = currentUser.uid;
          setIsAdmin(true);
          setAuthError(null);
        } else {
          verifiedUidRef.current = null;
          setIsAdmin(false);
          setAuthError(
            check.reason === 'EMAIL_UNVERIFIED'
              ? 'Your admin email address must be verified before accessing the CMS.'
              : 'This account does not have administrator access. Choose an approved account.',
          );
          await signOut(auth).catch(() => undefined);
        }
      } catch {
        if (!cancelled && runId === activeRunRef.current) {
          verifiedUidRef.current = null;
          setIsAdmin(false);
          setAuthError('Could not verify your administrator session. Please sign in again.');
        }
      } finally {
        if (!cancelled && runId === activeRunRef.current) setLoading(false);
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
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
    <AdminLoginScreen authError={authError} />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AdminAuthRouter />
  </StrictMode>,
);
