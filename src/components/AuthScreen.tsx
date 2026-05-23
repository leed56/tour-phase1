import { useState } from 'react';
import AuthInput from './AuthInput';

interface Props {
  onSuccess: (message: string) => void;
}

export default function AuthScreen({ onSuccess }: Props) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-bg-deep px-8 pt-12 pb-24">
      <div className="mb-8 rounded-[2rem] border border-gold/20 bg-gold/10 p-5">
        <h1 className="serif-heading text-4xl font-bold text-white">
          {mode === 'login' ? 'Welcome back' : 'Create your journey'}
        </h1>
      </div>

      <div className="mb-6 grid grid-cols-2 rounded-2xl border border-white/10 bg-white/5 p-1">
        <button onClick={() => setMode('login')} className={`rounded-xl py-3 text-sm font-semibold ${mode === 'login' ? 'bg-gold text-black' : 'text-white/50'}`}>
          Login
        </button>
        <button onClick={() => setMode('signup')} className={`rounded-xl py-3 text-sm font-semibold ${mode === 'signup' ? 'bg-gold text-black' : 'text-white/50'}`}>
          Signup
        </button>
      </div>

      <div className="space-y-4">
        {mode === 'signup' && <AuthInput label="Full Name" placeholder="Your name" />}
        <AuthInput label="Email" placeholder="traveller@example.com" />
        <AuthInput label="Password" placeholder="••••••••" type="password" />
      </div>

      <button
        onClick={() => onSuccess(mode === 'login' ? 'Login success' : 'Signup success')}
        className="mt-8 rounded-2xl bg-gradient-to-r from-gold-dark to-gold py-4 text-sm font-bold text-black"
      >
        {mode === 'login' ? 'Begin Journey' : 'Create Account'}
      </button>
    </div>
  );
}
