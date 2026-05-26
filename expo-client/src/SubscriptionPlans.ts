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
    features: ['Browse destinations', 'Save trips locally', 'Basic AI travel assistant'],
  },
  {
    id: 'royal-monthly',
    name: 'Royal Monthly',
    price: 'USD 4.99',
    billing: '/month',
    highlight: true,
    features: ['Premium AI itinerary generation', 'Priority concierge support', 'Cross-device sync', 'Exclusive travel offers'],
  },
  {
    id: 'royal-yearly',
    name: 'Royal Yearly',
    price: 'USD 39.99',
    billing: '/year',
    features: ['Everything in Monthly', 'Best annual pricing', 'Early access travel features', 'VIP destination collections'],
  },
];

export function featuredPlan() {
  return subscriptionPlans.find((plan) => plan.highlight) || subscriptionPlans[1];
}
