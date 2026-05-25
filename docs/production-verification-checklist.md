# Production Verification Checklist

Use this checklist after each production security or backend migration change.

## Firebase admin claim

- Create or identify the Firebase Auth admin user.
- Set the custom claim `{ "admin": true }` using Firebase Admin SDK.
- Sign out and sign back in to refresh the ID token.
- Confirm `/admin` can add, update, publish, hide, feature, and delete records.

## Firebase rules

Deploy rules from the project root:

```bash
firebase deploy --only firestore:rules,storage
```

Verify expected access:

- Signed-out visitor can read published hotels, packages, POIs, and vehicles.
- Signed-out visitor cannot read draft or hidden records.
- Non-admin signed-in user cannot write CMS records.
- Admin user can write hotels, packages, POIs, vehicles, settings, affiliates, and inquiries.
- Admin user can upload images under `admin-uploads`.
- Non-admin signed-in user cannot upload admin images.

## Vercel environment

Required public Firebase env variables:

```txt
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
```

Optional controls:

```txt
VITE_ADMIN_BACKEND=firebase
VITE_IMAGE_STORAGE_BACKEND=firebase
VITE_ADMIN_EMAIL=admin@example.com
```

## App smoke test

Consumer app:

- Splash loads.
- Language screen loads.
- Onboarding loads.
- Login/signup UI loads.
- Home tiles open destinations, hotels, packages, vehicles, AI chat, itinerary, map, and crowd feed.
- Published CMS data appears in hotels/packages/map/vehicles/crowd feed.
- Mock fallback still appears if Firebase has no published data.

Admin app:

- `/admin` opens admin login.
- Firebase admin login works.
- Logout returns to admin login and clears session.
- Upload image shows Firebase mode and stores a public URL.
- Delete buttons ask for confirmation.

## Known production blockers

- Gemini/AI must use a backend endpoint before real production AI is enabled.
- Firestore and Storage rules must be deployed after every rules change.
- Admin custom claim must be set before CMS writes work under production rules.
