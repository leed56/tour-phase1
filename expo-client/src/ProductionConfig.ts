import { Linking, Platform } from 'react-native';
import { APP_SUPPORTED_LANGUAGE_CODES } from './mobileI18n';

const DEFAULT_BOOKING_AFFILIATE_ID = '962717';

function resolveBookingAffiliateId(): string {
  const raw = process.env.EXPO_PUBLIC_BOOKING_AFFILIATE_ID?.trim();
  if (!raw || /YOUR_AFFILIATE|PLACEHOLDER|REPLACE-WITH/i.test(raw)) {
    return DEFAULT_BOOKING_AFFILIATE_ID;
  }
  return raw;
}

export const productionConfig = {
  appName: 'Ceylon Royal Travels',
  firebaseProjectId: 'torism-8b895',
  defaultLocale: 'en',
  /** en, ar, fr, zh, de, pl, si, ta, hi, ja, ru, ko */
  supportedLocales: [...APP_SUPPORTED_LANGUAGE_CODES],
  bookingAffiliate: {
    provider: 'booking.com',
    affiliateId: resolveBookingAffiliateId(),
    baseUrl: 'https://www.booking.com/searchresults.html',
  },
  subscriptions: [
    { id: 'explorer', name: 'Explorer', price: 'Free', period: '', features: ['Browse all 50 destinations', 'View vehicle rentals', 'Basic map access', '5 AI concierge & 5 itinerary requests per day'] },
    { id: 'royal', name: 'Ceylon Royal', price: 'USD 1.99', period: 'month', features: ['Expanded AI travel concierge', 'Smart AI itinerary generation', 'Premium hotel AI matching', 'Offline saved itineraries', 'Priority booking support', 'Ad-free experience', 'Exclusive travel deals'] },
  ],
  releaseChecklist: [
    'Configure Firebase Auth providers: Google and Apple',
    'Configure app.json bundle identifiers and package name',
    'Add production splash/icon assets',
    'Set Booking.com affiliate ID',
    'Configure EAS build profiles',
    'Test Android release build',
    'Test iOS TestFlight build',
  ],
};

export type BookingAffiliateOptions = {
  checkIn?: string;
  checkOut?: string;
  guests?: number;
};

export function isAllowlistedBookingUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && (parsed.hostname === 'www.booking.com' || parsed.hostname === 'booking.com');
  } catch {
    return false;
  }
}

export function bookingAffiliateUrl(destination: string, options?: BookingAffiliateOptions) {
  const params = new URLSearchParams({
    ss: destination.trim() || 'Sri Lanka',
    aid: productionConfig.bookingAffiliate.affiliateId,
  });
  if (options?.checkIn && /^\d{4}-\d{2}-\d{2}$/.test(options.checkIn)) {
    params.set('checkin', options.checkIn);
  }
  if (options?.checkOut && /^\d{4}-\d{2}-\d{2}$/.test(options.checkOut)) {
    params.set('checkout', options.checkOut);
  }
  if (typeof options?.guests === 'number' && Number.isFinite(options.guests) && options.guests >= 1 && options.guests <= 30) {
    params.set('group_adults', String(Math.round(options.guests)));
  }
  return `${productionConfig.bookingAffiliate.baseUrl}?${params.toString()}`;
}

export function openBookingAffiliateUrl(url: string) {
  const candidate = url && isAllowlistedBookingUrl(url) ? url : bookingAffiliateUrl('Sri Lanka');
  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.open === 'function') {
    const opened = window.open(candidate, '_blank', 'noopener,noreferrer');
    if (opened) return Promise.resolve();
  }
  return Linking.openURL(candidate);
}

export function bookingCtaLabel(language?: string) {
  return language === 'fr'
    ? 'Vérifier sur Booking.com'
    : 'Check availability on Booking.com';
}

export function bookingAffiliateDisclosure(language?: string) {
  return language === 'fr'
    ? 'La réservation et le paiement s\'effectuent sur Booking.com. Lien affilié : Ceylon Royal Travels peut percevoir une petite commission sans frais supplémentaires pour vous.'
    : 'Booking and payment happen on Booking.com. Affiliate link: Ceylon Royal Travels may earn a small commission at no extra cost to you.';
}
