import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAuth } from 'firebase/auth';
import { getMobileFirebaseApp, hasMobileFirebaseConfig } from './mobileFirebaseApp';

const CONCIERGE_COUNT_PREFIX = 'ceylon_free_concierge_count_v2';
const ITINERARY_COUNT_PREFIX = 'ceylon_free_itinerary_count_v2';
const CONCIERGE_DAY_PREFIX = 'ceylon_free_concierge_day_v2';
const ITINERARY_DAY_PREFIX = 'ceylon_free_itinerary_day_v2';
const LEGACY_SHARED_KEY = 'ceylon_free_messages_count';
const LEGACY_CONCIERGE_COUNT_KEY = 'ceylon_free_concierge_count';
const LEGACY_ITINERARY_COUNT_KEY = 'ceylon_free_itinerary_count';

export const FREE_TIER_DAILY_LIMIT = 5;

function resolveScope(scopeId?: string | null): string {
  if (scopeId && scopeId.trim()) {
    return scopeId.trim().replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 128) || 'guest';
  }
  if (hasMobileFirebaseConfig()) {
    try {
      const user = getAuth(getMobileFirebaseApp()).currentUser;
      if (user?.uid) return user.uid.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 128);
    } catch {
      // fall through
    }
  }
  return 'guest';
}

function scopedKeys(prefix: string, dayPrefix: string, scopeId?: string | null) {
  const scope = resolveScope(scopeId);
  return { scope, countKey: `${prefix}_${scope}`, dayKey: `${dayPrefix}_${scope}` };
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

async function readDailyCount(countKey: string, dayKey: string): Promise<number> {
  const storedDay = await AsyncStorage.getItem(dayKey);
  const currentDay = todayKey();
  if (storedDay !== currentDay) {
    await AsyncStorage.multiSet([
      [dayKey, currentDay],
      [countKey, '0'],
    ]);
    return 0;
  }
  const current = await AsyncStorage.getItem(countKey);
  return current ? Number(current) || 0 : 0;
}

async function writeDailyCount(countKey: string, dayKey: string, value: number) {
  await AsyncStorage.multiSet([
    [dayKey, todayKey()],
    [countKey, String(Math.max(0, Math.round(value)))],
  ]);
}

export async function getConciergeUsageCount(scopeId?: string | null): Promise<number> {
  const { scope, countKey, dayKey } = scopedKeys(CONCIERGE_COUNT_PREFIX, CONCIERGE_DAY_PREFIX, scopeId);
  const current = await readDailyCount(countKey, dayKey);
  if (current > 0) return current;

  if (scope === 'guest') {
    const legacy = (await AsyncStorage.getItem(LEGACY_CONCIERGE_COUNT_KEY)) ?? (await AsyncStorage.getItem(LEGACY_SHARED_KEY));
    if (legacy !== null) {
      const value = Math.max(0, Number(legacy) || 0);
      await writeDailyCount(countKey, dayKey, value);
      await AsyncStorage.multiRemove([LEGACY_SHARED_KEY, LEGACY_CONCIERGE_COUNT_KEY]);
      return value;
    }
  }
  return 0;
}

export async function incrementConciergeUsageCount(scopeId?: string | null): Promise<number> {
  const { countKey, dayKey } = scopedKeys(CONCIERGE_COUNT_PREFIX, CONCIERGE_DAY_PREFIX, scopeId);
  const next = (await getConciergeUsageCount(scopeId)) + 1;
  await writeDailyCount(countKey, dayKey, next);
  return next;
}

export async function setConciergeUsageCount(value: number, scopeId?: string | null): Promise<void> {
  const { countKey, dayKey } = scopedKeys(CONCIERGE_COUNT_PREFIX, CONCIERGE_DAY_PREFIX, scopeId);
  await writeDailyCount(countKey, dayKey, value);
}

export async function getItineraryUsageCount(scopeId?: string | null): Promise<number> {
  const { scope, countKey, dayKey } = scopedKeys(ITINERARY_COUNT_PREFIX, ITINERARY_DAY_PREFIX, scopeId);
  const current = await readDailyCount(countKey, dayKey);
  if (current > 0) return current;

  if (scope === 'guest') {
    const legacy = await AsyncStorage.getItem(LEGACY_ITINERARY_COUNT_KEY);
    if (legacy !== null) {
      const value = Math.max(0, Number(legacy) || 0);
      await writeDailyCount(countKey, dayKey, value);
      await AsyncStorage.removeItem(LEGACY_ITINERARY_COUNT_KEY);
      return value;
    }
  }
  return 0;
}

export async function incrementItineraryUsageCount(scopeId?: string | null): Promise<number> {
  const { countKey, dayKey } = scopedKeys(ITINERARY_COUNT_PREFIX, ITINERARY_DAY_PREFIX, scopeId);
  const next = (await getItineraryUsageCount(scopeId)) + 1;
  await writeDailyCount(countKey, dayKey, next);
  return next;
}

export async function setItineraryUsageCount(value: number, scopeId?: string | null): Promise<void> {
  const { countKey, dayKey } = scopedKeys(ITINERARY_COUNT_PREFIX, ITINERARY_DAY_PREFIX, scopeId);
  await writeDailyCount(countKey, dayKey, value);
}

export async function getFreeTierRemaining(kind: 'concierge' | 'itinerary', scopeId?: string | null): Promise<number> {
  const used = kind === 'concierge' ? await getConciergeUsageCount(scopeId) : await getItineraryUsageCount(scopeId);
  return Math.max(0, FREE_TIER_DAILY_LIMIT - used);
}

export async function clearFreeTierUsage(scopeId?: string | null): Promise<void> {
  const c = scopedKeys(CONCIERGE_COUNT_PREFIX, CONCIERGE_DAY_PREFIX, scopeId);
  const i = scopedKeys(ITINERARY_COUNT_PREFIX, ITINERARY_DAY_PREFIX, scopeId);
  await AsyncStorage.multiRemove([c.countKey, c.dayKey, i.countKey, i.dayKey]);
}
