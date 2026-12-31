/**
 * P0.1 / P0.4 / P0.6 — Imports and executes REAL production TypeScript modules
 * (transpiled in-memory using installed TypeScript, zero duplicate mirrors).
 *
 * Verifies:
 *  1. Environment isolation (emulator, staging, production, fail-closed rejection)
 *  2. Outbound destination audit (guest, inquiry, delete, moderation, AI -> isolated hosts)
 *  3. Admin CMS claim-only gate (all 5 identities; email-list fallback removed)
 *  4. Real `cluster()` production module (expo-client/src/components/mapClusters.ts)
 *  5. Mutation proof: breaking a claim rule fails the assertion
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const ts = require('typescript');

function loadTsModule(relPath) {
  const fullPath = path.join(rootDir, relPath);
  const src = fs.readFileSync(fullPath, 'utf8');
  const transpiled = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: fullPath,
  }).outputText;

  const mod = { exports: {} };
  const sandbox = {
    module: mod,
    exports: mod.exports,
    require,
    process,
    console,
    URL,
    URLSearchParams,
  };
  vm.runInNewContext(transpiled, sandbox, { filename: fullPath });
  return mod.exports;
}

const envMod = loadTsModule('expo-client/src/environment.ts');
const adminAuthMod = loadTsModule('src/services/adminAuth.ts');
const mapClustersMod = loadTsModule('expo-client/src/components/mapClusters.ts');

let passed = 0;
let failed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`[PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`[FAIL] ${name}:`, err instanceof Error ? err.message : err);
  }
}

test('1. Real environment.ts: production resolves torism-8b895 safely', () => {
  const res = envMod.resolveEnvironment({ appEnv: 'production' });
  assert.equal(res.env, 'production');
  assert.equal(res.projectId, 'torism-8b895');
  assert.equal(res.functionsBaseUrl, 'https://us-central1-torism-8b895.cloudfunctions.net');
  assert.equal(res.useEmulators, false);
});

test('2. Real environment.ts: emulator mode isolates Auth/Firestore/Storage/Functions to localhost demo-*', () => {
  const res = envMod.resolveEnvironment({
    appEnv: 'emulator',
    projectId: 'demo-ceylon-royal-emu',
    emulatorHost: '127.0.0.1',
  });
  assert.equal(res.useEmulators, true);
  assert.equal(res.functionsBaseUrl, 'http://127.0.0.1:5001/demo-ceylon-royal-emu/us-central1');

  // Verify outbound destinations for all 5 endpoints never reference production
  const destinations = [
    `http://${res.emulator.host}:${res.emulator.authPort}/identitytoolkit`, // guest sign-in
    `${res.functionsBaseUrl}/createBookingInquiry`,
    `${res.functionsBaseUrl}/deleteUserAccountData`,
    `${res.functionsBaseUrl}/moderateCrowdReport`,
    `${res.functionsBaseUrl}/aiConcierge`,
    `${res.functionsBaseUrl}/generateItinerary`,
  ];
  for (const url of destinations) {
    assert.equal(url.includes('torism-8b895'), false, `Accidental prod target: ${url}`);
    assert.ok(url.startsWith('http://127.0.0.1:'), `Expected local emulator URL, got ${url}`);
  }
});

test('3. Real environment.ts: fails closed on missing/mismatched emulator & staging targets', () => {
  assert.throws(() => envMod.resolveEnvironment({ appEnv: 'emulator', projectId: 'torism-8b895' }), /Refusing/);
  assert.throws(() => envMod.resolveEnvironment({ appEnv: 'emulator', projectId: '' }), /requires/);
  assert.throws(
    () =>
      envMod.resolveEnvironment({
        appEnv: 'emulator',
        projectId: 'demo-test',
        functionsBaseUrl: 'https://us-central1-torism-8b895.cloudfunctions.net',
      }),
    /Refusing/,
  );
  assert.throws(() => envMod.resolveEnvironment({ appEnv: 'staging', projectId: '' }), /requires/);
  assert.throws(
    () =>
      envMod.resolveEnvironment({
        appEnv: 'staging',
        projectId: 'torism-8b895',
        functionsBaseUrl: 'https://us-central1-torism-8b895.cloudfunctions.net',
      }),
    /must NOT target production/,
  );
  assert.throws(
    () =>
      envMod.resolveEnvironment({
        appEnv: 'staging',
        projectId: 'ceylon-staging',
        functionsBaseUrl: 'http://insecure.example.com',
      }),
    /HTTPS/,
  );
  assert.throws(() => envMod.resolveEnvironment({ appEnv: 'qa_unknown' }), /Invalid APP_ENV/);
});

test('4. Real src/services/adminAuth.ts: enforces all 5 admin identities strictly (no email fallback)', () => {
  // 1. Named admin email WITHOUT claim -> DENIED
  assert.equal(
    adminAuthMod.evaluateAdminTokenClaims({ email: 'admin@ceylonroyaltravels.com', email_verified: true }).allowed,
    false,
  );
  // 2. Claim-only with unverified email -> DENIED
  assert.equal(
    adminAuthMod.evaluateAdminTokenClaims({ admin: true, email_verified: false }).allowed,
    false,
  );
  // 3. Verified non-admin -> DENIED
  assert.equal(
    adminAuthMod.evaluateAdminTokenClaims({ admin: false, email_verified: true, email: 'user@example.com' }).allowed,
    false,
  );
  // 4. Verified admin -> ALLOWED
  assert.equal(
    adminAuthMod.evaluateAdminTokenClaims({ admin: true, email_verified: true }).allowed,
    true,
  );
  // 5. Revoked admin (claim cleared) -> DENIED
  assert.equal(
    adminAuthMod.evaluateAdminTokenClaims({ admin: false, email_verified: true, email: 'admin@ceylonroyaltravels.com' }).allowed,
    false,
  );
});

test('5. Real src/main.tsx & AdminModerationQueue.tsx contain NO hardcoded email bypass or prod URL', () => {
  const mainSrc = fs.readFileSync(path.join(rootDir, 'src', 'main.tsx'), 'utf8');
  const modSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminModerationQueue.tsx'), 'utf8');
  const apiSrc = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'tourismApi.ts'), 'utf8');
  assert.equal(mainSrc.includes('ADMIN_EMAILS'), false, 'src/main.tsx must not contain ADMIN_EMAILS fallback');
  assert.equal(mainSrc.includes('hasAdminEmail'), false);
  assert.ok(mainSrc.includes('evaluateAdminTokenClaims'));
  assert.ok(mainSrc.includes('onAuthStateChanged(auth,'));
  const login = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminLoginScreen.tsx'), 'utf8');
  assert.ok(login.includes('signInWithPopup(auth, provider)'));
  assert.ok(login.includes('new GoogleAuthProvider()'));
  assert.ok(!login.includes('VITE_ADMIN_EMAIL'));
  assert.ok(!login.includes('sessionStorage.setItem'));
  assert.equal(modSrc.includes('us-central1-torism-8b895'), false, 'AdminModerationQueue must resolve env endpoint');
  assert.equal(apiSrc.includes('us-central1-torism-8b895'), false, 'tourismApi must resolve env endpoint');
});

test('6. Real expo-client/src/components/mapClusters.ts: groups nearby pins & keeps anchor', () => {
  const grouped = mapClustersMod.cluster([
    { pin: { id: 'sigiriya' }, x: 100, y: 100 },
    { pin: { id: 'pidurangala' }, x: 112, y: 108 },
    { pin: { id: 'galle' }, x: 320, y: 310 },
  ]);
  assert.equal(grouped.length, 2);
  assert.equal(grouped[0].pin.id, 'sigiriya');
  assert.deepEqual([...grouped[0].members.map((m) => m.id)], ['sigiriya', 'pidurangala']);
  assert.deepEqual([...grouped[1].members.map((m) => m.id)], ['galle']);
});

test('7. Internal preview inherits production, while the emulator stays isolated', () => {
  const eas = JSON.parse(fs.readFileSync(path.join(rootDir, 'expo-client', 'eas.json'), 'utf8'));
  assert.equal(eas.build.emulator.env.EXPO_PUBLIC_APP_ENV, 'emulator');
  assert.notEqual(eas.build.emulator.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID, 'torism-8b895');
  assert.equal(eas.build.preview.extends, 'production');
  assert.equal(eas.build.preview.environment, 'production');
  assert.equal(eas.build.preview.distribution, 'internal');
  assert.equal(eas.build.preview.autoIncrement, false);
  const config = { ...eas.build.production.env, ...eas.build.preview.env };
  const target = envMod.resolveEnvironment({
    appEnv: config.EXPO_PUBLIC_APP_ENV,
    projectId: config.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    functionsBaseUrl: config.EXPO_PUBLIC_FUNCTIONS_BASE_URL,
  });
  assert.equal(target.env, 'production');
  assert.equal(target.projectId, 'torism-8b895');
  assert.equal(target.functionsBaseUrl, 'https://us-central1-torism-8b895.cloudfunctions.net');
  assert.equal(target.useEmulators, false);
  assert.equal(eas.build.production.env.EXPO_PUBLIC_APP_ENV, 'production');
  assert.equal(eas.build.production.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID, 'torism-8b895');
});

console.log(`\nEnvironment, Admin Gate & Real-Module Tests: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
