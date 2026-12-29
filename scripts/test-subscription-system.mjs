import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// Import compiled backend entitlement module (built via `npm --prefix functions run build`)
const entitlements = await import(`file:///${path.join(rootDir, 'functions', 'lib', 'entitlements.js').replace(/\\/g, '/')}`);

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

// Replicate pure client helpers from SubscriptionState.ts logic for deterministic Node assertions
const ACTIVE_ENTITLEMENT_IDS = ['Discover Sri Lanka Pro', 'royal'];
function selectMonthlyPackage(offering) {
  if (!offering) return null;
  if (offering.monthly) return offering.monthly;
  const list = offering.availablePackages || [];
  return (
    list.find((p) => String(p.packageType || '').toUpperCase() === 'MONTHLY') ||
    list.find((p) => String(p.identifier || '').toLowerCase() === '$rc_monthly') ||
    list.find((p) => /month/i.test(String(p.identifier || ''))) ||
    null
  );
}

function evaluateEntitlementInfo(info, nowMs = Date.now()) {
  const active = info?.entitlements?.active;
  if (!active) return { status: 'free', entitlementId: null, expiresAt: null };
  for (const id of ACTIVE_ENTITLEMENT_IDS) {
    const ent = active[id];
    if (!ent) continue;
    const exp = ent.expirationDate ? Date.parse(ent.expirationDate) : null;
    if (exp && exp <= nowMs) continue;
    return { status: 'royal', entitlementId: id, expiresAt: ent.expirationDate || null };
  }
  return { status: 'free', entitlementId: null, expiresAt: null };
}

// In-memory serialized Firestore transaction mock for concurrent quota tests
function createSerializedFirestoreMock() {
  const store = new Map();
  let lock = Promise.resolve();
  return {
    collection: (col) => ({
      doc: (id) => ({ key: `${col}/${id}` }),
    }),
    runTransaction: (fn) => {
      const run = lock.then(async () => {
        const staged = new Map();
        const tx = {
          get: async (ref) => {
            const val = store.get(ref.key);
            return { exists: val !== undefined, data: () => (val ? { ...val } : undefined) };
          },
          set: (ref, data, opts) => {
            const prev = opts?.merge ? store.get(ref.key) || {} : {};
            staged.set(ref.key, { ...prev, ...data });
          },
        };
        const result = await fn(tx);
        for (const [k, v] of staged.entries()) store.set(k, v);
        return result;
      });
      lock = run.then(() => undefined, () => undefined);
      return run;
    },
  };
}

await test('1. Missing RevenueCat keys: server defaults safely to free', async () => {
  const res = await entitlements.verifyRevenueCatEntitlement('user-123', '');
  assert.equal(res.isRoyal, false);
  assert.equal(res.source, 'default_free');
});

await test('2. Correct monthly package selection ignores non-monthly first package', async () => {
  const offering = {
    availablePackages: [
      { identifier: '$rc_annual', packageType: 'ANNUAL' },
      { identifier: '$rc_lifetime', packageType: 'LIFETIME' },
      { identifier: '$rc_monthly', packageType: 'MONTHLY' },
    ],
  };
  const selected = selectMonthlyPackage(offering);
  assert.equal(selected?.identifier, '$rc_monthly');
});

await test('3. Free membership when no active entitlements', async () => {
  const res = evaluateEntitlementInfo({ entitlements: { active: {} } });
  assert.equal(res.status, 'free');
});

await test('4. Active Royal entitlement recognized for both Discover Sri Lanka Pro and royal', async () => {
  const future = new Date(Date.now() + 86400_000).toISOString();
  const a = evaluateEntitlementInfo({ entitlements: { active: { 'Discover Sri Lanka Pro': { expirationDate: future } } } });
  const b = evaluateEntitlementInfo({ entitlements: { active: { royal: { expirationDate: future } } } });
  assert.equal(a.status, 'royal');
  assert.equal(b.status, 'royal');
});

await test('5. Expired subscription returns free access', async () => {
  const past = new Date(Date.now() - 60_000).toISOString();
  const res = evaluateEntitlementInfo({ entitlements: { active: { 'Discover Sri Lanka Pro': { expirationDate: past } } } });
  assert.equal(res.status, 'free');
});

await test('6. Server RevenueCat REST verification rejects expired & accepts active', async () => {
  const future = new Date(Date.now() + 3600_000).toISOString();
  const past = new Date(Date.now() - 3600_000).toISOString();

  const activeMock = async () => ({
    ok: true,
    json: async () => ({ subscriber: { entitlements: { 'Discover Sri Lanka Pro': { expires_date: future } } } }),
  });
  const expiredMock = async () => ({
    ok: true,
    json: async () => ({ subscriber: { entitlements: { 'Discover Sri Lanka Pro': { expires_date: past } } } }),
  });

  const r1 = await entitlements.verifyRevenueCatEntitlement('uid-royal', 'sk_test_mock', activeMock);
  const r2 = await entitlements.verifyRevenueCatEntitlement('uid-expired', 'sk_test_mock', expiredMock);
  assert.equal(r1.isRoyal, true);
  assert.equal(r2.isRoyal, false);
});

await test('7. RevenueCat webhook lifecycle: renewal grants, refund/expiration revokes, unrelated ignored', async () => {
  const futureMs = Date.now() + 30 * 86400_000;
  const grant = entitlements.parseRevenueCatWebhookEvent({
    event: { id: 'e1', type: 'RENEWAL', app_user_id: 'uid-a', entitlement_ids: ['Discover Sri Lanka Pro'], expiration_at_ms: futureMs },
  });
  const revoke = entitlements.parseRevenueCatWebhookEvent({
    event: { id: 'e2', type: 'REFUND', app_user_id: 'uid-a', entitlement_ids: ['Discover Sri Lanka Pro'], expiration_at_ms: futureMs },
  });
  const unrelated = entitlements.parseRevenueCatWebhookEvent({
    event: { id: 'e3', type: 'EXPIRATION', app_user_id: 'uid-a', entitlement_ids: ['unrelated_product'], expiration_at_ms: futureMs },
  });
  const xfer = entitlements.parseRevenueCatWebhookEvent({
    event: { id: 'e4', type: 'TRANSFER', transferred_from: ['uid-a'], transferred_to: ['uid-b'] },
  });
  assert.equal(grant?.fallbackIsRoyal, true);
  assert.equal(revoke?.fallbackIsRoyal, false);
  assert.equal(unrelated?.isRelevantProduct, false);
  assert.deepEqual(xfer?.affectedUids, ['uid-a', 'uid-b']);
});

await test('8. Backend unauthorized access & webhook auth header verification', async () => {
  assert.equal(entitlements.extractBearerToken(undefined), null);
  assert.equal(entitlements.extractBearerToken('Basic abc123'), null);
  assert.equal(entitlements.extractBearerToken('Bearer valid.jwt.token'), 'valid.jwt.token');
  assert.equal(entitlements.verifyWebhookAuthHeader('Bearer wrong', 'expected-secret'), false);
  assert.equal(entitlements.verifyWebhookAuthHeader('Bearer expected-secret', 'expected-secret'), true);
});

await test('9. Daily quota exhaustion enforces 5/day for Free Explorer and unlimited for Royal', async () => {
  const db = createSerializedFirestoreMock();
  for (let i = 1; i <= 5; i++) {
    const q = await entitlements.consumeDailyAiQuota(db, 'free-user', 'concierge', false, '2026-12-28');
    assert.equal(q.allowed, true);
    assert.equal(q.remaining, 5 - i);
  }
  const sixth = await entitlements.consumeDailyAiQuota(db, 'free-user', 'concierge', false, '2026-12-28');
  assert.equal(sixth.allowed, false);
  assert.equal(sixth.remaining, 0);

  // Account switching / separate Royal account has unlimited access
  for (let i = 0; i < 8; i++) {
    const rq = await entitlements.consumeDailyAiQuota(db, 'royal-user', 'concierge', true, '2026-12-28');
    assert.equal(rq.allowed, true);
  }
});

await test('10. Concurrent quota requests cannot bypass 5/day atomic transaction limit', async () => {
  const db = createSerializedFirestoreMock();
  const results = await Promise.all(
    Array.from({ length: 10 }, () =>
      entitlements.consumeDailyAiQuota(db, 'race-user', 'itinerary', false, '2026-12-28'),
    ),
  );
  const allowedCount = results.filter((r) => r.allowed).length;
  const blockedCount = results.filter((r) => !r.allowed).length;
  assert.equal(allowedCount, 5);
  assert.equal(blockedCount, 5);
});

await test('11. UI copy compliance: no one-time payment wording and no fictional card 8824', async () => {
  const paywallI18n = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'paywallI18n.ts'), 'utf8');
  const profileSrc = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'ProfileBookingsScreen.tsx'), 'utf8');
  const subStateSrc = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'SubscriptionState.ts'), 'utf8');

  assert.equal(/One-time payment|No auto-renewal|Paiement unique/i.test(paywallI18n), false);
  assert.equal(profileSrc.includes('8824'), false);
  assert.equal(subStateSrc.includes('purchaseInFlight'), true);
  assert.equal(subStateSrc.includes('selectMonthlyPackage'), true);
});

console.log(`\nSubscription & Backend Security Tests: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
