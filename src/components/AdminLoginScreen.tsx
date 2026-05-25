import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { firebaseAuth, isFirebaseConfigured } from '../services/firebaseClient';

interface Props {
  onLogin: () => void;
}

const defaultAdminEmail = import.meta.env.VITE_ADMIN_EMAIL || 'admin@ceylonroyaltravels.com';

export default function AdminLoginScreen({ onLogin }: Props) {
  const [email, setEmail] = useState(defaultAdminEmail);
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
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
      setMessage('Login failed. Check Firebase Authentication and admin password.');
    } finally {
      setIsLoading(false);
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

        <button disabled={isLoading} onClick={() => void login()} className="gold-shimmer mt-8 w-full rounded-2xl py-4 font-bold text-black disabled:opacity-60">
          {isLoading ? 'Signing in...' : 'Enter Admin Dashboard'}
        </button>
      </div>
    </div>
  );
}
