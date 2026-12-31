/**
 * Storage Security Rules Emulator Suite (JDK 21+).
 * Verifies hardened storage.rules:
 *  1. Unauthenticated admin-upload write -> DENIED (403)
 *  2. Named admin email WITHOUT custom claim -> DENIED (403)
 *  3. Verified admin uploading non-image (text/plain) -> DENIED (403)
 *  4. Verified admin uploading valid image (< 8 MB) -> ALLOWED (200)
 *  5. Public read of admin-uploaded image -> ALLOWED (200)
 *  6. Non-admin client upload to crowd_uploads/{uid}/ -> DENIED (403)
 *
 * Run via:
 *   $env:JAVA_HOME = "C:\Saudi\.localtools\jdk21_extract\jdk-21.0.12+8"
 *   firebase emulators:exec --only storage --project torism-8b895 "node scripts/test-storage-rules-emulator.mjs"
 */
const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'torism-8b895';
const STORAGE_HOST = (process.env.FIREBASE_STORAGE_EMULATOR_HOST || '').trim();
if (!STORAGE_HOST) {
  console.error('FIREBASE_STORAGE_EMULATOR_HOST required.');
  process.exit(1);
}

const BUCKET = `${PROJECT_ID}.firebasestorage.app`;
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

const SPOOF_JWT = makeJwt('st_spoof', 'admin@ceylonroyaltravels.com', { email_verified: true });
const ADMIN_JWT = makeJwt('st_admin', 'admin@ceylonroyaltravels.com', { admin: true, email_verified: true });
const USER_JWT = makeJwt('st_alice', 'alice@example.com', { email_verified: true });

async function uploadObject(objectPath, contentType, body, jwt) {
  const url = `http://${STORAGE_HOST}/v0/b/${BUCKET}/o?uploadType=media&name=${encodeURIComponent(objectPath)}`;
  const headers = { 'Content-Type': contentType };
  if (jwt) headers.Authorization = `Bearer ${jwt}`;
  return fetch(url, { method: 'POST', headers, body });
}

let passed = 0;
let failed = 0;
const check = (name, ok, detail) => {
  if (ok) passed++; else failed++;
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name} (${detail})`);
};

const tinyJpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);

const r1 = await uploadObject('admin-uploads/hotels/anon.jpg', 'image/jpeg', tinyJpg, null);
check('1. Unauthenticated admin-uploads write denied', r1.status === 403 || r1.status === 401, `HTTP ${r1.status}`);

const r2 = await uploadObject('admin-uploads/hotels/spoof.jpg', 'image/jpeg', tinyJpg, SPOOF_JWT);
check('2. Named-email-only without admin claim denied', r2.status === 403, `HTTP ${r2.status}`);

const r3 = await uploadObject('admin-uploads/hotels/bad.txt', 'text/plain', Buffer.from('not an image'), ADMIN_JWT);
check('3. Verified admin non-image upload denied', r3.status === 403, `HTTP ${r3.status}`);

const r4 = await uploadObject('admin-uploads/hotels/ok.jpg', 'image/jpeg', tinyJpg, ADMIN_JWT);
check('4. Verified admin image upload allowed', r4.ok, `HTTP ${r4.status}`);

const r5 = await fetch(`http://${STORAGE_HOST}/v0/b/${BUCKET}/o/${encodeURIComponent('admin-uploads/hotels/ok.jpg')}`);
check('5. Public read of admin-uploaded image allowed', r5.ok, `HTTP ${r5.status}`);

const r6 = await uploadObject('crowd_uploads/st_alice/a.jpg', 'image/jpeg', tinyJpg, USER_JWT);
check('6. Unmatched client write to crowd_uploads denied', r6.status === 403, `HTTP ${r6.status}`);

console.log(`\nStorage Rules Emulator Suite: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
