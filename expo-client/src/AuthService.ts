export type AuthProvider = 'google' | 'apple' | 'email';

export type MobileUser = {
  id: string;
  displayName: string;
  email?: string;
  provider: AuthProvider;
  photoUrl?: string;
};

export type AuthState = {
  user: MobileUser | null;
  isAuthenticated: boolean;
  providerReady: boolean;
};

const guestUser: MobileUser = {
  id: 'guest-local-user',
  displayName: 'Guest Explorer',
  provider: 'email',
};

export function initialAuthState(): AuthState {
  return {
    user: null,
    isAuthenticated: false,
    providerReady: false,
  };
}

export async function continueAsGuest(): Promise<AuthState> {
  return {
    user: guestUser,
    isAuthenticated: true,
    providerReady: true,
  };
}

export async function signInWithGoogle(): Promise<AuthState> {
  throw new Error('Google sign-in requires Firebase Auth provider configuration and Expo native credentials.');
}

export async function signInWithApple(): Promise<AuthState> {
  throw new Error('Apple sign-in requires Apple developer configuration, Firebase Auth provider setup, and an iOS production build.');
}

export async function signOut(): Promise<AuthState> {
  return initialAuthState();
}

export function authProviderLabel(provider: AuthProvider) {
  if (provider === 'google') return 'Google';
  if (provider === 'apple') return 'Apple';
  return 'Email / Guest';
}
