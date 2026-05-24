# Firebase Rules Guide

This project uses Firebase for the production backend phase.

Admin remains English-only. Public traveler apps read only published content.

## Firestore collections

- destinations
- hotels
- packages
- pois
- vehicles
- bookings
- users
- favorites
- itineraries
- crowd_feed

## Public read rule idea

Public users should only read tourism inventory where:

- status is published

Admin users can create, update, publish, hide, and delete inventory.

## Firestore rules draft

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() {
      return request.auth != null;
    }

    function isAdmin() {
      return signedIn() && request.auth.token.admin == true;
    }

    function isPublished() {
      return resource.data.status == 'published';
    }

    match /hotels/{id} {
      allow read: if isPublished() || isAdmin();
      allow write: if isAdmin();
    }

    match /packages/{id} {
      allow read: if isPublished() || isAdmin();
      allow write: if isAdmin();
    }

    match /pois/{id} {
      allow read: if isPublished() || isAdmin();
      allow write: if isAdmin();
    }

    match /vehicles/{id} {
      allow read: if isPublished() || isAdmin();
      allow write: if isAdmin();
    }

    match /destinations/{id} {
      allow read: if isPublished() || isAdmin();
      allow write: if isAdmin();
    }

    match /bookings/{id} {
      allow create: if true;
      allow read, update, delete: if isAdmin();
    }

    match /users/{userId} {
      allow read, update: if signedIn() && request.auth.uid == userId;
      allow create: if signedIn();
      allow read, write: if isAdmin();
    }

    match /favorites/{id} {
      allow read, write: if signedIn() && request.auth.uid == resource.data.userId;
      allow read, write: if isAdmin();
    }

    match /itineraries/{id} {
      allow create: if signedIn();
      allow read, update, delete: if signedIn() && request.auth.uid == resource.data.userId;
      allow read, write: if isAdmin();
    }

    match /crowd_feed/{id} {
      allow read: if resource.data.status == 'published' || isAdmin();
      allow create: if signedIn();
      allow update, delete: if isAdmin();
    }
  }
}
```

## Storage rules draft

```js
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    function signedIn() {
      return request.auth != null;
    }

    function isAdmin() {
      return signedIn() && request.auth.token.admin == true;
    }

    match /{allPaths=**} {
      allow read: if true;
      allow write: if isAdmin();
    }
  }
}
```

## Required indexes

Create these if Firestore asks for indexes:

- hotels: status ascending, updatedAt descending
- packages: status ascending, updatedAt descending
- pois: status ascending, updatedAt descending
- vehicles: status ascending, updatedAt descending
- destinations: status ascending, updatedAt descending
- bookings: status ascending, createdAt descending
- crowd_feed: status ascending, createdAt descending

## Local development note

The current admin CMS can still use local storage. Firebase mode should be enabled only after Firestore rules, Storage rules, and environment variables are ready.
