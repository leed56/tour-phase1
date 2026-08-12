import { useState } from 'react';
import { sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth';
import type { FirebaseError } from 'firebase/app';
import { firebaseAuth, isFirebaseConfigured } from '../services/firebaseClient';

interface Props {
  onLogin: () => void;
}

const defaultAdminEmail = import.meta.env.VITE_ADMIN_EMAIL || 'admin@ceylonroyaltravels.com';

function getLoginErrorMessage(error: unknown) {
  const code = (error as FirebaseError)?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
    return 'Wrong password for this admin email. Use Reset password below, or set a new password in Firebase Console → Authentication.';
  }
  if (code === 'auth/user-not-found') {
    return 'No Firebase user for this email. Create it in Firebase Console → Authentication → Add user.';
  }
  if (code === 'auth/invalid-email') {
    return 'Enter a valid admin email address.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Wait a minute, then try again or use Reset password.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Email/password sign-in is disabled. Enable it in Firebase Console → Authentication → Sign-in method.';
  }
  return 'Login failed. Check Firebase Authentication and admin password.';
}

export default function AdminLoginScreen({ onLogin }: Props) {
  const [email, setEmail] = useState(defaultAdminEmail);
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [message, setMessage] = useState('');

  const login = async () => {
    setMessage('');

    if (!isFirebaseConfigured) {
      setMessage('Firebase is not configured. Add VITE_FIREBASE_* values first.');
      return;
    }

    if (!email.trim() || !password.trim()) {
      setMessage('Enter admin email and password.');
      return;
    }

    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
      sessionStorage.removeItem('crt_admin_logged_in');
      sessionStorage.setItem('crt_firebase_admin_logged_in_v2', 'true');
      onLogin();
    } catch (error) {
      console.error('Admin login failed', error);
      setMessage(getLoginErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async () => {
    setMessage('');

    if (!isFirebaseConfigured) {
      setMessage('Firebase is not configured. Add VITE_FIREBASE_* values first.');
      return;
    }

    if (!email.trim()) {
      setMessage('Enter the admin email first, then click Reset password.');
      return;
    }

    setIsResetting(true);
    try {
      await sendPasswordResetEmail(firebaseAuth, email.trim());
      setMessage(`Password reset email sent to ${email.trim()}. Check inbox/spam, set a new password, then sign in.`);
    } catch (error) {
      console.error('Admin password reset failed', error);
      setMessage(getLoginErrorMessage(error));
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-6 text-white">
      <div className="luxury-card luxury-border gold-luxury-glow w-full max-w-md rounded-[2rem] p-8">
        <p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">Admin Portal</p>
        <h1 className="serif-heading mt-3 text-4xl font-bold">Ceylon Royal Travels</h1>
        <p className="mt-4 text-sm leading-7 text-white/55">
          Secure admin access for managing hotels, packages, POIs, vehicles, affiliate links, and bookings.
        </p>

        <input
          className="mt-8 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-sm text-white"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Admin email"
          type="email"
          autoComplete="email"
        />
        <input
          className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-sm text-white"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password"
          type="password"
          autoComplete="current-password"
          onKeyDown={(event) => {
            if (event.key === 'Enter') void login();
          }}
        />

        {message && <p className="mt-4 rounded-2xl border border-gold/20 bg-gold/10 px-4 py-3 text-xs text-gold">{message}</p>}

        <button disabled={isLoading || isResetting} onClick={() => void login()} className="gold-shimmer mt-8 w-full rounded-2xl py-4 font-bold text-black disabled:opacity-60">
          {isLoading ? 'Signing in...' : 'Enter Admin Dashboard'}
        </button>

        <button
          type="button"
          disabled={isLoading || isResetting}
          onClick={() => void resetPassword()}
          className="mt-3 w-full rounded-2xl border border-white/10 bg-white/5 py-3 text-sm text-white/70 hover:border-gold/30 hover:text-gold disabled:opacity-60"
        >
          {isResetting ? 'Sending reset email...' : 'Reset password'}
        </button>

        <p className="mt-4 text-xs leading-5 text-white/40">
          If reset email is unavailable, open Firebase Console → Authentication → Users → select this email → set password manually.
        </p>
      </div>
    </div>
  );
}
