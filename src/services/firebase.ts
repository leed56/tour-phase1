import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore';
import { connectStorageEmulator, getStorage, type FirebaseStorage } from 'firebase/storage';
import { readAdminEnvironment } from './environment';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

let firebaseApp: FirebaseApp | null = null;
let firebaseAuth: Auth | null = null;
let firebaseDb: Firestore | null = null;
let firebaseStorage: FirebaseStorage | null = null;
let authEmulatorReady = false;
let firestoreEmulatorReady = false;
let storageEmulatorReady = false;

export function hasFirebaseConfig() {
  return Boolean(
    firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.storageBucket &&
    firebaseConfig.messagingSenderId &&
    firebaseConfig.appId,
  );
}

export function getFirebaseApp() {
  if (!hasFirebaseConfig()) return null;
  const env = readAdminEnvironment();
  if (firebaseConfig.projectId && firebaseConfig.projectId !== env.projectId) {
    throw new Error(
      `Admin Firebase project mismatch: config has "${firebaseConfig.projectId}", environment expects "${env.projectId}".`,
    );
  }
  if (!firebaseApp) firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return firebaseApp;
}

export function getFirebaseAuth() {
  const app = getFirebaseApp();
  if (!app) return null;
  if (!firebaseAuth) firebaseAuth = getAuth(app);
  const env = readAdminEnvironment();
  if (env.useEmulators && env.emulator && !authEmulatorReady) {
    connectAuthEmulator(firebaseAuth, `http://${env.emulator.host}:${env.emulator.authPort}`, { disableWarnings: true });
    authEmulatorReady = true;
  }
  return firebaseAuth;
}

export function getFirebaseDb() {
  const app = getFirebaseApp();
  if (!app) return null;
  if (!firebaseDb) firebaseDb = getFirestore(app);
  const env = readAdminEnvironment();
  if (env.useEmulators && env.emulator && !firestoreEmulatorReady) {
    connectFirestoreEmulator(firebaseDb, env.emulator.host, env.emulator.firestorePort);
    firestoreEmulatorReady = true;
  }
  return firebaseDb;
}

export function getFirebaseStorage() {
  const app = getFirebaseApp();
  if (!app) return null;
  if (!firebaseStorage) firebaseStorage = getStorage(app);
  const env = readAdminEnvironment();
  if (env.useEmulators && env.emulator && !storageEmulatorReady) {
    connectStorageEmulator(firebaseStorage, env.emulator.host, env.emulator.storagePort);
    storageEmulatorReady = true;
  }
  return firebaseStorage;
}

export function getFirebaseProjectInfo() {
  return {
    projectId: firebaseConfig.projectId || 'not-configured',
    authDomain: firebaseConfig.authDomain || 'not-configured',
    storageBucket: firebaseConfig.storageBucket || 'not-configured',
    backend: hasFirebaseConfig() ? 'firebase' : 'not-configured',
  };
}
