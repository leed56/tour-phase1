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
export type PublishStatus = 'draft' | 'published' | 'hidden';
export type POICategory = 'Heritage' | 'Beach' | 'Hill Country' | 'Wildlife' | 'Adventure' | 'Religious' | 'Food' | 'Shopping';
export type MultilingualText = Partial<Record<AppLanguage, string>>;
export type MultilingualStringArray = Partial<Record<AppLanguage, string[]>>;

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
  translations?: {
    name?: MultilingualText;
    region?: MultilingualText;
    category?: MultilingualText;
    description?: MultilingualText;
    highlights?: MultilingualStringArray;
  };
  status?: PublishStatus;
  featured?: boolean;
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
  bookingUrl?: string;
  translations?: {
    name?: MultilingualText;
    location?: MultilingualText;
    category?: MultilingualText;
    amenities?: MultilingualStringArray;
    roomTypes?: MultilingualStringArray;
    special?: MultilingualText;
  };
  status?: PublishStatus;
  featured?: boolean;
}

export interface TourPackage {
  id: string;
  title: string;
  category: string;
  region?: 'southern' | 'eastern' | 'northern' | 'cultural' | 'hill-country' | 'wildlife' | 'island-wide';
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
  translations?: {
    title?: MultilingualText;
    category?: MultilingualText;
    tag?: MultilingualText;
    itinerary?: MultilingualStringArray;
    inclusions?: MultilingualStringArray;
    exclusions?: MultilingualStringArray;
    hotelClass?: MultilingualText;
    vehicleType?: MultilingualText;
    mealPlan?: MultilingualText;
  };
  status?: PublishStatus;
  featured?: boolean;
}

export interface TourismPOI {
  id: string;
  title: string;
  category: POICategory;
  location: string;
  district: string;
  province: string;
  subtitle: string;
  description: string;
  bestTime: string;
  duration: string;
  luxuryTag: string;
  familyFriendly: boolean;
  halalFriendly: boolean;
  rating: string;
  imageUrl: string;
  latitude?: number;
  longitude?: number;
  nearbyHotelIds?: string[];
  nearbyPackageIds?: string[];
  status?: PublishStatus;
  featured?: boolean;
  translations?: {
    title?: MultilingualText;
    location?: MultilingualText;
    district?: MultilingualText;
    province?: MultilingualText;
    subtitle?: MultilingualText;
    description?: MultilingualText;
    bestTime?: MultilingualText;
    duration?: MultilingualText;
    luxuryTag?: MultilingualText;
  };
}

export interface TourismVehicle {
  id: string;
  name: string;
  type: string;
  seats: number;
  pricePerDay: number;
  image: string;
  features: string[];
  chauffeurIncluded: boolean;
  status?: PublishStatus;
  featured?: boolean;
  translations?: {
    name?: MultilingualText;
    type?: MultilingualText;
    features?: MultilingualStringArray;
  };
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
