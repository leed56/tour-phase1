# Ceylon Royal Travels — Mobile Auth & EAS Setup

## Scope
Expo mobile app only.
Path:
- expo-client/

Branch:
- phase-1-premium-upgrade

---

# Active Firebase Project

Project ID:
- torism-8b895

Configured services:
- Firebase App
- Firebase Auth (planned)
- Firestore
- Firebase Storage

Current mobile initialization file:
- src/firebase.ts

---

# Authentication Targets

## Google Sign-In
Required:
- Firebase Authentication enabled
- Google provider enabled
- Expo Android package configured
- SHA1 + SHA256 fingerprints added to Firebase
- GoogleService-Info.plist
- google-services.json

Recommended Expo packages:
- expo-auth-session
- expo-web-browser
- firebase

---

## Apple Sign-In
Required:
- Apple Developer account
- Sign in with Apple capability
- Firebase Apple provider enabled
- iOS bundle identifier configured
- Production iOS build through EAS

Recommended Expo package:
- expo-apple-authentication

---

# EAS Production Build Targets

## Android
Builds:
- preview APK
- production AAB

Commands:
- eas build --platform android --profile preview
- eas build --platform android --profile production

---

## iOS
Builds:
- simulator build
- TestFlight production build

Commands:
- eas build --platform ios --profile preview
- eas build --platform ios --profile production

---

# Recommended Future Files

## Firebase
- src/firebase.ts
- src/AuthService.ts
- .env
- app.config.ts

## Native credentials
- google-services.json
- GoogleService-Info.plist

---

# Recommended Future Environment Variables

EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=

---

# Current Firebase Fallback Config

These values are currently wired into src/firebase.ts as fallback development config.
Production should migrate to EAS secrets or .env variables.

- projectId: torism-8b895
- authDomain: torism-8b895.firebaseapp.com
- storageBucket: torism-8b895.firebasestorage.app

---

# Recommended Future Auth Flow

Splash
→ Guest / Login
→ Google / Apple / Guest
→ Persist session
→ Premium home
→ Subscription-aware experience

---

# Recommended Future Production Systems

## Mobile only
- Firebase Auth
- Firestore
- Remote Config
- Analytics
- Crashlytics
- Push notifications
- Booking sync
- Subscription sync
- AI itinerary sync

---

# Recommended Next Production Steps

1. Enable Firebase Authentication providers
2. Add Expo auth packages
3. Add session persistence with AsyncStorage
4. Add protected auth navigation
5. Add EAS config
6. Add Android preview build
7. Add iOS preview build
8. Add production app icons/splash
9. Replace mock vehicle assets
10. Replace placeholder POI galleries
11. Move Firebase config to EAS secrets
