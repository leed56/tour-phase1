/**
 * Creates QA test users in Firebase Auth (run from functions/ where firebase-admin is installed).
 *
 * Prerequisites:
 *   - firebase login  OR  GOOGLE_APPLICATION_CREDENTIALS pointing to a service account key
 *   - Email/Password enabled in Firebase Console → Authentication
 *
 * Usage (from project root):
 *   node functions/scripts/setup-qa-test-accounts.cjs
 *   node functions/scripts/setup-qa-test-accounts.cjs --admin-password "..." --tourist-password "..."
 *
 * Passwords are never hardcoded here: pass them via --admin-password / --tourist-password,
 * or omit them to have this script generate and print a random one for each account.
 */

const admin = require('firebase-admin');
const crypto = require('node:crypto');

const PROJECT_ID = 'torism-8b895';

function argValue(name) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

function randomPassword() {
  return `${crypto.randomBytes(12).toString('base64url')}!Aa1`;
}

const QA_ACCOUNTS = [
  {
    email: 'admin@ceylonroyaltravels.com',
    password: argValue('admin-password') || randomPassword(),
    displayName: 'CRT Admin QA',
    adminClaim: true,
    note: 'CMS admin — Firestore rules also allow this email without custom claim',
  },
  {
    email: 'qa-tourist@ceylonroyaltravels.com',
    password: argValue('tourist-password') || randomPassword(),
    displayName: 'CRT Tourist QA',
    adminClaim: false,
    note: 'Mobile sign-in test only — no CMS writes',
  },
];

function initAdmin() {
  if (admin.apps.length) return;
  admin.initializeApp({ projectId: PROJECT_ID });
}

async function upsertUser({ email, password, displayName, adminClaim, note }) {
  let user;
  try {
    user = await admin.auth().getUserByEmail(email);
    await admin.auth().updateUser(user.uid, { password, displayName });
    console.log(`Updated existing user: ${email}`);
  } catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;
    user = await admin.auth().createUser({ email, password, displayName, emailVerified: true });
    console.log(`Created user: ${email}`);
  }

  await admin.auth().setCustomUserClaims(user.uid, { admin: adminClaim });
  console.log(`  → admin claim: ${adminClaim}`);
  console.log(`  → ${note}`);
  console.log(`  → uid: ${user.uid}`);
}

async function main() {
  initAdmin();
  console.log(`\nFirebase project: ${PROJECT_ID}\n`);

  for (const account of QA_ACCOUNTS) {
    await upsertUser(account);
  }

  console.log('\n--- QA credentials (share only with the QA team; do not commit these anywhere) ---');
  for (const account of QA_ACCOUNTS) {
    console.log(`${account.displayName}`);
    console.log(`  Email:    ${account.email}`);
    console.log(`  Password: ${account.password}`);
    console.log(`  Admin:    ${account.adminClaim ? 'yes' : 'no'}\n`);
  }
}

main().catch((error) => {
  console.error('\nSetup failed:', error.message);
  console.error('\nManual fallback (Firebase Console → Authentication → Add user):');
  console.error('  admin@ceylonroyaltravels.com');
  console.error('  qa-tourist@ceylonroyaltravels.com\n');
  process.exit(1);
});
