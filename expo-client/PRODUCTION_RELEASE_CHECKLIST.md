# Ceylon Royal Travels Mobile Production Checklist

## Android
- Confirm package name: `com.ceylonroyaltravels.mobile`
- Add production app icon and adaptive icon
- Add production splash image
- Configure Google Sign-In SHA fingerprints
- Configure Firebase Android app
- Build preview APK with `eas build -p android --profile preview`
- Build production AAB with `eas build -p android --profile production`
- Test on physical Android devices
- Prepare Play Store listing, screenshots, privacy policy, and data safety form

## iOS
- Confirm bundle identifier: `com.ceylonroyaltravels.mobile`
- Configure Apple Sign-In in Apple Developer account
- Configure Firebase iOS app
- Add production app icon and splash image
- Build TestFlight binary with `eas build -p ios --profile production`
- Test on physical iPhone devices
- Prepare App Store listing, screenshots, privacy policy, and app privacy details

## Backend
- Confirm Firebase project: `torism-8b895`
- Enable Google and Apple auth providers
- Confirm Firestore collections for destinations, hotels, packages, vehicles, POIs, bookings, subscriptions
- Add admin booking status update flow
- Add Booking.com affiliate ID via `EXPO_PUBLIC_BOOKING_AFFILIATE_ID`

## AI and subscription
- Connect localized AI itinerary and AI chat prompts
- Gate premium AI features by subscription plan
- Add payment provider or RevenueCat later
- Test subscription restoration and user entitlement states
