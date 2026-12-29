import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  linkWithCredential,
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import { saveMobileUser } from './AuthStorage';
import { getMobileFirebaseApp, hasMobileFirebaseConfig } from './mobileFirebaseApp';
import { syncSubscriptionUser } from './SubscriptionState';

export { hasMobileFirebaseConfig } from './mobileFirebaseApp';

export type MobileAuthUser = {
  uid: string;
  email: string | null;
  displayName?: string | null;
  mode: 'firebase' | 'preview';
};

const PREVIEW_USER_KEY = 'crt_mobile_preview_user_v1';

function getFirebaseAuth() {
  return getAuth(getMobileFirebaseApp());
}

async function persistFirebaseUserProfile(user: User) {
  const fallbackName = user.email ? user.email.split('@')[0] : 'Royal Traveler';
  await saveMobileUser({
    id: user.uid,
    name: user.displayName?.trim() || fallbackName,
    contact: user.email || '',
    phone: user.phoneNumber || undefined,
    memberTier: 'Premium',
  }).catch(() => undefined);
  void syncSubscriptionUser(user.uid);
}

function toMobileUser(user: User): MobileAuthUser {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    mode: 'firebase',
  };
}

export async function loadPreviewUser(): Promise<MobileAuthUser | null> {
  const raw = await AsyncStorage.getItem(PREVIEW_USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as MobileAuthUser;
  } catch {
    return null;
  }
}

export async function continueAsPreview(email = 'guest@ceylonroyaltravels.com') {
  const user: MobileAuthUser = {
    uid: 'preview-user',
    email,
    mode: 'preview',
  };
  await AsyncStorage.setItem(PREVIEW_USER_KEY, JSON.stringify(user));
  return user;
}

export async function mobileSignInWithGoogle(): Promise<MobileAuthUser> {
  if (!hasMobileFirebaseConfig()) {
    return continueAsPreview('guest@ceylonroyaltravels.com');
  }

  if (Platform.OS !== 'web') {
    throw new Error('Google Sign-In on native builds requires Google OAuth client configuration. Use email/password or web.');
  }

  const auth = getFirebaseAuth();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    const credential = await signInWithPopup(auth, provider);
    await persistFirebaseUserProfile(credential.user);
    return toMobileUser(credential.user);
  } catch (error: any) {
    const code = error?.code || '';
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      await signInWithRedirect(auth, provider);
      throw new Error('Redirecting to Google Sign-In...');
    }
    throw error;
  }
}

export async function resolveMobileGoogleRedirect(): Promise<MobileAuthUser | null> {
  if (Platform.OS !== 'web' || !hasMobileFirebaseConfig()) return null;
  try {
    const result = await getRedirectResult(getFirebaseAuth());
    if (result?.user) {
      await persistFirebaseUserProfile(result.user);
      return toMobileUser(result.user);
    }
  } catch (error) {
    console.warn('Google redirect resolution skipped', error);
  }
  return null;
}

export async function mobileSignIn(email: string, password: string) {
  if (!hasMobileFirebaseConfig()) return continueAsPreview(email || 'guest@ceylonroyaltravels.com');
  const credential = await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
  await persistFirebaseUserProfile(credential.user);
  return toMobileUser(credential.user);
}

export async function mobileSignUp(email: string, password: string) {
  if (!hasMobileFirebaseConfig()) return continueAsPreview(email || 'guest@ceylonroyaltravels.com');
  const auth = getFirebaseAuth();
  if (auth.currentUser?.isAnonymous) {
    try {
      const linked = await linkWithCredential(auth.currentUser, EmailAuthProvider.credential(email, password));
      await persistFirebaseUserProfile(linked.user);
      return toMobileUser(linked.user);
    } catch (error: any) {
      if (error?.code !== 'auth/credential-already-in-use' && error?.code !== 'auth/email-already-in-use') {
        console.warn('[Auth] Anonymous link fallback to standard sign-up', error);
      } else {
        throw error;
      }
    }
  }
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await persistFirebaseUserProfile(credential.user);
  return toMobileUser(credential.user);
}

/**
 * Ensures the client has an active Firebase Auth UID (signing in anonymously
 * for guest users when needed) and synchronizes that exact UID to RevenueCat
 * so anonymous purchases, restores, and AI quota checks all share one identity.
 */
export async function ensureFirebaseUid(): Promise<string | null> {
  if (!hasMobileFirebaseConfig()) return null;
  try {
    const auth = getFirebaseAuth();
    if (!auth.currentUser) {
      await signInAnonymously(auth);
    }
    const uid = auth.currentUser?.uid || null;
    if (uid) {
      await syncSubscriptionUser(uid);
    }
    return uid;
  } catch (error) {
    console.warn('[Auth] Failed to ensure Firebase UID', error);
    return null;
  }
}

/**
 * Ensures the client holds a valid Firebase ID token (using Firebase Anonymous
 * Auth for guests when needed) so protected AI endpoints can verify identity
 * and enforce atomic server-side daily quotas.
 */
export async function getFirebaseIdToken(): Promise<string | null> {
  if (!hasMobileFirebaseConfig()) return null;
  try {
    await ensureFirebaseUid();
    const auth = getFirebaseAuth();
    if (!auth.currentUser) return null;
    return await auth.currentUser.getIdToken();
  } catch (error) {
    console.warn('[Auth] Failed to acquire Firebase ID token', error);
    return null;
  }
}

export async function mobileSignOut() {
  await AsyncStorage.removeItem(PREVIEW_USER_KEY);
  void syncSubscriptionUser(null);
  if (hasMobileFirebaseConfig()) await signOut(getFirebaseAuth());
}

export async function mobileDeleteAccount(): Promise<void> {
  await AsyncStorage.removeItem(PREVIEW_USER_KEY);
  void syncSubscriptionUser(null);
  if (!hasMobileFirebaseConfig()) return;
  const auth = getFirebaseAuth();
  if (auth.currentUser) {
    try {
      await deleteUser(auth.currentUser);
    } catch (error: any) {
      if (error?.code === 'auth/requires-recent-login') {
        throw new Error('For security, please sign out and sign in again before deleting your account.');
      }
      throw error;
    }
  }
}

export function subscribeMobileAuth(callback: (user: MobileAuthUser | null) => void) {
  if (!hasMobileFirebaseConfig()) {
    let active = true;
    loadPreviewUser().then((user) => {
      if (active) callback(user);
    });
    return () => {
      active = false;
    };
  }

  return onAuthStateChanged(getFirebaseAuth(), (user) => {
    if (user && !user.isAnonymous) {
      void persistFirebaseUserProfile(user);
      callback(toMobileUser(user));
    } else if (user && user.isAnonymous) {
      void syncSubscriptionUser(user.uid);
      callback(null);
    } else {
      void syncSubscriptionUser(null);
      callback(null);
    }
  });
}
