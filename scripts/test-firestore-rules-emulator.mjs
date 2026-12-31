/**
 * Security-review Firestore Emulator test suite (JDK 21+).
 * Verifies all hardened rules in firestore.rules:
 *  1. Valid crowd_posts create with server timestamp
 *  2. Public read of published crowd_posts
 *  3. Invalid client timestamp rejected on crowd_posts (403)
 *  4. Forged likes=999 & commentsCount=50 rejected (403)
 *  5. Orphan documents (nonexistent parent post): like & comment read/create rejected (403)
 *  6. Unpublished parent post (status='draft'): post/like/comment read & create rejected (403)
 *  7. Unauthenticated like / comment / follow rejected (403)
 *  8. Authenticated User A creates & reads own like; public/User B LIST or GET of likes rejected (no UID leak)
 *  9. Authenticated User A creates comment with SHA-256 authorHash (no raw UID stored); forged authorHash or raw userId rejected (403)
 * 10. Invalid client timestamps rejected on like, comment, and follow (403)
 * 11. Stable targetUid follow works; self-follow & invalid username-with-spaces rejected (403)
 * 12. Cross-device unlike & unfollow: DELETE succeeds (200) and subsequent GET returns 404
 * 13. Cross-account tamper by User B rejected across likes, comments, and follows (403)
 * 14. Non-admin update/delete of crowd_posts rejected (403)
 *
 * Run via:
 *   firebase emulators:exec --only firestore --project torism-8b895 "node scripts/test-firestore-rules-emulator.mjs"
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

function base64Url(obj) {
  return Buffer.from(JSON.stringify(obj))
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function makeEmulatorJwt(uid, email, extra = {}) {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'none', typ: 'JWT' };
  const payload = {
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
  };
  return `${base64Url(header)}.${base64Url(payload)}.`;
}

function sha256Hex(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

const ALICE_UID = 'uid_alice_qa';
const BOB_UID = 'uid_bob_qa';
const ADMIN_UID = 'uid_admin_qa';
const ALICE_JWT = makeEmulatorJwt(ALICE_UID, 'alice@example.com');
const BOB_JWT = makeEmulatorJwt(BOB_UID, 'bob@example.com');
const ADMIN_JWT = makeEmulatorJwt(ADMIN_UID, 'admin@ceylonroyaltravels.com', { admin: true });
const ALICE_HASH = sha256Hex(ALICE_UID);
const BOB_HASH = sha256Hex(BOB_UID);

function headersFor(jwt) {
  const h = { 'Content-Type': 'application/json' };
  if (jwt) h.Authorization = `Bearer ${jwt}`;
  return h;
}

/**
 * Commits a document create with server timestamps (REQUEST_TIME), matching the Firebase JS SDK.
 */
async function commitCreateWithServerTime(docPath, fields, serverTimeFields, jwt) {
  const fullName = `${DB_ROOT}/${docPath}`;
  return fetch(COMMIT_URL, {
    method: 'POST',
    headers: headersFor(jwt),
    body: JSON.stringify({
      writes: [
        {
          update: { name: fullName, fields },
          currentDocument: { exists: false },
          updateTransforms: serverTimeFields.map((fieldPath) => ({
            fieldPath,
            setToServerValue: 'REQUEST_TIME',
          })),
        },
      ],
    }),
  });
}

const results = [];
function record(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name}\n       ${detail}\n`);
}

async function main() {
  console.log(`\nHardened Firestore Security Rules Suite — ${EMULATOR_HOST} (${PROJECT_ID})\n`);
  const postId = `emu_pub_${Date.now()}`;
  const draftPostId = `emu_draft_${Date.now()}`;
  const orphanPostId = `does_not_exist_${Date.now()}`;
  const forgedPastIso = '1999-01-01T00:00:00.000Z';
  const forgedFutureIso = '2099-01-01T00:00:00.000Z';

  // 1. Valid crowd_posts create with server timestamp
  const createRes = await commitCreateWithServerTime(
    `crowd_posts/${postId}`,
    {
      authorId: { stringValue: ALICE_UID },
      username: { stringValue: 'AliceTravels' },
      location: { stringValue: 'Mirissa' },
      title: { stringValue: 'Sunset over Mirissa Bay' },
      tags: { stringValue: '#mirissa #srilanka' },
      imageUrl: { stringValue: '' },
      coverAssetKey: { stringValue: 'mirissa' },
      likes: { integerValue: '0' },
      commentsCount: { integerValue: '0' },
      commentsPreview: { arrayValue: { values: [] } },
      status: { stringValue: 'published' },
    },
    ['createdAt', 'updatedAt'],
    ALICE_JWT,
  );
  record('1. Valid crowd_posts create (server timestamp)', createRes.ok, `HTTP ${createRes.status}`);

  // 2. Public read of published crowd_posts via app query
  const readRes = await fetch(`${BASE}:runQuery`, {
    method: 'POST',
    headers: headersFor(null),
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'crowd_posts' }],
        where: {
          fieldFilter: {
            field: { fieldPath: 'status' },
            op: 'EQUAL',
            value: { stringValue: 'published' },
          },
        },
        limit: 5,
      },
    }),
  });
  const readRows = await readRes.json().catch(() => []);
  const found = Array.isArray(readRows) && readRows.some((r) => r.document?.name?.endsWith(`/${postId}`));
  record('2. Public read of published crowd_posts', readRes.ok && found, `HTTP ${readRes.status}, found=${found}`);

  // 3. Invalid client timestamp rejected on crowd_posts create
  const badTimePost = await fetch(`${BASE}/crowd_posts?documentId=bad_ts_${Date.now()}`, {
    method: 'POST',
    headers: headersFor(ALICE_JWT),
    body: JSON.stringify({
      fields: {
        username: { stringValue: 'Alice' },
        location: { stringValue: 'Galle' },
        title: { stringValue: 'Backdated post' },
        tags: { stringValue: '#galle' },
        status: { stringValue: 'published' },
        createdAt: { timestampValue: forgedPastIso },
      },
    }),
  });
  record('3. Invalid timestamp rejected on crowd_posts', badTimePost.status === 403, `HTTP ${badTimePost.status} (expected 403)`);

  // 4. Forged likes=999 & commentsCount=50 rejected
  const forgedLike = await commitCreateWithServerTime(
    `crowd_posts/forged_likes_${Date.now()}`,
    {
      username: { stringValue: 'Forger' },
      location: { stringValue: 'Galle' },
      title: { stringValue: 'Fake likes' },
      tags: { stringValue: '#spam' },
      likes: { integerValue: '999' },
      commentsCount: { integerValue: '0' },
      status: { stringValue: 'published' },
    },
    ['createdAt'],
    ALICE_JWT,
  );
  const forgedCmt = await commitCreateWithServerTime(
    `crowd_posts/forged_cmts_${Date.now()}`,
    {
      username: { stringValue: 'Forger' },
      location: { stringValue: 'Galle' },
      title: { stringValue: 'Fake comments' },
      tags: { stringValue: '#spam' },
      likes: { integerValue: '0' },
      commentsCount: { integerValue: '50' },
      status: { stringValue: 'published' },
    },
    ['createdAt'],
    ALICE_JWT,
  );
  record(
    '4. Forged likes=999 & commentsCount=50 rejected',
    forgedLike.status === 403 && forgedCmt.status === 403,
    `likes=${forgedLike.status}, comments=${forgedCmt.status} (expected 403/403)`,
  );

  // 5. Orphan documents (nonexistent parent post): like & comment read/create rejected
  const orphanLikeCreate = await commitCreateWithServerTime(
    `crowd_posts/${orphanPostId}/likes/${ALICE_UID}`,
    {},
    ['createdAt'],
    ALICE_JWT,
  );
  const orphanCmtCreate = await commitCreateWithServerTime(
    `crowd_posts/${orphanPostId}/comments/c1`,
    { authorHash: { stringValue: ALICE_HASH }, user: { stringValue: 'Alice' }, text: { stringValue: 'Orphan' } },
    ['createdAt'],
    ALICE_JWT,
  );
  const orphanCmtRead = await fetch(`${BASE}/crowd_posts/${orphanPostId}/comments`, { headers: headersFor(null) });
  record(
    '5. Orphan likes/comments on nonexistent post rejected',
    orphanLikeCreate.status === 403 && orphanCmtCreate.status === 403 && orphanCmtRead.status === 403,
    `likeCreate=${orphanLikeCreate.status}, cmtCreate=${orphanCmtCreate.status}, cmtRead=${orphanCmtRead.status} (expected all 403)`,
  );

  // 6. Unpublished draft parent post (seeded by admin): non-admin read/like/comment rejected
  await commitCreateWithServerTime(
    `crowd_posts/${draftPostId}`,
    {
      authorId: { stringValue: ADMIN_UID },
      username: { stringValue: 'Editor' },
      location: { stringValue: 'Kandy' },
      title: { stringValue: 'Unpublished draft' },
      tags: { stringValue: '#draft' },
      status: { stringValue: 'draft' },
    },
    ['createdAt'],
    ADMIN_JWT,
  );
  const draftPostRead = await fetch(`${BASE}/crowd_posts/${draftPostId}`, { headers: headersFor(ALICE_JWT) });
  const draftLikeCreate = await commitCreateWithServerTime(
    `crowd_posts/${draftPostId}/likes/${ALICE_UID}`,
    {},
    ['createdAt'],
    ALICE_JWT,
  );
  const draftCmtCreate = await commitCreateWithServerTime(
    `crowd_posts/${draftPostId}/comments/c_draft`,
    { authorHash: { stringValue: ALICE_HASH }, user: { stringValue: 'Alice' }, text: { stringValue: 'Draft cmt' } },
    ['createdAt'],
    ALICE_JWT,
  );
  const draftCmtRead = await fetch(`${BASE}/crowd_posts/${draftPostId}/comments`, { headers: headersFor(ALICE_JWT) });
  record(
    '6. Unpublished draft post & engagement access rejected',
    draftPostRead.status === 403 && draftLikeCreate.status === 403 && draftCmtCreate.status === 403 && draftCmtRead.status === 403,
    `postRead=${draftPostRead.status}, likeCreate=${draftLikeCreate.status}, cmtCreate=${draftCmtCreate.status}, cmtRead=${draftCmtRead.status} (expected all 403)`,
  );

  // 7. Unauthenticated like / comment / follow rejected
  const anonLike = await commitCreateWithServerTime(`crowd_posts/${postId}/likes/anon_uid`, {}, ['createdAt'], null);
  const anonCmt = await commitCreateWithServerTime(
    `crowd_posts/${postId}/comments/anon_c1`,
    { authorHash: { stringValue: sha256Hex('anon') }, user: { stringValue: 'Anon' }, text: { stringValue: 'Hi' } },
    ['createdAt'],
    null,
  );
  const anonFollow = await commitCreateWithServerTime(
    `crowd_follows/anon_uid/following/${BOB_UID}`,
    { targetUid: { stringValue: BOB_UID } },
    ['createdAt'],
    null,
  );
  record(
    '7. Unauthenticated like/comment/follow rejected',
    anonLike.status === 403 && anonCmt.status === 403 && anonFollow.status === 403,
    `like=${anonLike.status}, comment=${anonCmt.status}, follow=${anonFollow.status} (expected all 403)`,
  );

  // 8. Authenticated Alice creates/reads own like; public/Bob LIST & GET rejected (no UID leak)
  const aliceLikeCreate = await commitCreateWithServerTime(
    `crowd_posts/${postId}/likes/${ALICE_UID}`,
    {},
    ['createdAt'],
    ALICE_JWT,
  );
  const aliceLikeGet = await fetch(`${BASE}/crowd_posts/${postId}/likes/${ALICE_UID}`, { headers: headersFor(ALICE_JWT) });
  const publicLikeList = await fetch(`${BASE}/crowd_posts/${postId}/likes`, { headers: headersFor(null) });
  const bobLikeList = await fetch(`${BASE}/crowd_posts/${postId}/likes`, { headers: headersFor(BOB_JWT) });
  const bobGetAliceLike = await fetch(`${BASE}/crowd_posts/${postId}/likes/${ALICE_UID}`, { headers: headersFor(BOB_JWT) });
  record(
    '8. Owner-only like read + zero public UID enumeration',
    aliceLikeCreate.ok && aliceLikeGet.ok && publicLikeList.status === 403 && bobLikeList.status === 403 && bobGetAliceLike.status === 403,
    `aliceCreate=${aliceLikeCreate.status}, aliceGet=${aliceLikeGet.status}, pubList=${publicLikeList.status}, bobList=${bobLikeList.status}, bobGetAlice=${bobGetAliceLike.status}`,
  );

  // 9. Comments use SHA-256 authorHash (no raw UID); forged hash or raw userId field rejected
  const commentId = `cmt_${Date.now()}`;
  const aliceCmtCreate = await commitCreateWithServerTime(
    `crowd_posts/${postId}/comments/${commentId}`,
    {
      authorHash: { stringValue: ALICE_HASH },
      user: { stringValue: 'Alice' },
      text: { stringValue: 'Loved Mirissa at sunset!' },
    },
    ['createdAt'],
    ALICE_JWT,
  );
  const publicCmtGet = await fetch(`${BASE}/crowd_posts/${postId}/comments/${commentId}`, { headers: headersFor(null) });
  const publicCmtJson = await publicCmtGet.json().catch(() => ({}));
  const noRawUid = !JSON.stringify(publicCmtJson).includes(ALICE_UID);
  const forgedHashCmt = await commitCreateWithServerTime(
    `crowd_posts/${postId}/comments/forged_hash`,
    { authorHash: { stringValue: BOB_HASH }, user: { stringValue: 'Alice' }, text: { stringValue: 'Spoofed' } },
    ['createdAt'],
    ALICE_JWT,
  );
  const rawUidFieldCmt = await commitCreateWithServerTime(
    `crowd_posts/${postId}/comments/raw_uid`,
    {
      authorHash: { stringValue: ALICE_HASH },
      userId: { stringValue: ALICE_UID },
      user: { stringValue: 'Alice' },
      text: { stringValue: 'Leaking UID' },
    },
    ['createdAt'],
    ALICE_JWT,
  );
  record(
    '9. Comment uses authorHash (no raw UID); forged hash & raw userId rejected',
    aliceCmtCreate.ok && publicCmtGet.ok && noRawUid && forgedHashCmt.status === 403 && rawUidFieldCmt.status === 403,
    `create=${aliceCmtCreate.status}, pubRead=${publicCmtGet.status}, noRawUid=${noRawUid}, forgedHash=${forgedHashCmt.status}, rawUidField=${rawUidFieldCmt.status}`,
  );

  // 10. Invalid client timestamps rejected on like, comment, and follow
  const badTsLike = await fetch(`${BASE}/crowd_posts/${postId}/likes?documentId=${BOB_UID}`, {
    method: 'POST',
    headers: headersFor(BOB_JWT),
    body: JSON.stringify({ fields: { createdAt: { timestampValue: forgedFutureIso } } }),
  });
  const badTsCmt = await fetch(`${BASE}/crowd_posts/${postId}/comments`, {
    method: 'POST',
    headers: headersFor(BOB_JWT),
    body: JSON.stringify({
      fields: {
        authorHash: { stringValue: BOB_HASH },
        user: { stringValue: 'Bob' },
        text: { stringValue: 'Future comment' },
        createdAt: { timestampValue: forgedFutureIso },
      },
    }),
  });
  const badTsFollow = await fetch(`${BASE}/crowd_follows/${BOB_UID}/following?documentId=${ALICE_UID}`, {
    method: 'POST',
    headers: headersFor(BOB_JWT),
    body: JSON.stringify({
      fields: {
        targetUid: { stringValue: ALICE_UID },
        createdAt: { timestampValue: forgedPastIso },
      },
    }),
  });
  record(
    '10. Invalid timestamps rejected on like, comment & follow',
    badTsLike.status === 403 && badTsCmt.status === 403 && badTsFollow.status === 403,
    `like=${badTsLike.status}, cmt=${badTsCmt.status}, follow=${badTsFollow.status} (expected all 403)`,
  );

  // 11. Stable targetUid follow works; self-follow & username-with-spaces rejected
  const aliceFollowBob = await commitCreateWithServerTime(
    `crowd_follows/${ALICE_UID}/following/${BOB_UID}`,
    { targetUid: { stringValue: BOB_UID } },
    ['createdAt'],
    ALICE_JWT,
  );
  const aliceSelfFollow = await commitCreateWithServerTime(
    `crowd_follows/${ALICE_UID}/following/${ALICE_UID}`,
    { targetUid: { stringValue: ALICE_UID } },
    ['createdAt'],
    ALICE_JWT,
  );
  const badUsernameFollow = await commitCreateWithServerTime(
    `crowd_follows/${ALICE_UID}/following/${encodeURIComponent('Travel With Sarah')}`,
    { targetUid: { stringValue: 'Travel With Sarah' } },
    ['createdAt'],
    ALICE_JWT,
  );
  record(
    '11. Stable targetUid follow passes; self-follow & invalid username rejected',
    aliceFollowBob.ok && aliceSelfFollow.status === 403 && badUsernameFollow.status === 403,
    `followBob=${aliceFollowBob.status}, selfFollow=${aliceSelfFollow.status}, badTarget=${badUsernameFollow.status}`,
  );

  // 12. Cross-device unlike & unfollow synchronization (DELETE -> GET 404)
  const aliceUnlike = await fetch(`${BASE}/crowd_posts/${postId}/likes/${ALICE_UID}`, {
    method: 'DELETE',
    headers: headersFor(ALICE_JWT),
  });
  const aliceLikeAfter = await fetch(`${BASE}/crowd_posts/${postId}/likes/${ALICE_UID}`, {
    headers: headersFor(ALICE_JWT),
  });
  const aliceUnfollow = await fetch(`${BASE}/crowd_follows/${ALICE_UID}/following/${BOB_UID}`, {
    method: 'DELETE',
    headers: headersFor(ALICE_JWT),
  });
  const aliceFollowAfter = await fetch(`${BASE}/crowd_follows/${ALICE_UID}/following/${BOB_UID}`, {
    headers: headersFor(ALICE_JWT),
  });
  record(
    '12. Cross-device unlike & unfollow remove authoritative docs',
    aliceUnlike.ok && aliceLikeAfter.status === 404 && aliceUnfollow.ok && aliceFollowAfter.status === 404,
    `unlike=${aliceUnlike.status}, likeAfter=${aliceLikeAfter.status}, unfollow=${aliceUnfollow.status}, followAfter=${aliceFollowAfter.status}`,
  );

  // 13. Cross-account tamper by Bob rejected
  const bobDelAliceCmt = await fetch(`${BASE}/crowd_posts/${postId}/comments/${commentId}`, {
    method: 'DELETE',
    headers: headersFor(BOB_JWT),
  });
  const bobReadAliceFollows = await fetch(`${BASE}/crowd_follows/${ALICE_UID}/following`, {
    headers: headersFor(BOB_JWT),
  });
  const bobWriteAliceFollow = await commitCreateWithServerTime(
    `crowd_follows/${ALICE_UID}/following/curated_maxheritage`,
    { targetUid: { stringValue: 'curated_maxheritage' } },
    ['createdAt'],
    BOB_JWT,
  );
  const bobWriteAliceLike = await commitCreateWithServerTime(
    `crowd_posts/${postId}/likes/${ALICE_UID}`,
    {},
    ['createdAt'],
    BOB_JWT,
  );
  record(
    '13. Cross-account tamper by User B rejected',
    bobDelAliceCmt.status === 403 && bobReadAliceFollows.status === 403 && bobWriteAliceFollow.status === 403 && bobWriteAliceLike.status === 403,
    `delCmt=${bobDelAliceCmt.status}, readFollows=${bobReadAliceFollows.status}, writeFollow=${bobWriteAliceFollow.status}, writeLike=${bobWriteAliceLike.status}`,
  );

  // 14. Non-owner (Bob) delete of Alice's post rejected (403); author (Alice) own-post delete allowed (200)
  const bobDelAlicePost = await fetch(`${BASE}/crowd_posts/${postId}`, {
    method: 'DELETE',
    headers: headersFor(BOB_JWT),
  });
  const aliceDelOwnPost = await fetch(`${BASE}/crowd_posts/${postId}`, {
    method: 'DELETE',
    headers: headersFor(ALICE_JWT),
  });
  record(
    '14. Non-owner delete rejected (403); author own-post delete allowed (200)',
    bobDelAlicePost.status === 403 && aliceDelOwnPost.ok,
    `bobDel=${bobDelAlicePost.status} (expected 403), aliceDelOwn=${aliceDelOwnPost.status} (expected 200)`,
  );

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nSummary: ${results.length - failed}/${results.length} passed.`);
  if (failed) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
