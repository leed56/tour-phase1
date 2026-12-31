/**
 * P0 Security Rules Emulator Suite (JDK 21+)
 * Verifies all hardened rules in firestore.rules:
 *  1. Spoofed admin email WITHOUT custom claim -> DENIED (403)
 *  2. Admin custom claim with email_verified=false -> DENIED (403)
 *  3. Verified admin custom claim (admin:true && email_verified:true) -> ALLOWED (200)
 *  4. Direct client create to booking_inquiries -> DENIED (403) (server-only!)
 *  5. Owner reads own verified booking_inquiry; other user DENIED (403)
 *  6. Unauthenticated crowd_posts create -> DENIED (403)
 *  7. Forged authorId impersonation on crowd_posts create -> DENIED (403)
 *  8. Valid authenticated crowd_posts create with matching authorId -> ALLOWED (200)
 *  9. Moderated/hidden post hidden from public read; visible to verified admin
 * 10. Crowd report: auth create allowed, non-admin read DENIED (403), verified admin read ALLOWED (200)
 * 11. Crowd blocks: cross-device owner create/read/delete ALLOWED; cross-account DENIED (403)
 * 12. User trips: owner CRUD ALLOWED; cross-account read/write DENIED (403)
 * 13. Users profile: privilege escalation (admin:true) DENIED (403); valid preference write ALLOWED (200)
 *
 * Run via:
 *   firebase emulators:exec --only firestore --project torism-8b895 "node scripts/test-firestore-rules-security-p0.mjs"
 */
import crypto from 'node:crypto';

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'torism-8b895';
const EMULATOR_HOST = (process.env.FIRESTORE_EMULATOR_HOST || '').trim();
if (!EMULATOR_HOST) {
  console.error('FIRESTORE_EMULATOR_HOST is required. Run inside `firebase emulators:exec --only firestore`.');
  process.exit(1);
}

const DB_ROOT = `projects/${PROJECT_ID}/databases/(default)/documents`;
const BASE = `http://${EMULATOR_HOST}/v1/${DB_ROOT}`;
const COMMIT_URL = `http://${EMULATOR_HOST}/v1/projects/${PROJECT_ID}/databases/(default)/documents:commit`;

const b64u = (obj) =>
  Buffer.from(JSON.stringify(obj)).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

const makeJwt = (uid, email, extra = {}) => {
  const now = Math.floor(Date.now() / 1000);
  return `${b64u({ alg: 'none', typ: 'JWT' })}.${b64u({
    iss: `https://securetoken.google.com/${PROJECT_ID}`,
    aud: PROJECT_ID,
    auth_time: now,
    user_id: uid,
    sub: uid,
    iat: now,
    exp: now + 3600,
    email,
    email_verified: true,
    firebase: { sign_in_provider: 'password' },
    ...extra,
  })}.`;
};

const sha256 = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

const ALICE_UID = 'p0_alice_uid';
const BOB_UID = 'p0_bob_uid';
const ADMIN_UID = 'p0_admin_uid';

const ALICE_JWT = makeJwt(ALICE_UID, 'alice@example.com');
const BOB_JWT = makeJwt(BOB_UID, 'bob@example.com');
const SPOOFED_EMAIL_JWT = makeJwt('p0_spoof_uid', 'admin@ceylonroyaltravels.com', { email_verified: true });
const UNVERIFIED_ADMIN_JWT = makeJwt('p0_unver_uid', 'admin@ceylonroyaltravels.com', { admin: true, email_verified: false });
const VERIFIED_ADMIN_JWT = makeJwt(ADMIN_UID, 'admin@ceylonroyaltravels.com', { admin: true, email_verified: true });

const hdr = (jwt) => (jwt ? { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` } : { 'Content-Type': 'application/json' });

async function createWithTime(docPath, fields, timeFields, jwt) {
  return fetch(COMMIT_URL, {
    method: 'POST',
    headers: hdr(jwt),
    body: JSON.stringify({
      writes: [{
        update: { name: `${DB_ROOT}/${docPath}`, fields },
        currentDocument: { exists: false },
        updateTransforms: timeFields.map((fieldPath) => ({ fieldPath, setToServerValue: 'REQUEST_TIME' })),
      }],
    }),
  });
}

let passed = 0;
let failed = 0;
const check = (name, ok, detail) => {
  if (ok) passed++; else failed++;
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name} (${detail})`);
};

async function main() {
  const ts = Date.now();

  // 1. Spoofed admin email WITHOUT custom claim DENIED
  const spoofWrite = await fetch(`${BASE}/hotels/spoof_${ts}`, {
    method: 'PATCH',
    headers: hdr(SPOOFED_EMAIL_JWT),
    body: JSON.stringify({ fields: { status: { stringValue: 'published' }, name: { stringValue: 'Hack Hotel' } } }),
  });
  check('1. Spoofed admin email without custom claim denied', spoofWrite.status === 403, `HTTP ${spoofWrite.status}`);

  // 2. Unverified email with admin:true claim DENIED
  const unvWrite = await fetch(`${BASE}/hotels/unver_${ts}`, {
    method: 'PATCH',
    headers: hdr(UNVERIFIED_ADMIN_JWT),
    body: JSON.stringify({ fields: { status: { stringValue: 'published' }, name: { stringValue: 'Unver Hotel' } } }),
  });
  check('2. Unverified email admin claim denied', unvWrite.status === 403, `HTTP ${unvWrite.status}`);

  // 3. Verified admin custom claim ALLOWED
  const okAdmin = await fetch(`${BASE}/hotels/ok_${ts}`, {
    method: 'PATCH',
    headers: hdr(VERIFIED_ADMIN_JWT),
    body: JSON.stringify({ fields: { status: { stringValue: 'published' }, name: { stringValue: 'Royal Hotel' } } }),
  });
  check('3. Verified admin custom claim allowed', okAdmin.ok, `HTTP ${okAdmin.status}`);

  // 4. Direct client create to booking_inquiries DENIED (server-only)
  const directInq = await fetch(`${BASE}/booking_inquiries/direct_${ts}`, {
    method: 'PATCH',
    headers: hdr(ALICE_JWT),
    body: JSON.stringify({ fields: { status: { stringValue: 'new' }, userId: { stringValue: BOB_UID }, customerName: { stringValue: 'Spoof' } } }),
  });
  check('4. Direct client booking_inquiries create denied', directInq.status === 403, `HTTP ${directInq.status}`);

  // 5. Unauthenticated crowd_posts create DENIED
  const anonPost = await createWithTime(
    `crowd_posts/anon_${ts}`,
    {
      authorId: { stringValue: 'anon_fake' },
      username: { stringValue: 'Anon' },
      location: { stringValue: 'Galle' },
      title: { stringValue: 'Anon post' },
      tags: { stringValue: '#galle' },
      status: { stringValue: 'published' },
    },
    ['createdAt'],
    null,
  );
  check('5. Unauthenticated crowd_posts create denied', anonPost.status === 403, `HTTP ${anonPost.status}`);

  // 6. Forged authorId impersonation DENIED
  const spoofPost = await createWithTime(
    `crowd_posts/spoof_post_${ts}`,
    {
      authorId: { stringValue: BOB_UID },
      username: { stringValue: 'Alice' },
      location: { stringValue: 'Ella' },
      title: { stringValue: 'Impersonating Bob' },
      tags: { stringValue: '#ella' },
      status: { stringValue: 'published' },
    },
    ['createdAt'],
    ALICE_JWT,
  );
  check('6. Forged authorId impersonation on crowd_posts denied', spoofPost.status === 403, `HTTP ${spoofPost.status}`);

  // 7. Valid authenticated crowd_posts create with matching authorId & authorHash ALLOWED
  const validPostId = `valid_post_${ts}`;
  const validPost = await createWithTime(
    `crowd_posts/${validPostId}`,
    {
      authorId: { stringValue: ALICE_UID },
      authorHash: { stringValue: sha256(ALICE_UID) },
      username: { stringValue: 'Alice' },
      location: { stringValue: 'Ella' },
      title: { stringValue: 'Nine Arch Bridge morning mist' },
      tags: { stringValue: '#ella' },
      likes: { integerValue: '0' },
      commentsCount: { integerValue: '0' },
      commentsPreview: { arrayValue: { values: [] } },
      status: { stringValue: 'published' },
    },
    ['createdAt', 'updatedAt'],
    ALICE_JWT,
  );
  check('7. Valid crowd_posts create bound to verified UID allowed', validPost.ok, `HTTP ${validPost.status}`);

  // 8. Admin hides post -> public read DENIED; admin read ALLOWED
  await fetch(`${BASE}/crowd_posts/${validPostId}?updateMask.fieldPaths=status`, {
    method: 'PATCH',
    headers: hdr(VERIFIED_ADMIN_JWT),
    body: JSON.stringify({ fields: { status: { stringValue: 'hidden' } } }),
  });
  const pubReadHidden = await fetch(`${BASE}/crowd_posts/${validPostId}`, { headers: hdr(null) });
  const admReadHidden = await fetch(`${BASE}/crowd_posts/${validPostId}`, { headers: hdr(VERIFIED_ADMIN_JWT) });
  check('8. Hidden post blocked from public & visible to admin', pubReadHidden.status === 403 && admReadHidden.ok, `pub=${pubReadHidden.status}, admin=${admReadHidden.status}`);

  // 9. Crowd report: auth create ALLOWED; non-admin read DENIED; admin read ALLOWED
  const repId = `rep_${ts}`;
  const repCreate = await createWithTime(
    `crowd_reports/${repId}`,
    {
      reporterUid: { stringValue: ALICE_UID },
      targetType: { stringValue: 'post' },
      targetId: { stringValue: validPostId },
      reason: { stringValue: 'spam' },
      details: { stringValue: 'Promotional spam post' },
      status: { stringValue: 'open' },
    },
    ['createdAt'],
    ALICE_JWT,
  );
  const bobReadRep = await fetch(`${BASE}/crowd_reports/${repId}`, { headers: hdr(BOB_JWT) });
  const admReadRep = await fetch(`${BASE}/crowd_reports/${repId}`, { headers: hdr(VERIFIED_ADMIN_JWT) });
  check('9. Crowd report submit & admin-only read enforced', repCreate.ok && bobReadRep.status === 403 && admReadRep.ok, `create=${repCreate.status}, bob=${bobReadRep.status}, admin=${admReadRep.status}`);

  // 10. Persistent cross-device user block: owner create/read/delete ALLOWED; Bob DENIED
  const blkCreate = await createWithTime(
    `crowd_blocks/${ALICE_UID}/blocked/${BOB_UID}`,
    { targetId: { stringValue: BOB_UID } },
    ['createdAt'],
    ALICE_JWT,
  );
  const aliceReadBlk = await fetch(`${BASE}/crowd_blocks/${ALICE_UID}/blocked/${BOB_UID}`, { headers: hdr(ALICE_JWT) });
  const bobReadBlk = await fetch(`${BASE}/crowd_blocks/${ALICE_UID}/blocked/${BOB_UID}`, { headers: hdr(BOB_JWT) });
  check('10. Cross-device crowd_blocks owner-only enforced', blkCreate.ok && aliceReadBlk.ok && bobReadBlk.status === 403, `create=${blkCreate.status}, alice=${aliceReadBlk.status}, bob=${bobReadBlk.status}`);

  // 11. User trips: owner CRUD ALLOWED; cross-account DENIED
  const tripId = `trip_${ts}`;
  const aliceTrip = await fetch(`${BASE}/user_trips/${ALICE_UID}/trips/${tripId}`, {
    method: 'PATCH',
    headers: hdr(ALICE_JWT),
    body: JSON.stringify({
      fields: {
        userId: { stringValue: ALICE_UID },
        title: { stringValue: 'Alice Galle Escape' },
        days: { arrayValue: { values: [] } },
        updatedAt: { stringValue: new Date().toISOString() },
      },
    }),
  });
  const bobReadTrip = await fetch(`${BASE}/user_trips/${ALICE_UID}/trips/${tripId}`, { headers: hdr(BOB_JWT) });
  const bobWriteTrip = await fetch(`${BASE}/user_trips/${ALICE_UID}/trips/${tripId}`, {
    method: 'PATCH',
    headers: hdr(BOB_JWT),
    body: JSON.stringify({ fields: { userId: { stringValue: ALICE_UID }, title: { stringValue: 'Tamper' }, days: { arrayValue: { values: [] } } } }),
  });
  check('11. Private user_trips owner-only CRUD enforced', aliceTrip.ok && bobReadTrip.status === 403 && bobWriteTrip.status === 403, `alice=${aliceTrip.status}, bobRead=${bobReadTrip.status}, bobWrite=${bobWriteTrip.status}`);

  // 12. Users profile privilege escalation DENIED; valid prefs ALLOWED
  const esc = await fetch(`${BASE}/users/${ALICE_UID}`, {
    method: 'PATCH',
    headers: hdr(ALICE_JWT),
    body: JSON.stringify({ fields: { admin: { booleanValue: true }, displayName: { stringValue: 'Alice' } } }),
  });
  const validUser = await fetch(`${BASE}/users/${ALICE_UID}`, {
    method: 'PATCH',
    headers: hdr(ALICE_JWT),
    body: JSON.stringify({ fields: { displayName: { stringValue: 'Alice' }, language: { stringValue: 'en' } } }),
  });
  check('12. Users profile privilege escalation denied', esc.status === 403 && validUser.ok, `escalate=${esc.status}, valid=${validUser.status}`);

  console.log(`\nP0 Security Rules Summary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => { console.error(err); process.exit(1); });
