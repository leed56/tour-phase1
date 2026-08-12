import { APP_SUPPORTED_LANGUAGE_CODES } from './mobileI18n';

export const productionConfig = {
  appName: 'Ceylon Royal Travels',
  firebaseProjectId: 'torism-8b895',
  defaultLocale: 'en',
  /** en, ar, fr, zh, de, pl, si, ta, hi, ja, ru, ko */
  supportedLocales: [...APP_SUPPORTED_LANGUAGE_CODES],
  bookingAffiliate: {
    provider: 'booking.com',
    affiliateId: process.env.EXPO_PUBLIC_BOOKING_AFFILIATE_ID || 'replace-with-affiliate-id',
    baseUrl: 'https://www.booking.com/searchresults.html',
  },
  subscriptions: [
    { id: 'explorer', name: 'Explorer', price: 'Free', period: '', features: ['Browse all 50 destinations', 'View vehicle rentals', 'Basic map access', '3 AI chat messages per day'] },
    { id: 'royal', name: 'Ceylon Royal', price: 'USD 1.99', period: 'month', features: ['Unlimited AI travel concierge', 'Smart AI itinerary generation', 'Premium hotel AI matching', 'Offline saved itineraries', 'Priority booking support', 'Ad-free experience', 'Exclusive travel deals'] },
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

export function bookingAffiliateUrl(destination: string) {
  const params = new URLSearchParams({
    ss: destination || 'Sri Lanka',
    aid: productionConfig.bookingAffiliate.affiliateId,
  });
  return `${productionConfig.bookingAffiliate.baseUrl}?${params.toString()}`;
}
