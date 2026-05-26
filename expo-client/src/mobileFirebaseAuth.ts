import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';

export type MobileAuthUser = {
  uid: string;
  email: string | null;
  mode: 'firebase' | 'preview';
};

const PREVIEW_USER_KEY = 'crt_mobile_preview_user_v1';

function getEnv(name: string) {
  const value = process.env[name];
  return typeof value === 'string' && value.trim().length ? value.trim() : '';
}

export function hasMobileFirebaseConfig() {
  return Boolean(
    getEnv('EXPO_PUBLIC_FIREBASE_API_KEY') &&
    getEnv('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN') &&
    getEnv('EXPO_PUBLIC_FIREBASE_PROJECT_ID') &&
    getEnv('EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET')
  );
}

function getFirebaseAuth() {
  const app = getApps().length ? getApp() : initializeApp({
    apiKey: getEnv('EXPO_PUBLIC_FIREBASE_API_KEY'),
    authDomain: getEnv('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN'),
    projectId: getEnv('EXPO_PUBLIC_FIREBASE_PROJECT_ID'),
    storageBucket: getEnv('EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET'),
  });
  return getAuth(app);
}

function toMobileUser(user: User): MobileAuthUser {
  return {
    uid: user.uid,
    email: user.email,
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

export async function mobileSignIn(email: string, password: string) {
  if (!hasMobileFirebaseConfig()) return continueAsPreview(email || 'guest@ceylonroyaltravels.com');
  const credential = await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
  return toMobileUser(credential.user);
}

export async function mobileSignUp(email: string, password: string) {
  if (!hasMobileFirebaseConfig()) return continueAsPreview(email || 'guest@ceylonroyaltravels.com');
  const credential = await createUserWithEmailAndPassword(getFirebaseAuth(), email, password);
  return toMobileUser(credential.user);
}

export async function mobileSignOut() {
  await AsyncStorage.removeItem(PREVIEW_USER_KEY);
  if (hasMobileFirebaseConfig()) await signOut(getFirebaseAuth());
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
    callback(user ? toMobileUser(user) : null);
  });
}
