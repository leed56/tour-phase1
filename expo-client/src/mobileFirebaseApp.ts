import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app';

// Expo/Metro only inlines static dot-notation `process.env.EXPO_PUBLIC_*` references at build time
// (dynamic `process.env[name]` evaluates to undefined in production bundles).
export const mobileFirebaseConfig: FirebaseOptions = {
  apiKey: (process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '').trim(),
  authDomain: (process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '').trim(),
  projectId: (process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '').trim(),
  storageBucket: (process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '').trim(),
  messagingSenderId: (process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '').trim(),
  appId: (process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '').trim(),
};

export function hasMobileFirebaseConfig() {
  return Boolean(
    mobileFirebaseConfig.apiKey &&
    mobileFirebaseConfig.authDomain &&
    mobileFirebaseConfig.projectId &&
    mobileFirebaseConfig.storageBucket &&
    mobileFirebaseConfig.messagingSenderId &&
    mobileFirebaseConfig.appId
  );
}

export function getMobileFirebaseApp(): FirebaseApp {
  if (!hasMobileFirebaseConfig()) {
    throw new Error('Firebase config is missing. Add EXPO_PUBLIC_FIREBASE_* values to expo-client/.env.');
  }

  return getApps().length ? getApp() : initializeApp(mobileFirebaseConfig);
}

export function getMobileFirebaseAdminUrl() {
  return mobileFirebaseConfig.projectId
    ? `https://console.firebase.google.com/project/${mobileFirebaseConfig.projectId}/overview`
    : '';
}
