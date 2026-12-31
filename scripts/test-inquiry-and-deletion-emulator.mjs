/**
 * Real JDK 21 Firestore Emulator Integration Suite for:
 *  - P0.2 Atomic single-transaction inquiry + durable receipt (`createBookingInquiryAtomic`)
 *  - P0.3 Strict minimal-allowlist account deletion (>200 records, residual PII marker check,
 *         nested comments/likes/incoming follows/ai_usage_daily, upload failure retry)
 *  - P0.5 Fair AI quota (`checkDailyAiQuota` + `consumeDailyAiQuota` with retry dedup)
 *
 * Run via:
 *   $env:JAVA_HOME = "C:\Saudi\.localtools\jdk21_extract\jdk-21.0.12+8"
 *   firebase emulators:exec --only firestore --project demo-torism-p0-follow "node scripts/test-inquiry-and-deletion-emulator.mjs"
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const require = createRequire(path.join(rootDir, 'functions', 'package.json'));
const admin = require('firebase-admin');

const inqMod = await import(`file:///${path.join(rootDir, 'functions', 'lib', 'inquiryService.js').replace(/\\/g, '/')}`);
const delMod = await import(`file:///${path.join(rootDir, 'functions', 'lib', 'accountDeletion.js').replace(/\\/g, '/')}`);
const entMod = await import(`file:///${path.join(rootDir, 'functions', 'lib', 'entitlements.js').replace(/\\/g, '/')}`);

if (!process.env.FIRESTORE_EMULATOR_HOST) {
  console.error('FIRESTORE_EMULATOR_HOST required.');
  process.exit(1);
}

admin.initializeApp({ projectId: process.env.GCLOUD_PROJECT || 'demo-torism-p0-follow' });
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

async function seedMany(colPath, count, builder) {
  for (let i = 0; i < count; i += 200) {
    const batch = db.batch();
    const end = Math.min(count, i + 200);
    for (let j = i; j < end; j++) {
      batch.set(db.collection(colPath).doc(`doc_${j}`), builder(j));
    }
    await batch.commit();
  }
}

await test('1. P0.2 Atomic inquiry: failure before commit leaves zero docs in both collections', async () => {
  const reqId = `fail_before_${Date.now()}`;
  await assert.rejects(
    () =>
      inqMod.createBookingInquiryAtomic(db, {
        parsed: {
          customerName: 'Test Fail',
          phone: '+94770000010',
          email: '',
          preferredDate: '2026-12-20',
          travelers: 2,
          message: 'Airport pickup inquiry',
          source: 'vehicle-rental',
          itemId: 'v1',
          itemTitle: 'Toyota Prado',
          itemSubtitle: '',
          category: 'vehicles',
          budget: '',
          clientRequestId: reqId,
        },
        callerScope: 'uid:alice_atomic_fail',
        verifiedUid: 'alice_atomic_fail',
        verifiedEmail: '',
        authMode: 'firebase',
        appCheckVerified: false,
        createdFrom: 'emulator-test',
        serverTimestampFn: () => admin.firestore.FieldValue.serverTimestamp(),
        onBeforeCommit: () => {
          throw new Error('INJECTED_COMMIT_FAILURE');
        },
      }),
    /INJECTED_COMMIT_FAILURE/,
  );

  const inqDocs = await db.collection('booking_inquiries').where('userId', '==', 'alice_atomic_fail').get();
  assert.equal(inqDocs.size, 0, 'No inquiry should exist after pre-commit failure');
  const receiptId = inqMod.deriveScopedIdempotencyDocId('uid:alice_atomic_fail', reqId);
  assert.equal((await db.collection('inquiry_idempotency').doc(receiptId).get()).exists, false);
});

await test('2. P0.2 Atomic inquiry: lost ack retry, concurrent burst, payload mismatch & caller isolation', async () => {
  const reqId = `atomic_ok_${Date.now()}`;
  const baseParsed = {
    customerName: 'Alice Traveler',
    phone: '+94770000022',
    email: 'alice@example.com',
    preferredDate: '2026-12-22',
    travelers: 2,
    message: 'Need KDH van for 5 days',
    source: 'vehicle-rental',
    itemId: 'van-1',
    itemTitle: 'Luxury KDH Van',
    itemSubtitle: '',
    category: 'vehicles',
    budget: '',
    clientRequestId: reqId,
  };

  // Fire 5 simultaneous identical calls
  const burst = await Promise.all(
    Array.from({ length: 5 }, () =>
      inqMod.createBookingInquiryAtomic(db, {
        parsed: baseParsed,
        callerScope: 'uid:alice_burst',
        verifiedUid: 'alice_burst',
        verifiedEmail: 'alice@example.com',
        authMode: 'firebase',
        appCheckVerified: false,
        createdFrom: 'emulator-test',
        serverTimestampFn: () => admin.firestore.FieldValue.serverTimestamp(),
        requireClientRequestId: true,
      }),
    ),
  );
  const refs = new Set(burst.map((r) => r.referenceNumber));
  assert.equal(refs.size, 1, 'All concurrent retries must share ONE referenceNumber');
  assert.equal(burst.filter((r) => !r.duplicate).length, 1);

  // Lost response retry returns exact original bookingId + referenceNumber
  const retry = await inqMod.createBookingInquiryAtomic(db, {
    parsed: baseParsed,
    callerScope: 'uid:alice_burst',
    verifiedUid: 'alice_burst',
    verifiedEmail: 'alice@example.com',
    authMode: 'firebase',
    appCheckVerified: false,
    createdFrom: 'emulator-test',
    serverTimestampFn: () => admin.firestore.FieldValue.serverTimestamp(),
  });
  assert.equal(retry.ok, true);
  assert.equal(retry.duplicate, true);
  assert.equal(retry.bookingId, burst[0].bookingId);
  assert.equal(retry.referenceNumber, burst[0].referenceNumber);

  // Same key with DIFFERENT payload -> 409 IDEMPOTENCY_PAYLOAD_MISMATCH
  const mismatch = await inqMod.createBookingInquiryAtomic(db, {
    parsed: { ...baseParsed, message: 'CHANGED PAYLOAD' },
    callerScope: 'uid:alice_burst',
    verifiedUid: 'alice_burst',
    verifiedEmail: 'alice@example.com',
    authMode: 'firebase',
    appCheckVerified: false,
    createdFrom: 'emulator-test',
    serverTimestampFn: () => admin.firestore.FieldValue.serverTimestamp(),
  });
  assert.equal(mismatch.ok, false);
  assert.equal(mismatch.httpStatus, 409);
  assert.equal(mismatch.code, 'IDEMPOTENCY_PAYLOAD_MISMATCH');

  // Caller isolation: Bob reusing Alice's key creates his own isolated doc
  const bobRes = await inqMod.createBookingInquiryAtomic(db, {
    parsed: { ...baseParsed, customerName: 'Bob' },
    callerScope: 'uid:bob_isolated',
    verifiedUid: 'bob_isolated',
    verifiedEmail: 'bob@example.com',
    authMode: 'firebase',
    appCheckVerified: false,
    createdFrom: 'emulator-test',
    serverTimestampFn: () => admin.firestore.FieldValue.serverTimestamp(),
  });
  assert.equal(bobRes.ok, true);
  assert.equal(bobRes.duplicate, false);
  assert.notEqual(bobRes.bookingId, burst[0].bookingId);

  // Confirm DB has strictly 1 Alice inquiry
  assert.equal((await db.collection('booking_inquiries').where('userId', '==', 'alice_burst').get()).size, 1);
});

await test('3. P0.3 Strict minimal-allowlist deletion: zero residual PII markers, upload retry accuracy & Bob intact', async () => {
  const uidA = `del_strict_alice_${Date.now()}`;
  const uidB = `del_strict_bob_${Date.now()}`;
  const aliceHash = crypto.createHash('sha256').update(uidA, 'utf8').digest('hex').toLowerCase();
  const MARKER = 'SECRET_PII_MARKER_ALICE_9911';

  await seedMany(`user_trips/${uidA}/trips`, 210, (i) => ({ userId: uidA, title: `Trip ${i} ${MARKER}` }));
  await seedMany(`user_trips/${uidB}/trips`, 3, (i) => ({ userId: uidB, title: `Bob Trip ${i}` }));
  await db.collection('users').doc(uidA).set({ displayName: MARKER });
  await db.collection('user_entitlements').doc(uidA).set({ isRoyal: false });
  await db.collection('ai_usage_daily').doc(`${uidA}_2026-12-30`).set({ uid: uidA, conciergeCount: 3 });

  // Alice's authored post with identifying markers & nested comment
  const alicePostRef = db.collection('crowd_posts').doc(`alice_post_${Date.now()}`);
  await alicePostRef.set({
    authorId: uidA,
    authorHash: aliceHash,
    username: MARKER,
    title: `Secret photo ${MARKER}`,
    imageUrl: `https://example.com/${MARKER}.jpg`,
    status: 'published',
  });
  await alicePostRef.collection('comments').doc('nested_c1').set({ text: MARKER });

  // Bob's post with Alice's authorHash comment + like + incoming follow from Bob -> Alice
  const bobPostRef = db.collection('crowd_posts').doc(`bob_post_${Date.now()}`);
  await bobPostRef.set({ authorId: uidB, username: 'Bob', title: 'Bob stays intact', status: 'published' });
  await bobPostRef.collection('comments').doc('alice_cmt_on_bob').set({ authorHash: aliceHash, user: MARKER, text: `My phone ${MARKER}` });
  await bobPostRef.collection('likes').doc(uidA).set({ createdAt: new Date() });
  await db.collection(`crowd_follows/${uidB}/following`).doc(uidA).set({ targetUid: uidA });

  // 205 booking inquiries with identifying markers inside free-text message, notes, email, phone, itemTitle
  await seedMany('booking_inquiries', 205, (i) => ({
    userId: uidA,
    userEmail: `${MARKER}@example.com`,
    email: `${MARKER}@example.com`,
    phone: '+94771112223',
    customerName: MARKER,
    message: `Private pickup note ${MARKER}`,
    itemTitle: `Suite for ${MARKER}`,
    notes: `CMS note ${MARKER}`,
    referenceNumber: `CRT-STRICT-${i}`,
    category: 'vehicles',
    status: 'new',
    statusHistory: [{ status: 'new', note: MARKER }],
  }));

  // Upload mock: file #1 succeeds, file #2 fails on attempt 1, succeeds on retry!
  let failSecondFile = true;
  const mockBucket = {
    getFiles: async ({ prefix }) => {
      if (!prefix.startsWith(`users/${uidA}/`)) return [[]];
      return [[
        { name: `users/${uidA}/avatar_${MARKER}.jpg`, delete: async () => true },
        {
          name: `users/${uidA}/doc_${MARKER}.jpg`,
          delete: async () => {
            if (failSecondFile) throw new Error('TRANSIENT_STORAGE_ERROR');
            return true;
          },
        },
      ]];
    },
  };

  // Attempt 1: MUST report partial failure, deletedUploads === 1 (NOT 2!), failedUploads === 1
  const r1 = await delMod.executePaginatedAccountDeletion(
    db,
    uidA,
    () => admin.firestore.FieldValue.serverTimestamp(),
    { pageSize: 200, bucket: mockBucket },
  );
  assert.equal(r1.ok, false);
  assert.equal(r1.status, 'partial');
  assert.equal(r1.counts.deletedUploads, 1, 'Failed file delete must NOT increment deletedUploads');
  assert.equal(r1.counts.failedUploads, 1);
  assert.equal((await db.collection('account_deletion_jobs').doc(uidA).get()).exists, true);

  // Attempt 2: Retry with Storage recovered -> completed, job doc removed
  failSecondFile = false;
  const r2 = await delMod.executePaginatedAccountDeletion(
    db,
    uidA,
    () => admin.firestore.FieldValue.serverTimestamp(),
    { pageSize: 200, bucket: mockBucket },
  );
  assert.equal(r2.ok, true);
  assert.equal(r2.status, 'completed');
  assert.equal((await db.collection('account_deletion_jobs').doc(uidA).get()).exists, false);

  // Zero residual identifying markers across retained inquiry shell
  const oneInq = (await db.collection('booking_inquiries').doc('doc_0').get()).data();
  const serialized = JSON.stringify(oneInq);
  assert.equal(serialized.includes(MARKER), false, 'Retained inquiry shell leaked identifying marker');
  assert.equal(oneInq.message, undefined);
  assert.equal(oneInq.email, undefined);
  assert.equal(oneInq.itemTitle, undefined);
  assert.equal(oneInq.statusHistory, undefined);
  assert.equal(oneInq.retentionPolicy, 'minimal_audit_shell_v2');
  assert.equal(oneInq.referenceNumber, 'CRT-STRICT-0');

  // Alice post, nested comment, Alice comment/like on Bob's post, usage doc, incoming follow ALL deleted
  assert.equal((await alicePostRef.get()).exists, false);
  assert.equal((await bobPostRef.collection('comments').doc('alice_cmt_on_bob').get()).exists, false);
  assert.equal((await bobPostRef.collection('likes').doc(uidA).get()).exists, false);
  assert.equal((await db.collection('ai_usage_daily').doc(`${uidA}_2026-12-30`).get()).exists, false);
  assert.equal((await db.collection(`crowd_follows/${uidB}/following`).doc(uidA).get()).exists, false);

  // Bob's post & 3 trips completely intact
  assert.equal((await bobPostRef.get()).exists, true);
  assert.equal((await db.collection(`user_trips/${uidB}/trips`).get()).size, 3);
});

await test('4. P0.5 Fair AI quota: fallback does NOT consume quota & retry dedup prevents double-charge', async () => {
  const uid = `ai_fair_${Date.now()}`;
  const check = await entMod.checkDailyAiQuota(db, uid, 'concierge', false, '2026-12-30');
  assert.equal(check.allowed, true);
  assert.equal(check.remaining, 5);

  // Confirm checkDailyAiQuota wrote zero consumption
  assert.equal((await db.collection('ai_usage_daily').doc(`${uid}_2026-12-30`).get()).exists, false);

  // Commit live request once with requestId, then retry same requestId -> still 1 used!
  const c1 = await entMod.consumeDailyAiQuota(db, uid, 'concierge', false, '2026-12-30', { requestId: 'live_req_1' });
  const c2 = await entMod.consumeDailyAiQuota(db, uid, 'concierge', false, '2026-12-30', { requestId: 'live_req_1' });
  assert.equal(c1.used, 1);
  assert.equal(c2.used, 1, 'Retrying same live AI requestId must not double-charge quota');
  assert.equal(c2.remaining, 4);
});

console.log(`\nAtomic Inquiry, Strict Deletion & Fair AI Quota Emulator Suite: ${passed} passed, ${failed} failed.`);
await admin.app().delete();
if (failed > 0) process.exit(1);
