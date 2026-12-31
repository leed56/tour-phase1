import { useState } from 'react';
import { GoogleAuthProvider, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import type { FirebaseError } from 'firebase/app';
import { getFirebaseAuth } from '../services/firebase';

function getLoginErrorMessage(error: unknown) {
  const code = (error as FirebaseError)?.code || '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Google sign-in was cancelled. You can try again.';
  }
  if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
    return 'Open this page in your browser and allow pop-ups for Google sign-in.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Check your email and password, or use Google if that is how you signed up.';
  }
  if (code === 'auth/invalid-email') {
    return 'Enter a valid admin email address.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Wait a minute, then try again or use Reset password.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'This sign-in method is unavailable. Try the other method.';
  }
  return 'Could not complete your request. Please try again.';
}

export default function AdminLoginScreen({ authError }: { authError: string | null }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState<'google' | 'password' | 'reset' | null>(null);
  const [message, setMessage] = useState('');

  const login = async (method: 'google' | 'password' | 'reset') => {
    if (pending) return;
    setMessage('');
    const auth = getFirebaseAuth();
    if (!auth) {
      setMessage('Sign-in is unavailable. Please contact support.');
      return;
    }
    if (method !== 'google' && (!email.trim() || (method === 'password' && !password))) {
      setMessage(method === 'reset' ? 'Enter your admin email first.' : 'Enter your email and password.');
      return;
    }

    setPending(method);
    try {
      if (method === 'google') {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        await signInWithPopup(auth, provider);
      } else if (method === 'reset') {
        await sendPasswordResetEmail(auth, email.trim());
        setMessage('If this email has a password account, check your inbox for a reset link.');
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (error) {
      setMessage(getLoginErrorMessage(error));
    } finally {
      setPending(null);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#031c17] px-4 py-8 text-white">
      <div className="luxury-card luxury-border w-full max-w-md rounded-[2rem] p-6 sm:p-8">
        <p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">Admin Portal</p>
        <h1 className="serif-heading mt-3 text-4xl font-bold">Ceylon Royal Travels</h1>
        <p className="mt-4 text-sm leading-7 text-white/55">
          Sign in with your approved administrator account.
        </p>
        <button type="button" disabled={!!pending} onClick={() => void login('google')}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-full bg-white px-4 py-3.5 font-semibold text-[#17201d] hover:bg-stone-100 disabled:opacity-60">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09Z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.05-3.71 1.05-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"/>
            <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.15a11 11 0 0 0 0 9.88l3.69-2.84Z"/>
            <path fill="#EA4335" d="M12 5.37c1.62 0 3.07.56 4.21 1.65l3.15-3.15A10.56 10.56 0 0 0 12 1a11 11 0 0 0-9.85 6.06L5.84 9.9C6.71 7.3 9.14 5.37 12 5.37Z"/>
          </svg>
          {pending === 'google' ? 'Waiting for Google…' : 'Sign in with Google'}
        </button>
        {(message || authError) && <p role="status" className="mt-4 rounded-xl border border-gold/20 bg-gold/10 p-3 text-sm text-[#ffe0a0]">{message || authError}</p>}
        <details className="mt-5 border-t border-white/15 pt-4">
        <summary className="cursor-pointer py-2 text-sm text-white/80">Use email and password</summary>
        <form onSubmit={(event) => { event.preventDefault(); void login('password'); }}>
        <input
          className="mt-3 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-base text-white"
          aria-label="Admin email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Admin email"
          type="email"
          autoComplete="email"
        />
        <input
          className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-base text-white"
          aria-label="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password"
          type="password"
          autoComplete="current-password"
        />
        <button type="submit" disabled={!!pending} className="gold-shimmer mt-5 w-full rounded-2xl py-4 font-bold text-black disabled:opacity-60">
          {pending === 'password' ? 'Signing in…' : 'Sign in with password'}
        </button>

        <button
          type="button"
          disabled={!!pending}
          onClick={() => void login('reset')}
          className="mt-3 w-full rounded-2xl border border-white/10 bg-white/5 py-3 text-sm text-white/70 hover:border-gold/30 hover:text-gold disabled:opacity-60"
        >
          {pending === 'reset' ? 'Sending reset email…' : 'Reset password'}
        </button>
        </form>
        </details>
      </div>
    </main>
  );
}
