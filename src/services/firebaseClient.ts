import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const envFirebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  envFirebaseConfig.apiKey &&
  envFirebaseConfig.authDomain &&
  envFirebaseConfig.projectId &&
  envFirebaseConfig.storageBucket &&
  envFirebaseConfig.messagingSenderId &&
  envFirebaseConfig.appId,
);

const fallbackFirebaseConfig = {
  apiKey: 'disabled-firebase-api-key',
  authDomain: 'disabled.firebaseapp.com',
  projectId: 'disabled-firebase-project',
  storageBucket: 'disabled-firebase-project.appspot.com',
  messagingSenderId: 'disabled',
  appId: 'disabled',
};

const firebaseConfig = isFirebaseConfigured ? envFirebaseConfig : fallbackFirebaseConfig;

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);
export const firestoreDb = getFirestore(firebaseApp);
export const firebaseStorage = getStorage(firebaseApp);
