import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app';

function getEnv(name: string) {
  const value = process.env[name];
  return typeof value === 'string' && value.trim().length ? value.trim() : '';
}

export const mobileFirebaseConfig: FirebaseOptions = {
  apiKey: getEnv('EXPO_PUBLIC_FIREBASE_API_KEY'),
  authDomain: getEnv('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN'),
  projectId: getEnv('EXPO_PUBLIC_FIREBASE_PROJECT_ID'),
  storageBucket: getEnv('EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: getEnv('EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID'),
  appId: getEnv('EXPO_PUBLIC_FIREBASE_APP_ID'),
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
