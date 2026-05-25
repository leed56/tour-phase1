# Ceylon Royal Travels Mobile

This folder contains the Expo React Native mobile app for Android and iOS.

The root Vite app remains useful for web/admin testing, but the mobile app should be developed here for app store builds.

## Run in Expo Go

```bash
cd mobile
npm install
npx expo start
```

Then scan the QR code with Expo Go on Android or iOS.

## Current mobile flow

- Splash
- Language selection
- Onboarding
- Home dashboard
- Destinations
- Hotels
- Packages
- Vehicles
- AI Concierge placeholder
- AI itinerary placeholder
- Sri Lanka map placeholder
- Crowd feed
- Profile
- Native bottom navigation

## Next mobile integration tasks

1. Connect Firebase Auth for mobile login.
2. Connect Firestore published inventory for hotels, packages, POIs, and vehicles.
3. Connect booking inquiry submit flow.
4. Connect AI endpoint environment values after Firebase Functions are deployed.
5. Add native map package and live Sri Lanka POI markers.
6. Add Expo push notifications.
7. Add EAS build config for Android and iOS.

## Firebase note

Firebase config can be added later. Until then, this mobile app runs with local sample content.

## Store build direction

After Expo Go testing works:

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```

Add iOS build after Apple Developer account setup.
