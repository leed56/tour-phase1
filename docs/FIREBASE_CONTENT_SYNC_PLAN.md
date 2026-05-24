# Firebase Content Sync Plan

Admin UI stays English-only. Traveler-facing web and Expo apps can display multilingual/public content.

## Current mode

- Admin CMS reads/writes localStorage by default.
- Set `VITE_ADMIN_BACKEND=firebase` to enable Firestore mode.
- Public app content should only use published content.
- Legacy seed data without `status` remains visible until migration is complete.

## Firestore collections

```txt
destinations
hotels
packages
pois
vehicles
users
favorites
itineraries
bookings
crowd_feed
admin_users
```

## Shared publish fields

```ts
{
  status: 'draft' | 'published' | 'hidden',
  featured: boolean,
  createdAt: string,
  updatedAt: string
}
```

## Hotels

```ts
{
  id: string,
  name: string,
  location: string,
  price: number,
  rating: number,
  image: string,
  category: string,
  amenities: string[],
  roomTypes: string[],
  gallery: string[],
  special: string,
  status: 'draft' | 'published' | 'hidden',
  featured: boolean,
  translations?: {
    name?: Record<AppLanguage, string>,
    location?: Record<AppLanguage, string>,
    category?: Record<AppLanguage, string>,
    amenities?: Record<AppLanguage, string[]>,
    roomTypes?: Record<AppLanguage, string[]>,
    special?: Record<AppLanguage, string>
  }
}
```

## Packages

```ts
{
  id: string,
  title: string,
  category: string,
  image: string,
  days: string,
  priceFrom: number,
  rating: number,
  tag: string,
  itinerary: string[],
  inclusions: string[],
  exclusions: string[],
  hotelClass: string,
  vehicleType: string,
  mealPlan: string,
  status: 'draft' | 'published' | 'hidden',
  featured: boolean,
  translations?: {
    title?: Record<AppLanguage, string>,
    category?: Record<AppLanguage, string>,
    tag?: Record<AppLanguage, string>,
    itinerary?: Record<AppLanguage, string[]>,
    inclusions?: Record<AppLanguage, string[]>,
    exclusions?: Record<AppLanguage, string[]>,
    hotelClass?: Record<AppLanguage, string>,
    vehicleType?: Record<AppLanguage, string>,
    mealPlan?: Record<AppLanguage, string>
  }
}
```

## POIs

```ts
{
  id: string,
  title: string,
  category: 'Heritage' | 'Beach' | 'Hill Country' | 'Wildlife' | 'Adventure' | 'Religious' | 'Food' | 'Shopping',
  location: string,
  district: string,
  province: string,
  subtitle: string,
  description: string,
  bestTime: string,
  duration: string,
  luxuryTag: string,
  familyFriendly: boolean,
  halalFriendly: boolean,
  rating: string,
  imageUrl: string,
  latitude: number,
  longitude: number,
  nearbyHotelIds: string[],
  nearbyPackageIds: string[],
  status: 'draft' | 'published' | 'hidden',
  featured: boolean
}
```

## Vehicles

```ts
{
  id: string,
  name: string,
  type: string,
  seats: number,
  pricePerDay: number,
  image: string,
  features: string[],
  bestFor: string,
  status: 'draft' | 'published' | 'hidden',
  featured: boolean
}
```

## Public query rule

Public traveler apps should use:

```ts
where('status', '==', 'published')
orderBy('updatedAt', 'desc')
```

For current local fallback mode, legacy records with no `status` are treated as visible.

## Migration steps

1. Keep admin in localStorage while UI is finalized.
2. Add status/featured fields to all local records through admin managers.
3. Set `VITE_ADMIN_BACKEND=firebase` in web deployment.
4. Create Firestore rules for admin write and public read.
5. Upload seed data to Firestore.
6. Confirm public web app only shows published items.
7. Connect Expo app to same public content repository or a Firebase mobile equivalent.
8. Connect Firebase Storage for uploaded images.
9. Add booking collection and inquiry workflow.
10. Add Gemini Functions for AI concierge and itinerary generation.
