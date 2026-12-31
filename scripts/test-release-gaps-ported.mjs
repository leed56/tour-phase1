/**
 * Ported release-gap regression tests (original 5 probes + positive cases
 * so rejecting every configuration can never pass).
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const requireRoot = createRequire(path.join(rootDir, 'package.json'));
const ts = requireRoot('typescript');

function load(file, mocks = {}, fetchFn) {
  const source = fs.readFileSync(path.join(rootDir, 'expo-client/src/' + file + '.ts'), 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const scope = {
    exports: {},
    require(name) {
      if (!Object.hasOwn(mocks, name)) throw Error('Add an offline mock for ' + name);
      return mocks[name];
    },
    fetch: fetchFn,
    URL,
    AbortController,
    setTimeout,
    clearTimeout,
    console,
    process,
    crypto: requireRoot('node:crypto').webcrypto,
  };
  vm.runInNewContext(code, scope, { filename: file + '.ts' });
  return scope.exports;
}

let passed = 0;
let failed = 0;
async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`[PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`[FAIL] ${name}:`, err instanceof Error ? err.message : err);
  }
}

const env = load('environment');

// Original 3 environment probes (negative)
await test('1. demo project must never select production Functions', () => {
  assert.throws(() => env.resolveEnvironment({ projectId: 'demo-local' }), /Refusing implicit production fallback/);
});

await test('2. staging project and Functions host must agree', () => {
  assert.throws(
    () => env.resolveEnvironment({ appEnv: 'staging', projectId: 'stage-a', functionsBaseUrl: 'https://us-central1-stage-b.cloudfunctions.net' }),
    /Staging project mismatch/,
  );
});

await test('3. emulator project and URL path must agree', () => {
  assert.throws(
    () => env.resolveEnvironment({ appEnv: 'emulator', projectId: 'demo-a', functionsBaseUrl: 'http://127.0.0.1:5001/demo-b/us-central1' }),
    /Emulator project mismatch/,
  );
});

// Positive environment tests (ensures rejecting everything cannot pass)
await test('4. Positive: matching production, staging & emulator configs succeed', () => {
  const prod = env.resolveEnvironment({ appEnv: 'production' });
  assert.equal(prod.env, 'production');
  assert.equal(prod.projectId, 'torism-8b895');
  assert.equal(prod.functionsBaseUrl, 'https://us-central1-torism-8b895.cloudfunctions.net');

  const stage = env.resolveEnvironment({
    appEnv: 'staging',
    projectId: 'ceylon-stage-01',
    functionsBaseUrl: 'https://us-central1-ceylon-stage-01.cloudfunctions.net',
  });
  assert.equal(stage.env, 'staging');
  assert.equal(stage.projectId, 'ceylon-stage-01');

  const emu = env.resolveEnvironment({
    appEnv: 'emulator',
    projectId: 'demo-ceylon-emu',
    functionsBaseUrl: 'http://127.0.0.1:5001/demo-ceylon-emu/us-central1',
  });
  assert.equal(emu.useEmulators, true);
  assert.equal(emu.projectId, 'demo-ceylon-emu');
});

// Original 2 tourismApi clientRequestId retry probes + distinct-intent positive check
await test('5. aiConcierge & generateItinerary send stable nonempty clientRequestId across retries & distinct IDs for new calls', async () => {
  const calls = [];
  const api = load(
    'tourismApi',
    {
      './mobileFirebaseAuth': { getFirebaseIdToken: async () => null },
      './environment': { getTourismApiBaseUrl: () => 'http://127.0.0.1:5001/demo-test/us-central1' },
      './analytics': { trackEvent() {} },
    },
    async (url, init) => {
      calls.push({ op: url.split('/').pop(), id: JSON.parse(init.body).clientRequestId });
      return { ok: false, status: 503, json: async () => ({ error: 'offline test' }) };
    },
  );

  await api.sendConciergeChatMessageDetailed({ language: 'en', history: [], message: 'Prompt 1' });
  await api.sendConciergeChatMessageDetailed({ language: 'en', history: [], message: 'Prompt 2' });
  await api.generateTourismItineraryDetailed({ language: 'en', days: 3, travelers: 2, budgetLevel: 'premium', interests: [] });

  const cCalls = calls.filter((c) => c.op === 'aiConcierge');
  assert.equal(cCalls.length, 4); // 2 attempts x 2 prompts
  assert.ok(cCalls[0].id && cCalls[0].id === cCalls[1].id, 'First prompt retries must share ID');
  assert.ok(cCalls[2].id && cCalls[2].id === cCalls[3].id, 'Second prompt retries must share ID');
  assert.notEqual(cCalls[0].id, cCalls[2].id, 'New prompt must receive a new clientRequestId');

  const iCalls = calls.filter((c) => c.op === 'generateItinerary');
  assert.equal(iCalls.length, 2);
  assert.ok(iCalls[0].id && iCalls[0].id === iCalls[1].id, 'Itinerary retries must share ID');
});

await test('6. Zero accidental production calls when env config is misconfigured', async () => {
  let networkCalls = 0;
  const api = load(
    'tourismApi',
    {
      './mobileFirebaseAuth': { getFirebaseIdToken: async () => null },
      './environment': {
        getTourismApiBaseUrl: () => {
          throw new Error('MISCONFIGURED_ENV');
        },
      },
      './analytics': { trackEvent() {} },
    },
    async () => {
      networkCalls += 1;
      throw new Error('Should never reach network');
    },
  );
  await assert.rejects(() => api.sendConciergeChatMessageDetailed({ language: 'en', history: [], message: 'hi' }), /MISCONFIGURED_ENV/);
  assert.equal(networkCalls, 0);
});

console.log(`\nPorted Release-Gap Tests: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
