export const productionConfig = {
  appName: 'Ceylon Royal Travels',
  firebaseProjectId: 'torism-8b895',
  defaultLocale: 'en',
  supportedLocales: ['en', 'si', 'ta', 'ar', 'zh', 'de', 'fr'],
  bookingAffiliate: {
    provider: 'booking.com',
    affiliateId: process.env.EXPO_PUBLIC_BOOKING_AFFILIATE_ID || 'replace-with-affiliate-id',
    baseUrl: 'https://www.booking.com/searchresults.html',
  },
  subscriptions: [
    { id: 'free', name: 'Explorer', price: 'Free', period: '', features: ['Browse destinations', 'Save bookings locally', 'Basic AI chat'] },
    { id: 'royal_monthly', name: 'Royal Monthly', price: 'USD 4.99', period: 'month', features: ['AI itinerary planner', 'Premium concierge', 'Priority booking support'] },
    { id: 'royal_yearly', name: 'Royal Yearly', price: 'USD 39.99', period: 'year', features: ['Best value', 'Full AI concierge', 'Exclusive travel deals'] },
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
