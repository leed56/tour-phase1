import { resolveEnvironment, type ResolvedEnvironment } from '../../expo-client/src/environment';

export { resolveEnvironment, type ResolvedEnvironment };

export function readAdminEnvironment(): ResolvedEnvironment {
  return resolveEnvironment({
    appEnv: import.meta.env.VITE_APP_ENV,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    functionsBaseUrl: import.meta.env.VITE_FUNCTIONS_BASE_URL,
    emulatorHost: import.meta.env.VITE_FIREBASE_EMULATOR_HOST,
    authEmulatorPort: import.meta.env.VITE_AUTH_EMULATOR_PORT,
    firestoreEmulatorPort: import.meta.env.VITE_FIRESTORE_EMULATOR_PORT,
    storageEmulatorPort: import.meta.env.VITE_STORAGE_EMULATOR_PORT,
  });
}

export function getAdminFunctionsEndpoint(name: string): string {
  return `${readAdminEnvironment().functionsBaseUrl}/${name}`;
}
