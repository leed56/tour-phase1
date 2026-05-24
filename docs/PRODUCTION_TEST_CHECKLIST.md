# Production Test Checklist

Use this checklist after Expo preview is stable.

## 1. Pull latest branch

```bash
cd /workspaces/tour
git checkout phase-1-premium-upgrade
git pull
```

## 2. Test web build

```bash
npm install
npm run build
npm run lint
```

## 3. Test local web/admin

```bash
npm run dev
```

Open:

```txt
/
/admin
```

## 4. Firebase rules

Add Firestore and Storage rules from:

```txt
docs/FIREBASE_RULES.md
```

## 5. Vercel environment variables

For local CMS mode:

```txt
VITE_ADMIN_BACKEND=local
VITE_IMAGE_STORAGE_BACKEND=local-preview
```

For Firebase mode:

```txt
VITE_ADMIN_BACKEND=firebase
VITE_IMAGE_STORAGE_BACKEND=firebase
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

## 6. Admin Firebase sync test

1. Open `/admin`.
2. Login to admin.
3. Add one test hotel/package/POI/vehicle.
4. Set it to Published.
5. Click Sync to Firebase.
6. Check Firestore collections:
   - hotels
   - packages
   - pois
   - vehicles

## 7. Public app test

Confirm only published content appears in:

- Home recommendations
- Hotels
- Packages
- Vehicles
- POIs
- Map/public discovery

## 8. Expo test

```bash
cd /workspaces/tour/expo-client
git pull
npm install
npm run clear
```

Check:

- language selection after splash
- onboarding
- guest login
- home
- POIs
- AI concierge preview
- itinerary generator preview
- favorites save/persist
- profile language switch
- Firebase-loaded hotels/packages/vehicles/POIs if published data exists

## 9. Known pending production items

- Gemini AI backend
- real booking workflow
- push notifications
- production Android/iOS builds
- final store assets
