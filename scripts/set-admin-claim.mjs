/**
 * Grants or revokes the server-issued `admin: true` Firebase Auth custom claim.
 * NEVER commit service account credentials — supply GOOGLE_APPLICATION_CREDENTIALS in your shell.
 *
 * Usage (dry-run by default):
 *   GOOGLE_APPLICATION_CREDENTIALS=/path/to/sa.json node scripts/set-admin-claim.mjs --email admin@ceylonroyaltravels.com --grant --apply
 *   GOOGLE_APPLICATION_CREDENTIALS=/path/to/sa.json node scripts/set-admin-claim.mjs --uid <uid> --revoke --apply
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(__dirname, '..', 'functions', 'package.json'));
const admin = require('firebase-admin');

const args = process.argv.slice(2);
const readFlag = (name) => {
  const idx = args.indexOf(name);
  return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : null;
};

const email = readFlag('--email');
const uid = readFlag('--uid');
const grant = args.includes('--grant');
const revoke = args.includes('--revoke');
const apply = args.includes('--apply');

if ((!email && !uid) || (grant === revoke)) {
  console.error('Usage: node scripts/set-admin-claim.mjs (--email <addr> | --uid <uid>) (--grant | --revoke) [--apply]');
  process.exit(1);
}

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error('Set GOOGLE_APPLICATION_CREDENTIALS to your Firebase Admin SDK service account JSON path.');
  process.exit(1);
}

admin.initializeApp();

const user = email ? await admin.auth().getUserByEmail(email) : await admin.auth().getUser(uid);
if (grant && !user.emailVerified) {
  console.error(`Refusing to grant admin to unverified email account (${user.uid}). Verify email first.`);
  process.exit(1);
}

const nextClaims = { ...(user.customClaims || {}), admin: grant ? true : false };
if (!grant) delete nextClaims.admin;

console.log(`Target user: ${user.uid} (${user.email || 'no-email'}, emailVerified=${user.emailVerified})`);
console.log(`Current claims: ${JSON.stringify(user.customClaims || {})}`);
console.log(`Planned claims: ${JSON.stringify(nextClaims)}`);

if (!apply) {
  console.log('Dry-run only. Re-run with --apply to commit custom claims.');
  process.exit(0);
}

await admin.auth().setCustomUserClaims(user.uid, nextClaims);
await admin.auth().revokeRefreshTokens(user.uid);
console.log('Updated custom claims and revoked existing refresh tokens (user must sign in again).');
