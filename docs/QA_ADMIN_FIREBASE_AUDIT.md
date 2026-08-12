# Admin Panel & Firebase QA Audit

**Project:** `torism-8b895` (Ceylon Royal Travels)  
**Date:** 2026-06-05  
**Status:** Ready for QA after test accounts are created in Firebase Console

---

## Executive summary

| Area | Result |
|------|--------|
| Admin route `/admin` | **PASS** — loads at `http://localhost:3000/admin` |
| Firebase Auth API | **PASS** — project reachable |
| Firestore API | **PASS** — rules correctly block unauthenticated reads |
| Cloud Functions | **WARN** — `healthCheck` not deployed (optional for CMS QA) |
| Local env | **FIXED** — `.env.local` + `expo-client/.env` created with Firebase config |
| Test accounts | **ACTION REQUIRED** — create in Firebase Console (see below) |

---

## What was configured locally

### Web admin (Vite root)

File: `.env.local` (gitignored)

```env
VITE_ADMIN_BACKEND=firebase
VITE_IMAGE_STORAGE_BACKEND=firebase
VITE_FIREBASE_* = torism-8b895 web config
VITE_ADMIN_EMAIL=admin@ceylonroyaltravels.com
```

### Mobile (Expo)

File: `expo-client/.env` (gitignored)

Same Firebase project keys as `EXPO_PUBLIC_FIREBASE_*`.

### Run commands

```powershell
# Admin CMS
cd f:\Tourismnew\tour-phase1
npm run dev
# Open http://localhost:3000/admin

# Mobile app
cd f:\Tourismnew\tour-phase1\expo-client
npm run web:lan -- --clear
# Phone: http://<your-lan-ip>:8081
```

Verify Firebase connectivity anytime:

```powershell
cd f:\Tourismnew\tour-phase1
node scripts/verify-firebase-connection.mjs
```

---

## Admin panel architecture

**Auth flow:** `AdminAuthRouter` in `src/main.tsx` uses `onAuthStateChanged` — login persists until logout.

**CMS backend:** When `VITE_FIREBASE_*` is set, repository defaults to Firestore (`adminRepository.ts`). Edits save to collections: `hotels`, `packages`, `pois`, `vehicles`.

**Security rules:** Admin writes require either:
- Custom claim `{ "admin": true }`, **or**
- Signed-in email exactly `admin@ceylonroyaltravels.com`

See `firestore.rules` and `storage.rules`.

---

## QA test accounts (create once)

Automated setup requires Firebase Admin credentials (service account or Application Default Credentials).  
Run when you have credentials — pass your own passwords, or omit them and the script will generate and print random ones:

```powershell
cd f:\Tourismnew\tour-phase1
node functions/scripts/setup-qa-test-accounts.cjs --admin-password "..." --tourist-password "..."
```

### Manual setup (Firebase Console)

1. Open [Authentication → Users](https://console.firebase.google.com/project/torism-8b895/authentication/users)
2. Enable **Email/Password** provider if not already on
3. Add users, choosing your own strong password for each:

| Role | Email | Admin access |
|------|-------|--------------|
| **CMS admin** | `admin@ceylonroyaltravels.com` | Yes (email in rules) |
| **Mobile tourist** | `qa-tourist@ceylonroyaltravels.com` | No |

4. Optional: set custom claim `{ admin: true }` on admin UID via Admin SDK (see `docs/firebase-admin-setup.md`)

> Share passwords only with the QA team via a password manager — never in this repo or in chat. Rotate before production launch.

---

## QA test plan

### Phase 1 — Admin login & dashboard

- [ ] Open `http://localhost:3000/admin`
- [ ] Login with `admin@ceylonroyaltravels.com`
- [ ] Confirm dashboard stats load (hotels, packages, POIs, vehicles)
- [ ] Logout and confirm return to login screen

### Phase 2 — CMS CRUD (Firestore mode)

- [ ] Add a **test hotel** with a unique name prefix `QA-TEST-`
- [ ] Set status to **Draft**, save, refresh — still visible to admin
- [ ] Set status to **Published**, save
- [ ] Repeat one item each for Package, POI, Vehicle
- [ ] Click **Sync to Firebase** — message should say sync completed
- [ ] In [Firestore](https://console.firebase.google.com/project/torism-8b895/firestore), confirm documents in `hotels`, `packages`, `pois`, `vehicles`

### Phase 3 — Image upload

- [ ] Edit a hotel and upload an image (`VITE_IMAGE_STORAGE_BACKEND=firebase`)
- [ ] Confirm file appears under Storage → `admin-uploads/`
- [ ] Confirm image URL loads in admin preview

### Phase 4 — Public web app

- [ ] Open `http://localhost:3000/` (not `/admin`)
- [ ] Confirm **published** QA items appear in discovery
- [ ] Confirm **draft/hidden** items do **not** appear publicly

### Phase 5 — Mobile app

- [ ] Start Expo with `expo-client/.env` loaded
- [ ] **Guest mode** — continue without account
- [ ] **Firebase login** — sign in as `qa-tourist@ceylonroyaltravels.com`
- [ ] Confirm home, POIs, packages load
- [ ] Submit a booking inquiry — check admin **Inquiry Inbox**

### Phase 6 — Security spot checks

- [ ] Wrong admin password → login error message
- [ ] Tourist account cannot write CMS data in Firestore
- [ ] Unauthenticated Firestore read of drafts blocked (verified by audit script)

---

## Known gaps (not blocking CMS QA)

| Item | Notes |
|------|-------|
| Cloud Functions | `healthCheck`, AI endpoints not deployed — mobile AI still uses preview/static fallbacks |
| Gemini backend | Needs `GEMINI_API_KEY` on Functions/Vercel |
| Full mobile ↔ Firestore sync | Partial; static fallbacks still used for some screens |
| Production builds | EAS / store assets pending |

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| "Firebase is not configured" on login | Restart dev server after creating `.env.local` |
| Login failed | Create user in Firebase Console; enable Email/Password |
| Sync failed | Sign in as admin email; deploy rules: `firebase deploy --only firestore:rules,storage` |
| CMS saves but public app unchanged | Set item to **Published**; sync; hard-refresh public app |
| Image upload failed | Must be logged in as admin; image under 8MB |

---

## Files added for this audit

- `.env.local` — web Firebase + firebase CMS mode
- `expo-client/.env` — mobile Firebase config
- `scripts/verify-firebase-connection.mjs` — connectivity audit
- `functions/scripts/setup-qa-test-accounts.cjs` — optional automated user creation
