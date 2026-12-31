import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { connectStorageEmulator, getStorage } from 'firebase/storage';
import { readMobileEnvironment } from './environment';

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

let emulatorsConnected = false;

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
  const env = readMobileEnvironment();
  if (!hasMobileFirebaseConfig()) {
    throw new Error('Firebase config is missing. Add EXPO_PUBLIC_FIREBASE_* values to expo-client/.env.');
  }
  if (mobileFirebaseConfig.projectId && mobileFirebaseConfig.projectId !== env.projectId) {
    throw new Error(
      `Firebase project mismatch: config has "${mobileFirebaseConfig.projectId}", environment expects "${env.projectId}".`,
    );
  }

  const app = getApps().length ? getApp() : initializeApp(mobileFirebaseConfig);
  if (env.useEmulators && env.emulator && !emulatorsConnected) {
    // Only mark ready AFTER all three emulator connections succeed (partial init fails closed).
    connectAuthEmulator(getAuth(app), `http://${env.emulator.host}:${env.emulator.authPort}`, { disableWarnings: true });
    connectFirestoreEmulator(getFirestore(app), env.emulator.host, env.emulator.firestorePort);
    connectStorageEmulator(getStorage(app), env.emulator.host, env.emulator.storagePort);
    emulatorsConnected = true;
  }
  return app;
}

export function getMobileFirebaseAdminUrl() {
  return mobileFirebaseConfig.projectId
    ? `https://console.firebase.google.com/project/${mobileFirebaseConfig.projectId}/overview`
    : '';
}
