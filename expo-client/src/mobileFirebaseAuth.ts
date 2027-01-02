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
  OAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type AuthCredential,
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

export function getGoogleOAuthConfig() {
  return {
    iosClientId: (process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '').trim() || undefined,
    androidClientId: (process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || '').trim() || undefined,
    webClientId: (process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '').trim() || undefined,
  };
}

export function isNativeGoogleSignInConfigured(): boolean {
  if (!hasMobileFirebaseConfig()) return false;
  if (Platform.OS === 'web') return true;
  const cfg = getGoogleOAuthConfig();
  if (Platform.OS === 'ios') return Boolean(cfg.iosClientId);
  if (Platform.OS === 'android') return Boolean(cfg.androidClientId || cfg.webClientId);
  return false;
}

async function signInOrLinkCredential(credential: AuthCredential, fallbackDisplayName?: string): Promise<MobileAuthUser> {
  const auth = getFirebaseAuth();
  let user: User;
  if (auth.currentUser?.isAnonymous) {
    try {
      const linked = await linkWithCredential(auth.currentUser, credential);
      user = linked.user;
    } catch (error: any) {
      const code = error?.code || '';
      if (
        code === 'auth/credential-already-in-use' ||
        code === 'auth/email-already-in-use' ||
        code === 'auth/provider-already-linked'
      ) {
        const signedIn = await signInWithCredential(auth, credential);
        user = signedIn.user;
      } else {
        throw error;
      }
    }
  } else {
    const signedIn = await signInWithCredential(auth, credential);
    user = signedIn.user;
  }

  if (fallbackDisplayName && !user.displayName) {
    await updateProfile(user, { displayName: fallbackDisplayName }).catch(() => undefined);
  }
  await persistFirebaseUserProfile(user);
  return toMobileUser(user);
}

export async function mobileSignInWithGoogleIdToken(idToken?: string | null, accessToken?: string | null): Promise<MobileAuthUser> {
  if (!hasMobileFirebaseConfig()) {
    return continueAsPreview('guest@ceylonroyaltravels.com');
  }
  const cleanIdToken = (idToken || '').trim() || null;
  const cleanAccessToken = (accessToken || '').trim() || null;
  if (!cleanIdToken && !cleanAccessToken) {
    throw new Error('Google Sign-In did not return a valid identity token.');
  }
  const credential = GoogleAuthProvider.credential(cleanIdToken, cleanAccessToken);
  return signInOrLinkCredential(credential);
}

export async function mobileSignInWithApple(): Promise<MobileAuthUser | null> {
  if (!hasMobileFirebaseConfig()) {
    return continueAsPreview('guest@ceylonroyaltravels.com');
  }
  if (Platform.OS !== 'ios') {
    throw new Error('Sign in with Apple is only available on iOS devices.');
  }

  const AppleAuthentication = await import('expo-apple-authentication');
  const Crypto = await import('expo-crypto');

  const available = await AppleAuthentication.isAvailableAsync();
  if (!available) {
    throw new Error('Sign in with Apple is not available on this device.');
  }

  const randomBytes = await Crypto.getRandomBytesAsync(16);
  const rawNonce = Array.from(randomBytes, (b) => b.toString(16).padStart(2, '0')).join('');
  const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);

  try {
    const appleCred = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
      nonce: hashedNonce,
    });

    if (!appleCred.identityToken) {
      throw new Error('Apple Sign-In did not return an identity token.');
    }

    const fullName = [appleCred.fullName?.givenName, appleCred.fullName?.familyName]
      .filter(Boolean)
      .join(' ')
      .trim() || undefined;

    const provider = new OAuthProvider('apple.com');
    const firebaseCredential = provider.credential({
      idToken: appleCred.identityToken,
      rawNonce,
    });

    return await signInOrLinkCredential(firebaseCredential, fullName);
  } catch (error: any) {
    if (error?.code === 'ERR_REQUEST_CANCELED') {
      return null;
    }
    throw error;
  }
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

export async function mobileSendPasswordReset(email: string): Promise<void> {
  const cleanEmail = email.trim();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address first.');
  }
  if (!hasMobileFirebaseConfig()) {
    throw new Error('Password reset requires a configured Firebase account.');
  }
  await sendPasswordResetEmail(getFirebaseAuth(), cleanEmail);
}

export async function mobileSignOut() {
  await AsyncStorage.removeItem(PREVIEW_USER_KEY);
  await AsyncStorage.removeItem('ceylon_mobile_user_v1').catch(() => undefined);
  void syncSubscriptionUser(null);
  if (hasMobileFirebaseConfig()) await signOut(getFirebaseAuth());
}

export const RECENT_LOGIN_MAX_AGE_MS = 5 * 60 * 1000;

export function isSessionRecent(lastSignInTime?: string | null, nowMs = Date.now()): boolean {
  if (!lastSignInTime) return false;
  const ts = Date.parse(lastSignInTime);
  if (!Number.isFinite(ts)) return false;
  return nowMs - ts <= RECENT_LOGIN_MAX_AGE_MS;
}

export async function mobileDeleteAccount(options?: {
  skipCloudCleanupIfGuest?: boolean;
}): Promise<{ subscriptionNotice: string }> {
  const defaultNotice =
    'Deleting your Ceylon Royal Travels account does not automatically cancel an active Apple App Store or Google Play subscription. Manage or cancel subscriptions in your device store settings.';
  let currentUid: string | null = null;
  let subscriptionNotice = defaultNotice;

  if (hasMobileFirebaseConfig()) {
    const auth = getFirebaseAuth();
    const user = auth.currentUser;
    currentUid = user?.uid || null;
    if (user) {
      // 1. Check recent login FIRST so we NEVER wipe cloud data only to fail with `auth/requires-recent-login`.
      if (!user.isAnonymous && !isSessionRecent(user.metadata?.lastSignInTime)) {
        throw new Error('For security, please sign out and sign in again before deleting your account.');
      }

      // 2. Delete/anonymize server-side cloud data and REQUIRE success before deleting Auth account.
      const { deleteCloudAccountData } = await import('./tourismApi');
      const cloudRes = await deleteCloudAccountData();
      if (!cloudRes.ok) {
        throw new Error(cloudRes.error || 'Could not delete your cloud account data. Please try again.');
      }
      if (cloudRes.subscriptionNotice) subscriptionNotice = cloudRes.subscriptionNotice;

      // 3. Delete the Firebase Auth user.
      try {
        await deleteUser(user);
      } catch (error: any) {
        if (error?.code === 'auth/requires-recent-login') {
          throw new Error('For security, please sign out and sign in again before deleting your account.');
        }
        throw error;
      }
    }
  }

  // 4. Scrub ALL local account-scoped storage keys ONLY after cloud + auth deletion succeed.
  // NOTE: Uses the real AuthStorage key (`ceylon_mobile_user_v1`) plus legacy key cleanup.
  const keysToRemove = [PREVIEW_USER_KEY, 'ceylon_mobile_user_v1', 'crt_mobile_user_v1'];
  if (currentUid) {
    keysToRemove.push(
      `crt_trips_v2_${currentUid}`,
      `crt_trip_queue_v1_${currentUid}`,
      `ceylon_royal_travels_saved_itineraries_v2_${currentUid}`,
      `ceylon_royal_travels_booking_requests_v2_${currentUid}`,
      `ceylon_royal_travels_inquiry_drafts_v1_${currentUid}`,
      `ceylon_royal_travels_favorites_v2_${currentUid}`,
      `ceylon_royal_travels_favorites_migrated_v1_${currentUid}`,
      `ceylon_free_concierge_count_v2_${currentUid}`,
      `ceylon_free_concierge_day_v2_${currentUid}`,
      `ceylon_free_itinerary_count_v2_${currentUid}`,
      `ceylon_free_itinerary_day_v2_${currentUid}`,
      `ceylon_crowd_account_v2_${currentUid}`,
    );
  }
  await AsyncStorage.multiRemove(keysToRemove).catch(() => undefined);
  void syncSubscriptionUser(null);
  return { subscriptionNotice };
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
