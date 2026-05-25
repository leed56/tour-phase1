# Firebase Admin Setup

This app uses Firebase Authentication for admin login and Firebase custom claims for production authorization.

## Current rule model

Firestore writes are restricted to users whose ID token has:

```json
{
  "admin": true
}
```

Public users can read only published inventory. Admin users can read drafts, hidden items, inquiries, settings, and CMS records.

## Set the admin custom claim

Use a trusted server environment with Firebase Admin SDK credentials. Do not run this from the browser.

Example Node script:

```js
import admin from 'firebase-admin';

admin.initializeApp({
  credential: admin.credential.applicationDefault(),
});

const uid = 'PASTE_FIREBASE_AUTH_USER_UID_HERE';

await admin.auth().setCustomUserClaims(uid, { admin: true });
console.log('Admin claim set for', uid);
```

After setting the claim, the admin user must sign out and sign back in so the refreshed ID token contains the new claim.

## Deploy rules

From the project root:

```bash
firebase deploy --only firestore:rules,storage
```

## Important production note

Firestore rules are already configured to require the `admin` custom claim for CMS writes.

Storage rules should also require the same `admin` custom claim for uploads under `admin-uploads`. If `storage.rules` still uses only `request.auth != null`, update its upload rule to require `request.auth.token.admin == true` before production.
