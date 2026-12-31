/**
 * Real Firestore Emulator Integration Test: >200-record paginated account deletion,
 * partial failure injection + safe idempotent retry, cross-account isolation,
 * and server-side recent-login (`auth_time`) check.
 *
 * Run via:
 *   $env:JAVA_HOME = "C:\Saudi\.localtools\jdk21_extract\jdk-21.0.12+8"
 *   firebase emulators:exec --only firestore --project demo-torism-del-test "node scripts/test-deletion-pagination-emulator.mjs"
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const require = createRequire(path.join(rootDir, 'functions', 'package.json'));
const admin = require('firebase-admin');

const delMod = await import(
  `file:///${path.join(rootDir, 'functions', 'lib', 'accountDeletion.js').replace(/\\/g, '/')}`
);

if (!process.env.FIRESTORE_EMULATOR_HOST) {
  console.error('FIRESTORE_EMULATOR_HOST required. Run inside firebase emulators:exec --only firestore.');
  process.exit(1);
}

const PROJECT_ID = process.env.GCLOUD_PROJECT || 'demo-torism-del-test';
admin.initializeApp({ projectId: PROJECT_ID });
const db = admin.firestore();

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

await test('1. Server-side auth_time recent-login gate', () => {
  const nowSec = Math.floor(Date.now() / 1000);
  assert.equal(delMod.isAuthTimeRecent({ auth_time: nowSec - 60, firebase: { sign_in_provider: 'password' } }, nowSec).ok, true);
  assert.equal(delMod.isAuthTimeRecent({ auth_time: nowSec - 600, firebase: { sign_in_provider: 'password' } }, nowSec).ok, false);
  assert.equal(delMod.isAuthTimeRecent({ auth_time: 0, firebase: { sign_in_provider: 'password' } }, nowSec).ok, false);
  assert.equal(delMod.isAuthTimeRecent({ auth_time: nowSec - 3600, firebase: { sign_in_provider: 'anonymous' } }, nowSec).ok, true);
});

await test('2. Paginated deletion (>200 records) with mid-run failure injection, safe retry & User B isolation', async () => {
  const uidA = `del_alice_${Date.now()}`;
  const uidB = `del_bob_${Date.now()}`;

  // Seed >200 records across trips, follows, blocks, crowd_posts, and booking_inquiries for Alice
  await seedMany(`user_trips/${uidA}/trips`, 225, (i) => ({ userId: uidA, title: `Trip ${i}` }));
  await seedMany(`crowd_follows/${uidA}/following`, 210, (i) => ({ targetId: `u_${i}` }));
  await seedMany(`crowd_blocks/${uidA}/blocked`, 205, (i) => ({ targetId: `b_${i}` }));
  await seedMany('crowd_posts', 205, (i) => ({
    authorId: uidA,
    username: 'Alice',
    title: `Post ${i}`,
    status: 'published',
  }));
  await seedMany('booking_inquiries', 205, (i) => ({
    userId: uidA,
    userEmail: 'alice@example.com',
    email: 'alice@example.com',
    phone: '+94770000001',
    customerName: 'Alice',
    referenceNumber: `CRT-TEST-${i}`,
    status: 'new',
  }));
  await db.collection('users').doc(uidA).set({ displayName: 'Alice' });
  await db.collection('user_entitlements').doc(uidA).set({ isRoyal: false });

  // Seed Bob's isolated data
  await seedMany(`user_trips/${uidB}/trips`, 3, (i) => ({ userId: uidB, title: `Bob Trip ${i}` }));

  // Attempt 1: inject simulated crash right after page 1 of trips (200 deleted, 25 remaining)
  let crashed = false;
  const partial = await delMod.executePaginatedAccountDeletion(
    db,
    uidA,
    () => admin.firestore.FieldValue.serverTimestamp(),
    {
      pageSize: 200,
      skipStorageForTestOnly: true,
      onAfterPage: (stage, page) => {
        if (stage === 'trips' && page === 1) {
          crashed = true;
          throw new Error('SIMULATED_NETWORK_DROP');
        }
      },
    },
  );
  assert.equal(crashed, true);
  assert.equal(partial.ok, false);
  assert.equal(partial.status, 'partial');

  const midTrips = await db.collection(`user_trips/${uidA}/trips`).get();
  assert.equal(midTrips.size, 25, 'Expected 25 remaining trips after simulated partial failure');

  // Attempt 2: safe retry completes ALL remaining pages cleanly (idempotent across already-completed stages!)
  const finalRes = await delMod.executePaginatedAccountDeletion(
    db,
    uidA,
    () => admin.firestore.FieldValue.serverTimestamp(),
    { pageSize: 200, skipStorageForTestOnly: true },
  );
  assert.equal(finalRes.ok, true);
  assert.equal(finalRes.status, 'completed');
  assert.equal(partial.counts.trips + finalRes.counts.trips, 225);
  assert.equal(partial.counts.follows + finalRes.counts.follows, 210);
  assert.equal(partial.counts.blocks + finalRes.counts.blocks, 205);
  assert.equal(partial.counts.deletedPosts + finalRes.counts.deletedPosts, 205);
  assert.equal(partial.counts.redactedInquiries + finalRes.counts.redactedInquiries, 205);

  // Confirm zero remaining records linked to Alice
  assert.equal((await db.collection(`user_trips/${uidA}/trips`).get()).size, 0);
  assert.equal((await db.collection(`crowd_follows/${uidA}/following`).get()).size, 0);
  assert.equal((await db.collection(`crowd_blocks/${uidA}/blocked`).get()).size, 0);
  assert.equal((await db.collection('crowd_posts').where('authorId', '==', uidA).get()).size, 0);
  assert.equal((await db.collection('booking_inquiries').where('userId', '==', uidA).get()).size, 0);
  assert.equal((await db.collection('users').doc(uidA).get()).exists, false);
  assert.equal((await db.collection('user_entitlements').doc(uidA).get()).exists, false);

  // Confirm minimal anonymized inquiry shell retains referenceNumber without PII or free text
  const oneInq = (await db.collection('booking_inquiries').doc('doc_0').get()).data();
  assert.equal(oneInq.referenceNumber, 'CRT-TEST-0');
  assert.equal(oneInq.retentionPolicy, 'minimal_audit_shell_v2');
  assert.equal(oneInq.email, undefined);
  assert.equal(oneInq.phone, undefined);
  assert.equal(oneInq.customerName, undefined);

  // Confirm Bob's 3 trips are completely untouched
  assert.equal((await db.collection(`user_trips/${uidB}/trips`).get()).size, 3);
});

console.log(`\nPaginated Account Deletion Emulator Tests: ${passed} passed, ${failed} failed.`);
await admin.app().delete();
if (failed > 0) process.exit(1);
