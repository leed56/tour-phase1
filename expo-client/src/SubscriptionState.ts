import AsyncStorage from '@react-native-async-storage/async-storage';
import { Purchases as WebPurchases, type CustomerInfo as WebCustomerInfo } from '@revenuecat/purchases-js';
import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

const SUB_KEY = 'ceylon_royal_subscription_v1';
const SUB_META_KEY = 'ceylon_royal_subscription_meta_v1';
const SUB_UID_KEY = 'ceylon_royal_subscription_uid_v1';
const ANON_USER_KEY = 'ceylon_rc_web_user_id_v1';

// Matches RevenueCat project "Discover Sri Lanka" (proje85c4d88) entitlement lookup key,
// with 'royal' kept as a fallback alias.
export const ACTIVE_ENTITLEMENT_IDS = ['Discover Sri Lanka Pro', 'royal'] as const;

// Static dot-notation so Expo/Metro inlines these at build time.
const RC_IOS_KEY = (process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY || '').trim();
const RC_ANDROID_KEY = (process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY || '').trim();
const RC_WEB_KEY = (process.env.EXPO_PUBLIC_REVENUECAT_WEB_KEY || '').trim();

const NATIVE_API_KEY = Platform.OS === 'ios' ? RC_IOS_KEY : Platform.OS === 'android' ? RC_ANDROID_KEY : '';

export type SubStatus = 'free' | 'royal';

export type SubscriptionDetails = {
  status: SubStatus;
  entitlementId: string | null;
  expiresAt: string | null;
  willRenew: boolean | null;
  managementUrl: string | null;
  store: string | null;
  verifiedAt: string | null;
};

export type MonthlyOfferingResult = {
  state: 'ready' | 'unconfigured' | 'no_product' | 'network_error';
  priceString: string | null;
  currencyCode: string | null;
  periodLabel: string | null;
  packageIdentifier: string | null;
  isDevPreview: boolean;
};

export type PurchaseResult = {
  ok: boolean;
  status: SubStatus;
  reason: 'purchased' | 'cancelled' | 'no_product' | 'unconfigured' | 'network_error' | 'failed';
  message?: string;
};

export type RestoreResult = {
  ok: boolean;
  status: SubStatus;
  reason: 'restored' | 'no_active_subscription' | 'unconfigured' | 'network_error' | 'failed';
  message?: string;
};

const EMPTY_DETAILS: SubscriptionDetails = {
  status: 'free',
  entitlementId: null,
  expiresAt: null,
  willRenew: null,
  managementUrl: null,
  store: null,
  verifiedAt: null,
};

export function isNativeRevenueCatConfigured() {
  return Platform.OS !== 'web' && Boolean(NATIVE_API_KEY);
}

export function isWebRevenueCatConfigured() {
  return Platform.OS === 'web' && Boolean(RC_WEB_KEY);
}

export function isRevenueCatConfiguredForCurrentPlatform() {
  return isNativeRevenueCatConfigured() || isWebRevenueCatConfigured();
}

export function getRevenueCatConfigStatus() {
  return {
    platform: Platform.OS,
    iosConfigured: Boolean(RC_IOS_KEY),
    androidConfigured: Boolean(RC_ANDROID_KEY),
    webConfigured: Boolean(RC_WEB_KEY),
    activePlatformConfigured: isRevenueCatConfiguredForCurrentPlatform(),
  };
}

/**
 * Pure helper: explicitly picks the monthly subscription package from a
 * RevenueCat offering, avoiding accidentally selecting annual/lifetime/other packages.
 */
export function selectMonthlyPackage<T extends { identifier?: string; packageType?: string }>(
  offering: { monthly?: T | null; availablePackages?: T[] } | null | undefined,
): T | null {
  if (!offering) return null;
  if (offering.monthly) return offering.monthly;
  const list = offering.availablePackages || [];
  const byType = list.find((pkg) => String(pkg.packageType || '').toUpperCase() === 'MONTHLY');
  if (byType) return byType;
  const byRcId = list.find((pkg) => String(pkg.identifier || '').toLowerCase() === '$rc_monthly');
  if (byRcId) return byRcId;
  const byName = list.find((pkg) => /month/i.test(String(pkg.identifier || '')));
  return byName || null;
}

/**
 * Pure helper: evaluates RevenueCat CustomerInfo (native or web) and ensures
 * expired entitlements never report as active 'royal'.
 */
export function evaluateEntitlementInfo(
  info: {
    entitlements?: { active?: Record<string, any> };
    managementURL?: string | null;
  } | null | undefined,
  nowMs = Date.now(),
): SubscriptionDetails {
  const active = info?.entitlements?.active;
  if (!active) {
    return { ...EMPTY_DETAILS, managementUrl: info?.managementURL || null, verifiedAt: new Date(nowMs).toISOString() };
  }

  for (const id of ACTIVE_ENTITLEMENT_IDS) {
    const ent = active[id];
    if (!ent) continue;
    const rawExp = ent.expirationDate || ent.expirationDateMillis || null;
    let expIso: string | null = null;
    if (rawExp instanceof Date) {
      expIso = rawExp.toISOString();
    } else if (typeof rawExp === 'number' && Number.isFinite(rawExp)) {
      expIso = new Date(rawExp).toISOString();
    } else if (typeof rawExp === 'string' && rawExp.trim()) {
      const parsed = Date.parse(rawExp);
      if (Number.isFinite(parsed)) expIso = new Date(parsed).toISOString();
    }

    if (expIso && Date.parse(expIso) <= nowMs) {
      continue;
    }

    return {
      status: 'royal',
      entitlementId: id,
      expiresAt: expIso,
      willRenew: typeof ent.willRenew === 'boolean' ? ent.willRenew : null,
      managementUrl: info?.managementURL || null,
      store: typeof ent.store === 'string' ? ent.store : null,
      verifiedAt: new Date(nowMs).toISOString(),
    };
  }

  return {
    ...EMPTY_DETAILS,
    managementUrl: info?.managementURL || null,
    verifiedAt: new Date(nowMs).toISOString(),
  };
}

let initialized = false;
let webInstance: WebPurchases | null = null;
let currentSyncedUid: string | null = null;
let syncQueue: Promise<void> = Promise.resolve();
let purchaseInFlight = false;
let restoreInFlight = false;
let ensureUidHook: (() => Promise<string | null>) | null = null;
let refreshServerEntitlementHook: (() => Promise<void>) | null = null;
const entitlementListeners = new Set<(status: SubStatus) => void>();

export function registerBillingIdentityHooks(hooks: {
  ensureUid?: () => Promise<string | null>;
  refreshServerEntitlement?: () => Promise<void>;
}) {
  if (hooks.ensureUid) ensureUidHook = hooks.ensureUid;
  if (hooks.refreshServerEntitlement) refreshServerEntitlementHook = hooks.refreshServerEntitlement;
}

async function ensureSyncedBeforeBilling(): Promise<void> {
  if (!ensureUidHook) return;
  try {
    const uid = await ensureUidHook();
    if (uid && uid !== currentSyncedUid) {
      await syncSubscriptionUser(uid);
    }
  } catch {
    // non-fatal: proceed with current RC identity
  }
}

function notifyListeners(status: SubStatus) {
  entitlementListeners.forEach((listener) => {
    try {
      listener(status);
    } catch {
      // ignore listener errors
    }
  });
}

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

async function applyDetails(details: SubscriptionDetails, uid?: string | null) {
  await AsyncStorage.multiSet([
    [SUB_KEY, details.status],
    [SUB_META_KEY, JSON.stringify(details)],
    [SUB_UID_KEY, uid || ''],
  ]);
  notifyListeners(details.status);
}

function isNetworkError(error: any): boolean {
  const msg = String(error?.message || error?.underlyingErrorMessage || '').toLowerCase();
  return (
    msg.includes('network') ||
    msg.includes('offline') ||
    msg.includes('internet') ||
    msg.includes('timed out') ||
    msg.includes('failed to fetch') ||
    error?.code === 'NETWORK_ERROR'
  );
}

export function subscribeEntitlementStatus(listener: (status: SubStatus) => void): () => void {
  entitlementListeners.add(listener);
  return () => {
    entitlementListeners.delete(listener);
  };
}

export function initPurchases(onEntitlementChange?: (status: SubStatus) => void) {
  if (onEntitlementChange) entitlementListeners.add(onEntitlementChange);
  if (initialized) return;

  if (isNativeRevenueCatConfigured()) {
    initialized = true;
    Purchases.configure({ apiKey: NATIVE_API_KEY });
    Purchases.addCustomerInfoUpdateListener(async (info: CustomerInfo) => {
      await applyDetails(evaluateEntitlementInfo(info), currentSyncedUid);
    });
    Purchases.getCustomerInfo()
      .then(async (info) => {
        await applyDetails(evaluateEntitlementInfo(info), currentSyncedUid);
      })
      .catch((error) => console.warn('[RevenueCat] Failed to fetch customer info on startup', error));
    return;
  }

  if (isWebRevenueCatConfigured()) {
    initialized = true;
    ensureWebPurchases()
      .then((rc) => rc?.getCustomerInfo())
      .then(async (info) => {
        if (info) await applyDetails(evaluateEntitlementInfo(info as WebCustomerInfo), currentSyncedUid);
      })
      .catch((error) => console.warn('[RevenueCat Web] Failed to fetch customer info on startup', error));
  }
}

/**
 * Links the signed-in Firebase UID to RevenueCat so entitlements sync across
 * Web, iOS, and Android. Serialized through syncQueue to prevent startup/login races.
 * Passing null logs out and resets local cached entitlement to 'free' immediately.
 */
export async function syncSubscriptionUser(uid: string | null): Promise<void> {
  const normalizedUid = uid?.trim() || null;

  syncQueue = syncQueue.then(async () => {
    if (normalizedUid !== currentSyncedUid) {
      // Clear stale entitlement from any previous account immediately before remote sync.
      await applyDetails({ ...EMPTY_DETAILS }, normalizedUid);
    }
    currentSyncedUid = normalizedUid;

    try {
      if (isNativeRevenueCatConfigured()) {
        if (!initialized) initPurchases();
        if (normalizedUid) {
          const { customerInfo } = await Purchases.logIn(normalizedUid);
          await applyDetails(evaluateEntitlementInfo(customerInfo), normalizedUid);
        } else {
          const customerInfo = await Purchases.logOut();
          await applyDetails(evaluateEntitlementInfo(customerInfo), null);
        }
        return;
      }

      if (isWebRevenueCatConfigured()) {
        const rc = await ensureWebPurchases(normalizedUid);
        if (!rc) return;
        const targetId = await getOrCreateWebUserId(normalizedUid);
        const info = await rc.changeUser(targetId);
        await applyDetails(evaluateEntitlementInfo(info), normalizedUid);
      }
    } catch (error) {
      console.warn('[RevenueCat] User sync failed', error);
      // On network failure, never grant permanent false Royal access.
    }
  });

  return syncQueue;
}

export async function getSubscriptionDetails(): Promise<SubscriptionDetails> {
  if (!isRevenueCatConfiguredForCurrentPlatform()) {
    return { ...EMPTY_DETAILS };
  }
  try {
    const raw = await AsyncStorage.getItem(SUB_META_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SubscriptionDetails;
      if (parsed.status === 'royal' && parsed.expiresAt && Date.parse(parsed.expiresAt) <= Date.now()) {
        const expired = { ...EMPTY_DETAILS };
        await applyDetails(expired, currentSyncedUid);
        return expired;
      }
      return parsed;
    }
    const statusRaw = await AsyncStorage.getItem(SUB_KEY);
    return { ...EMPTY_DETAILS, status: statusRaw === 'royal' ? 'royal' : 'free' };
  } catch {
    return { ...EMPTY_DETAILS };
  }
}

export async function getSubscriptionStatus(): Promise<SubStatus> {
  const details = await getSubscriptionDetails();
  return details.status;
}

export async function setSubscriptionStatus(status: SubStatus): Promise<void> {
  // Production safety: never persist a fake 'royal' status when billing is unconfigured.
  if (status === 'royal' && !isRevenueCatConfiguredForCurrentPlatform()) {
    await applyDetails({ ...EMPTY_DETAILS }, currentSyncedUid);
    return;
  }
  await applyDetails({ ...EMPTY_DETAILS, status }, currentSyncedUid);
}

/**
 * Fetches the current RevenueCat offering and resolves the localized store
 * monthly price string without hardcoding production prices.
 */
export async function loadMonthlyOffering(): Promise<MonthlyOfferingResult> {
  const isDevPreview = typeof __DEV__ !== 'undefined' && Boolean(__DEV__);

  if (!isRevenueCatConfiguredForCurrentPlatform()) {
    return {
      state: 'unconfigured',
      priceString: null,
      currencyCode: null,
      periodLabel: null,
      packageIdentifier: null,
      isDevPreview,
    };
  }

  try {
    if (isNativeRevenueCatConfigured()) {
      if (!initialized) initPurchases();
      const offerings = await Purchases.getOfferings();
      const pkg = selectMonthlyPackage<PurchasesPackage>(offerings.current as any);
      if (!pkg) {
        return { state: 'no_product', priceString: null, currencyCode: null, periodLabel: null, packageIdentifier: null, isDevPreview };
      }
      return {
        state: 'ready',
        priceString: pkg.product.priceString || null,
        currencyCode: pkg.product.currencyCode || null,
        periodLabel: 'month',
        packageIdentifier: pkg.identifier,
        isDevPreview: false,
      };
    }

    if (isWebRevenueCatConfigured()) {
      const rc = await ensureWebPurchases(currentSyncedUid);
      if (!rc) {
        return { state: 'unconfigured', priceString: null, currencyCode: null, periodLabel: null, packageIdentifier: null, isDevPreview };
      }
      const offerings = await rc.getOfferings();
      const pkg: any = selectMonthlyPackage(offerings.current as any);
      if (!pkg) {
        return { state: 'no_product', priceString: null, currencyCode: null, periodLabel: null, packageIdentifier: null, isDevPreview };
      }
      const webProduct = pkg.webBillingProduct || pkg.rcBillingProduct || pkg.product;
      const priceObj = webProduct?.currentPrice || webProduct?.price;
      return {
        state: 'ready',
        priceString: priceObj?.formattedPrice || webProduct?.priceString || null,
        currencyCode: priceObj?.currency || webProduct?.currencyCode || null,
        periodLabel: 'month',
        packageIdentifier: pkg.identifier || '$rc_monthly',
        isDevPreview: false,
      };
    }
  } catch (error) {
    console.warn('[RevenueCat] Failed to load monthly offering', error);
    return {
      state: isNetworkError(error) ? 'network_error' : 'no_product',
      priceString: null,
      currencyCode: null,
      periodLabel: null,
      packageIdentifier: null,
      isDevPreview,
    };
  }

  return { state: 'unconfigured', priceString: null, currencyCode: null, periodLabel: null, packageIdentifier: null, isDevPreview };
}

export async function purchaseRoyalSubscriptionDetailed(): Promise<PurchaseResult> {
  if (purchaseInFlight) {
    return { ok: false, status: await getSubscriptionStatus(), reason: 'failed', message: 'Purchase already in progress.' };
  }

  if (!isRevenueCatConfiguredForCurrentPlatform()) {
    return { ok: false, status: 'free', reason: 'unconfigured' };
  }

  purchaseInFlight = true;
  try {
    await ensureSyncedBeforeBilling();
    if (isWebRevenueCatConfigured()) {
      const rc = await ensureWebPurchases(currentSyncedUid);
      if (!rc) return { ok: false, status: 'free', reason: 'unconfigured' };
      const offerings = await rc.getOfferings();
      const rcPackage: any = selectMonthlyPackage(offerings.current as any);
      if (!rcPackage) {
        return { ok: false, status: 'free', reason: 'no_product' };
      }
      const { customerInfo } = await rc.purchase({ rcPackage });
      const details = evaluateEntitlementInfo(customerInfo);
      await applyDetails(details, currentSyncedUid);
      if (details.status === 'royal') {
        await refreshServerEntitlementHook?.().catch(() => undefined);
      }
      return {
        ok: details.status === 'royal',
        status: details.status,
        reason: details.status === 'royal' ? 'purchased' : 'failed',
      };
    }

    if (isNativeRevenueCatConfigured()) {
      if (!initialized) initPurchases();
      const offerings = await Purchases.getOfferings();
      const packageToBuy = selectMonthlyPackage<PurchasesPackage>(offerings.current as any);
      if (!packageToBuy) {
        return { ok: false, status: 'free', reason: 'no_product' };
      }
      const { customerInfo } = await Purchases.purchasePackage(packageToBuy);
      const details = evaluateEntitlementInfo(customerInfo);
      await applyDetails(details, currentSyncedUid);
      if (details.status === 'royal') {
        await refreshServerEntitlementHook?.().catch(() => undefined);
      }
      return {
        ok: details.status === 'royal',
        status: details.status,
        reason: details.status === 'royal' ? 'purchased' : 'failed',
      };
    }

    return { ok: false, status: 'free', reason: 'unconfigured' };
  } catch (error: any) {
    if (error?.userCancelled || error?.errorCode === 'UserCancelledError') {
      return { ok: false, status: await getSubscriptionStatus(), reason: 'cancelled' };
    }
    if (isNetworkError(error)) {
      return { ok: false, status: await getSubscriptionStatus(), reason: 'network_error' };
    }
    console.warn('[RevenueCat] Purchase failed', error);
    return {
      ok: false,
      status: await getSubscriptionStatus(),
      reason: 'failed',
      message: error instanceof Error ? error.message : undefined,
    };
  } finally {
    purchaseInFlight = false;
  }
}

export async function purchaseRoyalSubscription(): Promise<boolean> {
  const result = await purchaseRoyalSubscriptionDetailed();
  return result.ok;
}

export async function restoreRoyalSubscriptionDetailed(): Promise<RestoreResult> {
  if (restoreInFlight) {
    return { ok: false, status: await getSubscriptionStatus(), reason: 'failed' };
  }
  if (!isRevenueCatConfiguredForCurrentPlatform()) {
    return { ok: false, status: 'free', reason: 'unconfigured' };
  }

  restoreInFlight = true;
  try {
    await ensureSyncedBeforeBilling();
    if (isWebRevenueCatConfigured()) {
      const rc = await ensureWebPurchases(currentSyncedUid);
      if (!rc) return { ok: false, status: 'free', reason: 'unconfigured' };
      const info = await rc.getCustomerInfo();
      const details = evaluateEntitlementInfo(info);
      await applyDetails(details, currentSyncedUid);
      if (details.status === 'royal') {
        await refreshServerEntitlementHook?.().catch(() => undefined);
      }
      return {
        ok: details.status === 'royal',
        status: details.status,
        reason: details.status === 'royal' ? 'restored' : 'no_active_subscription',
      };
    }

    if (isNativeRevenueCatConfigured()) {
      if (!initialized) initPurchases();
      const customerInfo = await Purchases.restorePurchases();
      const details = evaluateEntitlementInfo(customerInfo);
      await applyDetails(details, currentSyncedUid);
      if (details.status === 'royal') {
        await refreshServerEntitlementHook?.().catch(() => undefined);
      }
      return {
        ok: details.status === 'royal',
        status: details.status,
        reason: details.status === 'royal' ? 'restored' : 'no_active_subscription',
      };
    }

    return { ok: false, status: 'free', reason: 'unconfigured' };
  } catch (error: any) {
    if (isNetworkError(error)) {
      return { ok: false, status: await getSubscriptionStatus(), reason: 'network_error' };
    }
    console.warn('[RevenueCat] Restore failed', error);
    return { ok: false, status: await getSubscriptionStatus(), reason: 'failed' };
  } finally {
    restoreInFlight = false;
  }
}

export async function restoreRoyalSubscription(): Promise<boolean> {
  const result = await restoreRoyalSubscriptionDetailed();
  return result.ok;
}

export function getManageSubscriptionUrl(details?: SubscriptionDetails | null): string | null {
  if (details?.managementUrl) return details.managementUrl;
  if (Platform.OS === 'ios') return 'itms-apps://apps.apple.com/account/subscriptions';
  if (Platform.OS === 'android') {
    return 'https://play.google.com/store/account/subscriptions?package=com.ceylonroyaltravels.mobile';
  }
  return null;
}

export function isPremiumFeature(feature: string): boolean {
  const premiumFeatures = ['ai-concierge', 'itinerary-generator', 'hotel-ai', 'offline-save'];
  return premiumFeatures.includes(feature);
}
