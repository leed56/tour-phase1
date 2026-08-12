import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import Purchases, { type CustomerInfo } from 'react-native-purchases';

const SUB_KEY = 'ceylon_royal_subscription_v1';
const ROYAL_ENTITLEMENT_ID = 'royal';

const REVENUECAT_API_KEY = Platform.select({
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
});

export type SubStatus = 'free' | 'royal';

// In-app purchases are native-only (Apple/Google don't support them in a web
// browser at all) and require a configured RevenueCat project with real store
// products. Until both dev accounts + RevenueCat are set up, native builds
// fall back to the same local-flag mock as web so the app remains testable
// end-to-end — nothing here silently pretends a real purchase happened.
function isRevenueCatConfigured() {
  return Platform.OS !== 'web' && Boolean(REVENUECAT_API_KEY);
}

let initialized = false;

export function initPurchases(onEntitlementChange?: (status: SubStatus) => void) {
  if (initialized || !isRevenueCatConfigured()) return;
  initialized = true;

  Purchases.configure({ apiKey: REVENUECAT_API_KEY! });
  Purchases.addCustomerInfoUpdateListener(async (info) => {
    const status = statusFromCustomerInfo(info);
    await AsyncStorage.setItem(SUB_KEY, status);
    onEntitlementChange?.(status);
  });

  Purchases.getCustomerInfo()
    .then(async (info) => {
      const status = statusFromCustomerInfo(info);
      await AsyncStorage.setItem(SUB_KEY, status);
      onEntitlementChange?.(status);
    })
    .catch((error) => console.warn('[RevenueCat] Failed to fetch customer info on startup', error));
}

function statusFromCustomerInfo(info: CustomerInfo): SubStatus {
  return info.entitlements.active[ROYAL_ENTITLEMENT_ID] ? 'royal' : 'free';
}

export async function getSubscriptionStatus(): Promise<SubStatus> {
  try {
    const raw = await AsyncStorage.getItem(SUB_KEY);
    return raw === 'royal' ? 'royal' : 'free';
  } catch { return 'free'; }
}

export async function setSubscriptionStatus(status: SubStatus): Promise<void> {
  await AsyncStorage.setItem(SUB_KEY, status);
}

/**
 * Starts a real purchase when RevenueCat is configured on a native build;
 * otherwise flips the local dev/testing flag so the rest of the app remains
 * testable in the web preview and on unconfigured native builds. Returns
 * false on user cancellation or purchase failure — callers should not
 * advance past the paywall in that case.
 */
export async function purchaseRoyalSubscription(): Promise<boolean> {
  if (!isRevenueCatConfigured()) {
    await setSubscriptionStatus('royal');
    return true;
  }
  try {
    const offerings = await Purchases.getOfferings();
    const packageToBuy = offerings.current?.availablePackages[0];
    if (!packageToBuy) {
      console.warn('[RevenueCat] No offering package configured for purchase.');
      return false;
    }
    const { customerInfo } = await Purchases.purchasePackage(packageToBuy);
    const isRoyal = Boolean(customerInfo.entitlements.active[ROYAL_ENTITLEMENT_ID]);
    if (isRoyal) await setSubscriptionStatus('royal');
    return isRoyal;
  } catch (error: any) {
    if (!error?.userCancelled) console.warn('[RevenueCat] Purchase failed', error);
    return false;
  }
}

export async function restoreRoyalSubscription(): Promise<boolean> {
  if (!isRevenueCatConfigured()) {
    await setSubscriptionStatus('royal');
    return true;
  }
  try {
    const customerInfo = await Purchases.restorePurchases();
    const isRoyal = Boolean(customerInfo.entitlements.active[ROYAL_ENTITLEMENT_ID]);
    if (isRoyal) await setSubscriptionStatus('royal');
    return isRoyal;
  } catch (error) {
    console.warn('[RevenueCat] Restore failed', error);
    return false;
  }
}

export function isPremiumFeature(feature: string): boolean {
  const premiumFeatures = ['ai-concierge', 'itinerary-generator', 'hotel-ai', 'offline-save', 'priority-booking'];
  return premiumFeatures.includes(feature);
}
