import AsyncStorage from '@react-native-async-storage/async-storage';
import { Purchases as WebPurchases, type CustomerInfo as WebCustomerInfo } from '@revenuecat/purchases-js';
import { Platform } from 'react-native';
import Purchases, { type CustomerInfo } from 'react-native-purchases';

const SUB_KEY = 'ceylon_royal_subscription_v1';
const ANON_USER_KEY = 'ceylon_rc_web_user_id_v1';

// Matches RevenueCat project "Discover Sri Lanka" (proje85c4d88) entitlement lookup key,
// with 'royal' kept as a fallback alias.
const ACTIVE_ENTITLEMENT_IDS = ['Discover Sri Lanka Pro', 'royal'];

// Static dot-notation so Expo/Metro inlines these at build time.
const RC_IOS_KEY = (process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY || '').trim();
const RC_ANDROID_KEY = (process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY || '').trim();
const RC_WEB_KEY = (process.env.EXPO_PUBLIC_REVENUECAT_WEB_KEY || '').trim();

const NATIVE_API_KEY = Platform.OS === 'ios' ? RC_IOS_KEY : Platform.OS === 'android' ? RC_ANDROID_KEY : '';

export type SubStatus = 'free' | 'royal';

function isNativeRevenueCatConfigured() {
  return Platform.OS !== 'web' && Boolean(NATIVE_API_KEY);
}

function isWebRevenueCatConfigured() {
  return Platform.OS === 'web' && Boolean(RC_WEB_KEY);
}

function hasActiveEntitlement(entitlementsActive: Record<string, unknown> | undefined): boolean {
  if (!entitlementsActive) return false;
  return ACTIVE_ENTITLEMENT_IDS.some((id) => Boolean(entitlementsActive[id]));
}

function statusFromNativeInfo(info: CustomerInfo): SubStatus {
  return hasActiveEntitlement(info.entitlements.active) ? 'royal' : 'free';
}

function statusFromWebInfo(info: WebCustomerInfo): SubStatus {
  return hasActiveEntitlement(info.entitlements.active) ? 'royal' : 'free';
}

let initialized = false;
let webInstance: WebPurchases | null = null;
let entitlementListener: ((status: SubStatus) => void) | undefined;

async function getOrCreateWebUserId(explicitUid?: string | null): Promise<string> {
  if (explicitUid && explicitUid.trim()) return explicitUid.trim();
  const existing = await AsyncStorage.getItem(ANON_USER_KEY);
  if (existing) return existing;
  const generated = `crt_web_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  await AsyncStorage.setItem(ANON_USER_KEY, generated);
  return generated;
}

async function ensureWebPurchases(explicitUid?: string | null): Promise<WebPurchases | null> {
  if (!isWebRevenueCatConfigured()) return null;
  if (webInstance) return webInstance;
  const appUserId = await getOrCreateWebUserId(explicitUid);
  webInstance = WebPurchases.configure({ apiKey: RC_WEB_KEY, appUserId });
  return webInstance;
}

async function applyStatus(status: SubStatus) {
  await AsyncStorage.setItem(SUB_KEY, status);
  entitlementListener?.(status);
}

export function initPurchases(onEntitlementChange?: (status: SubStatus) => void) {
  entitlementListener = onEntitlementChange;
  if (initialized) return;

  if (isNativeRevenueCatConfigured()) {
    initialized = true;
    Purchases.configure({ apiKey: NATIVE_API_KEY });
    Purchases.addCustomerInfoUpdateListener(async (info) => {
      await applyStatus(statusFromNativeInfo(info));
    });
    Purchases.getCustomerInfo()
      .then(async (info) => {
        await applyStatus(statusFromNativeInfo(info));
      })
      .catch((error) => console.warn('[RevenueCat] Failed to fetch customer info on startup', error));
    return;
  }

  if (isWebRevenueCatConfigured()) {
    initialized = true;
    ensureWebPurchases()
      .then((rc) => rc?.getCustomerInfo())
      .then(async (info) => {
        if (info) await applyStatus(statusFromWebInfo(info));
      })
      .catch((error) => console.warn('[RevenueCat Web] Failed to fetch customer info on startup', error));
  }
}

/**
 * Links the signed-in Firebase UID to RevenueCat so entitlements sync across
 * Web, iOS, and Android. Passing null logs out back to an anonymous RC user.
 */
export async function syncSubscriptionUser(uid: string | null): Promise<void> {
  try {
    if (isNativeRevenueCatConfigured()) {
      if (uid) {
        const { customerInfo } = await Purchases.logIn(uid);
        await applyStatus(statusFromNativeInfo(customerInfo));
      } else {
        const customerInfo = await Purchases.logOut();
        await applyStatus(statusFromNativeInfo(customerInfo));
      }
      return;
    }

    if (isWebRevenueCatConfigured()) {
      const rc = await ensureWebPurchases(uid);
      if (!rc) return;
      const targetId = await getOrCreateWebUserId(uid);
      const info = await rc.changeUser(targetId);
      await applyStatus(statusFromWebInfo(info));
    }
  } catch (error) {
    console.warn('[RevenueCat] User sync failed', error);
  }
}

export async function getSubscriptionStatus(): Promise<SubStatus> {
  // Only report an active Royal entitlement when real RevenueCat billing is configured
  // for the current platform; never let stale local test flags mark a Guest as Royal.
  if (!isNativeRevenueCatConfigured() && !isWebRevenueCatConfigured()) {
    return 'free';
  }
  try {
    const raw = await AsyncStorage.getItem(SUB_KEY);
    return raw === 'royal' ? 'royal' : 'free';
  } catch {
    return 'free';
  }
}

export async function setSubscriptionStatus(status: SubStatus): Promise<void> {
  await applyStatus(status);
}

/**
 * Starts a real RevenueCat purchase on native (App Store / Play Store) or Web
 * (RevenueCat Web Billing) when configured; falls back to local test mode when
 * no RevenueCat key is configured for the current platform.
 */
export async function purchaseRoyalSubscription(): Promise<boolean> {
  if (isWebRevenueCatConfigured()) {
    try {
      const rc = await ensureWebPurchases();
      if (!rc) return false;
      const offerings = await rc.getOfferings();
      const rcPackage = offerings.current?.availablePackages[0];
      if (!rcPackage) {
        console.warn('[RevenueCat Web] No offering package configured for purchase.');
        return false;
      }
      const { customerInfo } = await rc.purchase({ rcPackage });
      const status = statusFromWebInfo(customerInfo);
      await applyStatus(status);
      return status === 'royal';
    } catch (error: any) {
      if (error?.errorCode !== 'UserCancelledError') {
        console.warn('[RevenueCat Web] Purchase failed', error);
      }
      return false;
    }
  }

  if (isNativeRevenueCatConfigured()) {
    try {
      const offerings = await Purchases.getOfferings();
      const packageToBuy = offerings.current?.availablePackages[0];
      if (!packageToBuy) {
        console.warn('[RevenueCat] No offering package configured for purchase.');
        return false;
      }
      const { customerInfo } = await Purchases.purchasePackage(packageToBuy);
      const status = statusFromNativeInfo(customerInfo);
      await applyStatus(status);
      return status === 'royal';
    } catch (error: any) {
      if (!error?.userCancelled) console.warn('[RevenueCat] Purchase failed', error);
      return false;
    }
  }

  // Do not invent active payment functionality when RevenueCat is not configured for this platform.
  return false;
}

export async function restoreRoyalSubscription(): Promise<boolean> {
  if (isWebRevenueCatConfigured()) {
    try {
      const rc = await ensureWebPurchases();
      if (!rc) return false;
      const info = await rc.getCustomerInfo();
      const status = statusFromWebInfo(info);
      await applyStatus(status);
      return status === 'royal';
    } catch (error) {
      console.warn('[RevenueCat Web] Restore failed', error);
      return false;
    }
  }

  if (isNativeRevenueCatConfigured()) {
    try {
      const customerInfo = await Purchases.restorePurchases();
      const status = statusFromNativeInfo(customerInfo);
      await applyStatus(status);
      return status === 'royal';
    } catch (error) {
      console.warn('[RevenueCat] Restore failed', error);
      return false;
    }
  }

  return false;
}

export function isPremiumFeature(feature: string): boolean {
  const premiumFeatures = ['ai-concierge', 'itinerary-generator', 'hotel-ai', 'offline-save', 'priority-booking'];
  return premiumFeatures.includes(feature);
}
