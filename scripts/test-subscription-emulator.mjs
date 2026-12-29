import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const require = createRequire(path.join(rootDir, 'functions', 'package.json'));
const admin = require('firebase-admin');

const entitlements = await import(
  `file:///${path.join(rootDir, 'functions', 'lib', 'entitlements.js').replace(/\\/g, '/')}`
);

const PROJECT_ID = process.env.GCLOUD_PROJECT || 'demo-torism-sub-test';
const AUTH_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';
const FS_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';

if (!process.env.FIREBASE_AUTH_EMULATOR_HOST || !process.env.FIRESTORE_EMULATOR_HOST) {
  console.error('Run via: firebase emulators:exec --only auth,firestore --project demo-torism-sub-test "node scripts/test-subscription-emulator.mjs"');
  process.exit(1);
}

admin.initializeApp({ projectId: PROJECT_ID });
const db = admin.firestore();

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

async function authEmulatorPost(endpoint, body) {
  const res = await fetch(`http://${AUTH_HOST}/identitytoolkit.googleapis.com/v1/${endpoint}?key=fake-api-key`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`Auth emulator ${endpoint} failed (${res.status}): ${JSON.stringify(json)}`);
  return json;
}

console.log(`Running Firebase Auth (${AUTH_HOST}) + Firestore (${FS_HOST}) Emulator integration tests...\n`);

await test('1. Auth Emulator: anonymous sign-in + server verifyIdToken detects anonymous provider', async () => {
  const anon = await authEmulatorPost('accounts:signUp', { returnSecureToken: true });
  const decoded = await admin.auth().verifyIdToken(anon.idToken);
  assert.equal(decoded.uid, anon.localId);
  assert.equal(decoded.firebase.sign_in_provider, 'anonymous');
});

await test('2. Auth Emulator: anonymous account links to email/password preserving same UID', async () => {
  const anon = await authEmulatorPost('accounts:signUp', { returnSecureToken: true });
  const linked = await authEmulatorPost('accounts:update', {
    idToken: anon.idToken,
    email: 'linked-royal@example.com',
    password: 'Password123!',
    returnSecureToken: true,
  });
  const decoded = await admin.auth().verifyIdToken(linked.idToken);
  assert.equal(decoded.uid, anon.localId);
  assert.equal(decoded.email, 'linked-royal@example.com');
  assert.notEqual(decoded.firebase.sign_in_provider, 'anonymous');
});

await test('3. Firestore Emulator: 10 concurrent quota requests allow exactly 5 and block 5', async () => {
  const uid = `concurrent-free-${Date.now()}`;
  const results = await Promise.all(
    Array.from({ length: 10 }, () =>
      entitlements.consumeDailyAiQuota(db, uid, 'concierge', false, '2026-12-28'),
    ),
  );
  const allowed = results.filter((r) => r.allowed).length;
  const blocked = results.filter((r) => !r.allowed && r.reason === 'USER_QUOTA_EXCEEDED').length;
  assert.equal(allowed, 5);
  assert.equal(blocked, 5);
});

await test('4. Firestore Emulator: anonymous IP cap prevents infinite anonymous-UID farming', async () => {
  const ipHash = entitlements.hashClientIp('203.0.113.42');
  let allowedTotal = 0;
  let ipBlockedTotal = 0;
  // 3 different anonymous UIDs on the same IP each trying 5 calls (15 total; IP cap = 10)
  for (let u = 1; u <= 3; u++) {
    const uid = `anon-farm-${u}-${Date.now()}`;
    for (let i = 0; i < 5; i++) {
      const r = await entitlements.consumeDailyAiQuota(db, uid, 'concierge', false, '2026-12-28', {
        isAnonymous: true,
        ipHash,
      });
      if (r.allowed) allowedTotal++;
      else if (r.reason === 'ANON_IP_QUOTA_EXCEEDED') ipBlockedTotal++;
    }
  }
  assert.equal(allowedTotal, 10);
  assert.equal(ipBlockedTotal, 5);
});

await test('5. Firestore Emulator: RevenueCat 503 failure does NOT cache a 5-min Free downgrade', async () => {
  const uid = `rc-outage-${Date.now()}`;
  const futureMs = Date.now() + 86400_000;
  const fail503 = async (url) => {
    assert.ok(String(url).includes('/v2/projects/proje85c4d88/customers/'));
    return { ok: false, status: 503, json: async () => ({}) };
  };
  const okRoyal = async (url) => {
    assert.ok(String(url).includes('/v2/projects/proje85c4d88/customers/'));
    return {
      ok: true,
      status: 200,
      json: async () => ({ items: [{ entitlement_id: 'entlec383bfb0c', expires_at: futureMs }] }),
    };
  };

  // First call hits 503 => returns free transiently, must NOT write negative cache
  const r1 = await entitlements.resolveEntitlementWithCache(db, uid, 'sk_v2_test', { fetchFn: fail503 });
  assert.equal(r1.isRoyal, false);
  assert.equal(r1.transientError, true);
  const snapAfter503 = await db.collection('user_entitlements').doc(uid).get();
  assert.equal(snapAfter503.exists, false);

  // Immediately after recovery/purchase, next call hits live RC v2 and gets Royal!
  const r2 = await entitlements.resolveEntitlementWithCache(db, uid, 'sk_v2_test', { fetchFn: okRoyal });
  assert.equal(r2.isRoyal, true);
  assert.equal(r2.apiVersion, 'v2');

  // If RC later hits 503 while valid Royal cache exists, user stays Royal (no false downgrade)
  const r3 = await entitlements.resolveEntitlementWithCache(db, uid, 'sk_v2_test', {
    forceRefresh: true,
    fetchFn: fail503,
  });
  assert.equal(r3.isRoyal, true);
  assert.equal(r3.transientError, true);
});

await test('6. Firestore Emulator: webhook deduplication, API outage retry, unrelated product, out-of-order, TRANSFER & refund', async () => {
  const uidA = `acct-a-${Date.now()}`;
  const uidB = `acct-b-${Date.now()}`;
  const futureMs = Date.now() + 30 * 86400_000;
  const state = { [uidA]: true, [uidB]: false };
  let apiOutage = false;
  let rcFetchCount = 0;

  const liveRcMock = async (url) => {
    rcFetchCount++;
    const u = String(url);
    assert.ok(u.includes('/v2/projects/proje85c4d88/customers/'), `Expected v2 endpoint, got ${u}`);
    if (apiOutage) {
      return { ok: false, status: 503, json: async () => ({}) };
    }
    const m = u.match(/\/customers\/([^/]+)\/active_entitlements/);
    const id = decodeURIComponent(m ? m[1] : '');
    return {
      ok: true,
      status: 200,
      json: async () => ({
        items: state[id] ? [{ entitlement_id: 'entlec383bfb0c', expires_at: futureMs }] : [],
      }),
    };
  };

  // Initial purchase for User A
  const ev1 = {
    event: {
      id: `evt-init-${Date.now()}`,
      type: 'INITIAL_PURCHASE',
      app_user_id: uidA,
      entitlement_ids: ['Discover Sri Lanka Pro'],
      event_timestamp_ms: 2000,
      expiration_at_ms: futureMs,
    },
  };
  const res1 = await entitlements.processRevenueCatWebhook(db, ev1, 'sk_v2_test', { fetchFn: liveRcMock });
  assert.equal(res1.ok, true);
  assert.equal(res1.reconciled[0].isRoyal, true);

  // Duplicate event ID ignored without calling RevenueCat API
  const callsBeforeDup = rcFetchCount;
  const dup = await entitlements.processRevenueCatWebhook(db, ev1, 'sk_v2_test', { fetchFn: liveRcMock });
  assert.equal(dup.ok, true);
  assert.equal(dup.duplicate, true);
  assert.equal(rcFetchCount, callsBeforeDup);

  // Unrelated product event does NOT clobber User A's Royal status
  const unrelated = await entitlements.processRevenueCatWebhook(
    db,
    {
      event: {
        id: `evt-other-${Date.now()}`,
        type: 'EXPIRATION',
        app_user_id: uidA,
        entitlement_ids: ['other_app_entitlement'],
        event_timestamp_ms: 3000,
      },
    },
    'sk_v2_test',
    { fetchFn: liveRcMock },
  );
  assert.equal(unrelated.ignored, true);
  const snapA = await db.collection('user_entitlements').doc(uidA).get();
  assert.equal(snapA.data().isRoyal, true);

  // Account switch isolation: User B remains free while User A is Royal
  const bCheck = await entitlements.resolveEntitlementWithCache(db, uidB, 'sk_v2_test', { fetchFn: liveRcMock });
  assert.equal(bCheck.isRoyal, false);

  // TRANSFER from User A -> User B during API outage: must fail retryably, then succeed on retry with same event.id
  state[uidA] = false;
  state[uidB] = true;
  const xferEvent = {
    event: {
      id: `evt-xfer-${Date.now()}`,
      type: 'TRANSFER',
      transferred_from: [uidA],
      transferred_to: [uidB],
      event_timestamp_ms: 4000,
    },
  };

  apiOutage = true;
  const xferFail = await entitlements.processRevenueCatWebhook(db, xferEvent, 'sk_v2_test', { fetchFn: liveRcMock });
  assert.equal(xferFail.ok, false);
  assert.equal(xferFail.retryable, true);
  const evDocFailed = (await db.collection('revenuecat_webhook_events').doc(xferEvent.event.id).get()).data();
  assert.equal(evDocFailed.status, 'failed');

  // Retry exact same event.id after API recovers
  apiOutage = false;
  const xferRetry = await entitlements.processRevenueCatWebhook(db, xferEvent, 'sk_v2_test', { fetchFn: liveRcMock });
  assert.equal(xferRetry.ok, true);
  assert.equal(xferRetry.duplicate, undefined);
  assert.equal((await db.collection('user_entitlements').doc(uidA).get()).data().isRoyal, false);
  assert.equal((await db.collection('user_entitlements').doc(uidB).get()).data().isRoyal, true);
  const evDocCompleted = (await db.collection('revenuecat_webhook_events').doc(xferEvent.event.id).get()).data();
  assert.equal(evDocCompleted.status, 'completed');
  assert.equal(evDocCompleted.attemptCount, 2);

  // Out-of-order older event (timestamp 1000 < 4000) without live RC key does NOT revert User B
  const stale = await entitlements.processRevenueCatWebhook(
    db,
    {
      event: {
        id: `evt-old-${Date.now()}`,
        type: 'EXPIRATION',
        app_user_id: uidB,
        entitlement_ids: ['Discover Sri Lanka Pro'],
        event_timestamp_ms: 1000,
      },
    },
    '',
  );
  assert.equal(stale.stale, true);
  assert.equal((await db.collection('user_entitlements').doc(uidB).get()).data().isRoyal, true);
});

console.log(`\nFirebase Emulator Integration Tests: ${passed} passed, ${failed} failed.`);
await admin.app().delete();
if (failed > 0) process.exit(1);
