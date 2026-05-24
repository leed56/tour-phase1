export type Screen =
  | 'splash'
  | 'language'
  | 'onboarding'
  | 'login'
  | 'home'
  | 'explore'
  | 'destination-detail'
  | 'hotels'
  | 'hotel-detail'
  | 'packages'
  | 'package-detail'
  | 'ai-planner'
  | 'itinerary'
  | 'chat'
  | 'vehicles'
  | 'map'
  | 'feed'
  | 'profile'
  | 'admin';

export type AuthMode = 'login' | 'signup';
export type FavoriteType = 'destination' | 'hotel' | 'package';
export type AppLanguage = 'ar' | 'zh' | 'ru' | 'ja' | 'fr' | 'pl' | 'en' | 'ta' | 'si' | 'de' | 'nl' | 'it' | 'hi';

export interface OnboardingSlide {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  badge: string;
}

export interface Destination {
  id: string;
  name: string;
  region: string;
  category: string;
  rating: number;
  image: string;
  description: string;
  highlights: string[];
  bestTime: string;
  duration: string;
  nearby: string[];
  emoji: string;
}

export interface Hotel {
  id: string;
  name: string;
  location: string;
  price: number;
  rating: number;
  image: string;
  category: string;
  amenities: string[];
  roomTypes: string[];
  gallery: string[];
  special: string;
}

export interface TourPackage {
  id: string;
  title: string;
  category: string;
  image: string;
  days: string;
  priceFrom: number;
  rating: number;
  tag: string;
  itinerary: string[];
  inclusions: string[];
  exclusions: string[];
  hotelClass: string;
  vehicleType: string;
  mealPlan: string;
}

export interface FavoriteItem {
  id: string;
  type: FavoriteType;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}
