import AsyncStorage from '@react-native-async-storage/async-storage';

const SUB_KEY = 'ceylon_royal_subscription_v1';

export type SubStatus = 'free' | 'royal';

export async function getSubscriptionStatus(): Promise<SubStatus> {
  try {
    const raw = await AsyncStorage.getItem(SUB_KEY);
    return raw === 'royal' ? 'royal' : 'free';
  } catch { return 'free'; }
}

export async function setSubscriptionStatus(status: SubStatus): Promise<void> {
  await AsyncStorage.setItem(SUB_KEY, status);
}

export function isPremiumFeature(feature: string): boolean {
  const premiumFeatures = ['ai-concierge', 'itinerary-generator', 'hotel-ai', 'offline-save', 'priority-booking'];
  return premiumFeatures.includes(feature);
}
