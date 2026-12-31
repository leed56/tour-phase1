export type AppEnvironment = 'production' | 'staging' | 'emulator';

export const PRODUCTION_FIREBASE_PROJECT_ID = 'torism-8b895';
export const PRODUCTION_FUNCTIONS_BASE_URL = 'https://us-central1-torism-8b895.cloudfunctions.net';

export type EnvironmentInput = {
  appEnv?: string;
  projectId?: string;
  functionsBaseUrl?: string;
  emulatorHost?: string;
  authEmulatorPort?: string | number;
  firestoreEmulatorPort?: string | number;
  storageEmulatorPort?: string | number;
};

export type ResolvedEnvironment = {
  env: AppEnvironment;
  projectId: string;
  functionsBaseUrl: string;
  useEmulators: boolean;
  emulator?: {
    host: string;
    authPort: number;
    firestorePort: number;
    storagePort: number;
  };
};

function isLocalHostUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    return (
      u.hostname === '127.0.0.1' ||
      u.hostname === 'localhost' ||
      u.hostname === '10.0.2.2' ||
      u.hostname === '::1'
    );
  } catch {
    return false;
  }
}

function isNonProductionProjectId(projectId: string): boolean {
  return Boolean(projectId) && (projectId.startsWith('demo-') || projectId !== PRODUCTION_FIREBASE_PROJECT_ID);
}

function assertPort(label: string, value: number): void {
  if (!Number.isInteger(value) || value < 1 || value > 65535) {
    throw new Error(`Invalid ${label} port "${value}". Expected integer 1–65535.`);
  }
}

/**
 * Resolves and strictly validates target environment for Auth, Firestore, Storage,
 * and Cloud Functions together. Never silently falls back from emulator/staging/demo
 * to production, and never allows mismatched project IDs and Functions hosts/paths.
 */
export function resolveEnvironment(input: EnvironmentInput): ResolvedEnvironment {
  const rawEnv = (input.appEnv || '').trim().toLowerCase();
  const projectId = (input.projectId || '').trim();
  const functionsBaseUrl = (input.functionsBaseUrl || '').trim().replace(/\/+$/, '');

  // Fail closed when appEnv is omitted but a non-production / demo projectId is passed.
  if (rawEnv === '' && projectId && isNonProductionProjectId(projectId)) {
    throw new Error(
      `Refusing implicit production fallback for non-production projectId "${projectId}". Set appEnv explicitly to "emulator" or "staging".`,
    );
  }

  const env: AppEnvironment =
    rawEnv === 'emulator'
      ? 'emulator'
      : rawEnv === 'staging'
        ? 'staging'
        : rawEnv === '' || rawEnv === 'production'
          ? 'production'
          : (() => {
              throw new Error(`Invalid APP_ENV "${rawEnv}". Expected production, staging, or emulator.`);
            })();

  if (env === 'emulator') {
    const host = (input.emulatorHost || '127.0.0.1').trim();
    const authPort = Number(input.authEmulatorPort ?? 9099);
    const firestorePort = Number(input.firestoreEmulatorPort ?? 8080);
    const storagePort = Number(input.storageEmulatorPort ?? 9199);
    assertPort('authEmulatorPort', authPort);
    assertPort('firestoreEmulatorPort', firestorePort);
    assertPort('storageEmulatorPort', storagePort);

    if (!projectId) {
      throw new Error('Emulator environment requires an explicit Firebase projectId (e.g. demo-ceylon-royal-emu).');
    }
    if (projectId === PRODUCTION_FIREBASE_PROJECT_ID) {
      throw new Error(
        `Refusing to run emulator mode against production projectId "${PRODUCTION_FIREBASE_PROJECT_ID}". Use a demo-* project ID.`,
      );
    }

    const resolvedFnUrl = functionsBaseUrl || `http://${host}:5001/${projectId}/us-central1`;
    if (!isLocalHostUrl(resolvedFnUrl)) {
      throw new Error(
        `Refusing non-local Functions URL "${resolvedFnUrl}" in emulator mode. Production fallback is forbidden.`,
      );
    }

    // Verify URL pathname explicitly targets this exact emulator projectId.
    let parsed: URL;
    try {
      parsed = new URL(resolvedFnUrl);
    } catch {
      throw new Error(`Invalid emulator Functions URL "${resolvedFnUrl}".`);
    }
    const pathSegments = parsed.pathname.split('/').filter(Boolean);
    if (pathSegments[0] !== projectId) {
      throw new Error(
        `Emulator project mismatch: projectId "${projectId}" does not match Functions URL path "${parsed.pathname}".`,
      );
    }

    return {
      env,
      projectId,
      functionsBaseUrl: resolvedFnUrl,
      useEmulators: true,
      emulator: { host, authPort, firestorePort, storagePort },
    };
  }

  if (env === 'staging') {
    if (!projectId || !functionsBaseUrl) {
      throw new Error(
        'Staging environment requires explicit non-production projectId AND functionsBaseUrl. Production fallback is forbidden.',
      );
    }
    if (projectId === PRODUCTION_FIREBASE_PROJECT_ID || functionsBaseUrl.includes(PRODUCTION_FIREBASE_PROJECT_ID)) {
      throw new Error(
        'Staging environment must NOT target production project "torism-8b895". Provision a dedicated staging project.',
      );
    }
    let parsed: URL;
    try {
      parsed = new URL(functionsBaseUrl);
    } catch {
      throw new Error(`Invalid staging functionsBaseUrl "${functionsBaseUrl}".`);
    }
    if (parsed.protocol !== 'https:') {
      throw new Error('Staging functionsBaseUrl must use HTTPS.');
    }
    // Enforce project match in host (e.g. us-central1-<projectId>.cloudfunctions.net) or path (/<projectId>/...).
    const hostMatches = parsed.hostname.toLowerCase().includes(projectId.toLowerCase());
    const pathMatches = parsed.pathname.split('/').filter(Boolean)[0] === projectId;
    if (!hostMatches && !pathMatches) {
      throw new Error(
        `Staging project mismatch: projectId "${projectId}" does not match Functions URL "${functionsBaseUrl}".`,
      );
    }
    return { env, projectId, functionsBaseUrl, useEmulators: false };
  }

  // Production mode: keep existing valid production target intact and reject mismatches.
  const prodProjectId = projectId || PRODUCTION_FIREBASE_PROJECT_ID;
  if (prodProjectId !== PRODUCTION_FIREBASE_PROJECT_ID) {
    throw new Error(
      `Production environment projectId "${prodProjectId}" does not match "${PRODUCTION_FIREBASE_PROJECT_ID}".`,
    );
  }
  const prodFnUrl = functionsBaseUrl || PRODUCTION_FUNCTIONS_BASE_URL;
  let parsedProd: URL;
  try {
    parsedProd = new URL(prodFnUrl);
  } catch {
    throw new Error(`Invalid production functionsBaseUrl "${prodFnUrl}".`);
  }
  if (parsedProd.protocol !== 'https:' || !parsedProd.hostname.includes(PRODUCTION_FIREBASE_PROJECT_ID)) {
    throw new Error(
      `Production functionsBaseUrl "${prodFnUrl}" must use HTTPS and target "${PRODUCTION_FIREBASE_PROJECT_ID}".`,
    );
  }

  return {
    env: 'production',
    projectId: prodProjectId,
    functionsBaseUrl: prodFnUrl,
    useEmulators: false,
  };
}

export function readMobileEnvironment(): ResolvedEnvironment {
  return resolveEnvironment({
    appEnv: process.env.EXPO_PUBLIC_APP_ENV,
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    functionsBaseUrl: process.env.EXPO_PUBLIC_FUNCTIONS_BASE_URL,
    emulatorHost: process.env.EXPO_PUBLIC_FIREBASE_EMULATOR_HOST,
    authEmulatorPort: process.env.EXPO_PUBLIC_AUTH_EMULATOR_PORT,
    firestoreEmulatorPort: process.env.EXPO_PUBLIC_FIRESTORE_EMULATOR_PORT,
    storageEmulatorPort: process.env.EXPO_PUBLIC_STORAGE_EMULATOR_PORT,
  });
}

export function getTourismApiBaseUrl(): string {
  return readMobileEnvironment().functionsBaseUrl;
}
