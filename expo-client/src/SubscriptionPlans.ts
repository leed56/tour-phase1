export type SubscriptionPlan = {
  id: string;
  name: string;
  price: string;
  billing: string;
  highlight?: boolean;
  features: string[];
};

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'explorer',
    name: 'Explorer',
    price: 'Free',
    billing: 'forever',
    features: [
      'Browse all 50 destinations',
      'View vehicle rentals',
      'Basic map access',
      '3 AI chat messages per day',
    ],
  },
  {
    id: 'royal',
    name: 'Ceylon Royal',
    price: 'USD 1.99',
    billing: '/month',
    highlight: true,
    features: [
      'Unlimited AI travel concierge',
      'Smart AI itinerary generation',
      'Premium hotel AI matching',
      'Offline saved itineraries',
      'Priority booking support',
      'Ad-free experience',
      'Exclusive travel deals',
    ],
  },
];

export function featuredPlan() {
  return subscriptionPlans.find((plan) => plan.highlight) || subscriptionPlans[1];
}
