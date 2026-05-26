# Expo Mobile Launch Test Checklist

Use this checklist for the Android/iOS launch-test phase of the Ceylon Royal Travels mobile app.

## 1. Local Expo Go test

```bash
cd expo-client
npm install
npm run typecheck
npm start
```

Expected:

- QR code opens in Expo Go.
- Splash appears.
- Language screen works.
- Onboarding works.
- Login supports guest preview.
- Home, destinations, hotels, packages, vehicles, POIs, map, feed, AI, itinerary, and profile open without crashing.

## 2. Firebase config test

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Fill:

- `EXPO_PUBLIC_FIREBASE_API_KEY`
- `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `EXPO_PUBLIC_FIREBASE_PROJECT_ID`
- `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`

Retest:

```bash
npm start -- --clear
```

Expected:

- Email/password login appears.
- Create account works.
- Login works.
- Profile shows Firebase session.
- Logout returns to login.

## 3. Booking inquiry test

Inside Expo app:

1. Open a hotel/package/vehicle/detail item.
2. Tap `Request quote`.
3. Enter name and WhatsApp number.
4. Send inquiry.

Expected:

- Success message appears.
- Request reaches the current API endpoint.
- Inquiry includes `createdFrom: expo-client`.
- If signed in, inquiry includes `userId`, `userEmail`, and `authMode`.

## 4. Favorites test

Test these cases:

- Guest preview favorites save and reload.
- Logout clears visible session.
- Login as another Firebase user loads separate favorites.
- Existing legacy favorites migrate once into the active user/device key.

## 5. Android preview APK

Install EAS CLI:

```bash
npm install -g eas-cli
eas login
```

Configure if not already configured:

```bash
eas build:configure
```

Build preview APK:

```bash
npm run eas:android:preview
```

Expected:

- Internal APK build completes.
- APK installs on Android phone.
- App opens outside Expo Go.
- Navigation, booking, AI fallback, favorites, and profile work.

## 6. Android production AAB

After APK passes:

```bash
npm run eas:android:production
```

Expected:

- AAB generated for Google Play Console internal testing.

## 7. iOS TestFlight preparation

Requirements:

- Apple Developer account.
- App Store Connect app record.
- Correct bundle identifier.
- App icon and splash assets.
- Privacy policy URL.
- TestFlight metadata.

Build:

```bash
npm run eas:ios:preview
```

Expected:

- iOS internal build completes.
- TestFlight install works.

## 8. Store assets still needed

- Final app icon.
- Splash image.
- Android adaptive icon foreground/background.
- App screenshots.
- App description.
- Privacy policy.
- Terms of service.
- Support email.
- App category and age rating answers.

## Current readiness

- Expo Go test: nearly ready.
- Android APK preview: ready after local typecheck/runtime fixes.
- Android Play internal testing: after APK passes.
- iOS TestFlight: after Apple account and store assets are ready.
