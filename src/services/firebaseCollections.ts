export const firebaseCollections = {
  destinations: 'destinations',
  hotels: 'hotels',
  packages: 'packages',
  pois: 'pois',
  vehicles: 'vehicles',
  users: 'users',
  favorites: 'favorites',
  itineraries: 'itineraries',
  bookings: 'bookings',
  crowdFeed: 'crowd_feed',
} as const;

export type PublicInventoryCollection =
  | 'destinations'
  | 'hotels'
  | 'packages'
  | 'pois'
  | 'vehicles';
