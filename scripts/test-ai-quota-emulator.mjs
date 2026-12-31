/**
 * JDK 21 Firestore Emulator Suite:
 *  - P0.2 Atomic AI last-slot reservation (`reserveAiGeneration` + `completeAiGeneration`)
 *  - Replay of final allowed slot (0 extra provider calls, 0 extra charge)
 *  - 402 fallback releases slot without burning live quota
 *  - Changed payload mismatch (`payload_mismatch`) & active `in_flight` guard
 *  - Royal bypass
 *  - P0.3 Missing bucket fails closed (`status: "partial"`) vs `skipStorageForTestOnly: true`
 *  - Deletion removes `ai_usage_receipts`
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const require = createRequire(path.join(rootDir, 'functions', 'package.json'));
const admin = require('firebase-admin');

const aiMod = await import(`file:///${path.join(rootDir, 'functions', 'lib', 'aiQuotaService.js').replace(/\\/g, '/')}`);
const delMod = await import(`file:///${path.join(rootDir, 'functions', 'lib', 'accountDeletion.js').replace(/\\/g, '/')}`);

if (!process.env.FIRESTORE_EMULATOR_HOST) {
  console.error('FIRESTORE_EMULATOR_HOST required.');
  process.exit(1);
}

admin.initializeApp({ projectId: process.env.GCLOUD_PROJECT || 'demo-torism-ai-gap' });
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

await test('1. Last-slot race: 5 concurrent free requests with 1 slot left reserve strictly 1 slot', async () => {
  const uid = `last_slot_${Date.now()}`;
  const dayKey = '2026-12-30';
  await db.collection('ai_usage_daily').doc(`${uid}_${dayKey}`).set({ uid, dayKey, conciergeCount: 4, conciergeReserved: 0 });

  const results = await Promise.all(
    Array.from({ length: 5 }, (_, i) =>
      aiMod.reserveAiGeneration(db, {
        uid,
        kind: 'concierge',
        isRoyal: false,
        requestId: `req_race_${i}`,
        payloadHash: aiMod.hashAiPayload({ msg: `prompt ${i}` }),
        dayKey,
      }),
    ),
  );
  const winners = results.filter((r) => r.state === 'reserved');
  const denied = results.filter((r) => r.state === 'quota_exceeded');
  assert.equal(winners.length, 1, 'Exactly one caller may reserve the final slot');
  assert.equal(denied.length, 4, 'Other 4 callers must receive quota_exceeded');

  // Complete winner as 402 fallback -> slot released, used stays 4!
  const fbDone = await aiMod.completeAiGeneration(db, winners[0], {
    source: 'curated_fallback',
    cachedResponse: { message: 'curated fallback reply' },
  });
  assert.equal(fbDone.used, 4);
  assert.equal(fbDone.remaining, 1);
  assert.equal(fbDone.consumed, false);

  // Now reserve & complete as live Gemini -> used becomes 5, remaining 0!
  const liveRes = await aiMod.reserveAiGeneration(db, {
    uid,
    kind: 'concierge',
    isRoyal: false,
    requestId: 'req_final_live',
    payloadHash: aiMod.hashAiPayload({ msg: 'final live' }),
    dayKey,
  });
  assert.equal(liveRes.state, 'reserved');
  const liveDone = await aiMod.completeAiGeneration(db, liveRes, {
    source: 'gemini',
    cachedResponse: { message: 'live gemini answer' },
  });
  assert.equal(liveDone.used, 5);
  assert.equal(liveDone.remaining, 0);
  assert.equal(liveDone.consumed, true);

  // Replay of the FINAL allowed request returns cached reply even though remaining === 0!
  const replay = await aiMod.reserveAiGeneration(db, {
    uid,
    kind: 'concierge',
    isRoyal: false,
    requestId: 'req_final_live',
    payloadHash: aiMod.hashAiPayload({ msg: 'final live' }),
    dayKey,
  });
  assert.equal(replay.state, 'replay');
  assert.equal(replay.cachedResponse.message, 'live gemini answer');
  assert.equal(replay.consumed, true);

  // Same requestId with DIFFERENT payload -> payload_mismatch (409)
  const mismatch = await aiMod.reserveAiGeneration(db, {
    uid,
    kind: 'concierge',
    isRoyal: false,
    requestId: 'req_final_live',
    payloadHash: aiMod.hashAiPayload({ msg: 'tampered input' }),
    dayKey,
  });
  assert.equal(mismatch.state, 'payload_mismatch');
});

await test('2. Active in_flight reservation blocks duplicate paid provider call & Royal bypasses free cap', async () => {
  const uid = `inflight_${Date.now()}`;
  const dayKey = '2026-12-30';
  const hash = aiMod.hashAiPayload({ msg: 'slow call' });
  const r1 = await aiMod.reserveAiGeneration(db, { uid, kind: 'itinerary', isRoyal: false, requestId: 'slow_1', payloadHash: hash, dayKey });
  assert.equal(r1.state, 'reserved');
  const r2 = await aiMod.reserveAiGeneration(db, { uid, kind: 'itinerary', isRoyal: false, requestId: 'slow_1', payloadHash: hash, dayKey });
  assert.equal(r2.state, 'in_flight');

  // Royal user bypasses free cap even past 5
  const rUid = `royal_${Date.now()}`;
  await db.collection('ai_usage_daily').doc(`${rUid}_${dayKey}`).set({ uid: rUid, dayKey, itineraryCount: 99 });
  const royalRes = await aiMod.reserveAiGeneration(db, {
    uid: rUid,
    kind: 'itinerary',
    isRoyal: true,
    requestId: 'royal_100',
    payloadHash: aiMod.hashAiPayload({ days: 7 }),
    dayKey,
  });
  assert.equal(royalRes.state, 'reserved');
});

await test('3. Account deletion deletes ai_usage_receipts & missing bucket fails closed (partial)', async () => {
  const uid = `del_receipt_${Date.now()}`;
  await db.collection('ai_usage_receipts').doc(`rcpt_${uid}`).set({ uid, kind: 'concierge', status: 'completed' });

  // Without skipStorageForTestOnly, missing bucket MUST fail closed -> partial!
  const partial = await delMod.executePaginatedAccountDeletion(
    db,
    uid,
    () => admin.firestore.FieldValue.serverTimestamp(),
    { bucket: null },
  );
  assert.equal(partial.ok, false);
  assert.equal(partial.status, 'partial');
  assert.ok(partial.failedStages.includes('storage_uploads'));
  assert.equal(partial.counts.deletedUsageReceipts, 1);
  assert.equal((await db.collection('ai_usage_receipts').doc(`rcpt_${uid}`).get()).exists, false);
  assert.equal((await db.collection('account_deletion_jobs').doc(uid).get()).exists, true);
});

await test('4. Guest requests settle user and network reservations on fallback, error and success', async () => {
  const uid = 'guest_' + Date.now();
  const ipHash = 'net_' + uid;
  for (const kind of ['concierge', 'itinerary']) {
    for (const source of ['curated_fallback', 'error', 'gemini']) {
      const reservation = await aiMod.reserveAiGeneration(db, {
        uid, kind, isRoyal: false, isAnonymous: true, ipHash,
        requestId: kind + source, payloadHash: aiMod.hashAiPayload({ kind, source }),
      });
      assert.equal(reservation.state, 'reserved');
      if (source === 'error') await aiMod.releaseAiReservationOnError(db, reservation);
      else {
        const result = await aiMod.completeAiGeneration(db, reservation, { source, cachedResponse: { message: 'test' } });
        assert.equal(result.consumed, source === 'gemini');
      }
      const network = (await db.collection('ai_usage_ip_daily').doc(ipHash + '_' + reservation.dayKey).get()).data();
      const daily = (await db.collection('ai_usage_daily').doc(uid + '_' + reservation.dayKey).get()).data();
      assert.equal(network.totalAnonReserved, 0);
      assert.equal(network.totalAnonCount, Number(kind === 'itinerary') + Number(source === 'gemini'));
      assert.equal(daily[kind + 'Reserved'], 0);
      assert.equal(daily[kind + 'Count'], Number(source === 'gemini'));
    }
  }
});

console.log(`\nAI Reservation, Replay & Deletion Bucket Guard Emulator Suite: ${passed} passed, ${failed} failed.`);
await admin.app().delete();
if (failed > 0) process.exit(1);
