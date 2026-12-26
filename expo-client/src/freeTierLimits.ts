import AsyncStorage from '@react-native-async-storage/async-storage';

const CONCIERGE_COUNT_KEY = 'ceylon_free_concierge_count';
const ITINERARY_COUNT_KEY = 'ceylon_free_itinerary_count';
const CONCIERGE_DAY_KEY = 'ceylon_free_concierge_day';
const ITINERARY_DAY_KEY = 'ceylon_free_itinerary_day';
const LEGACY_SHARED_KEY = 'ceylon_free_messages_count';

export const FREE_TIER_DAILY_LIMIT = 5;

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
    [countKey, String(value)],
  ]);
}

export async function getConciergeUsageCount(): Promise<number> {
  const current = await readDailyCount(CONCIERGE_COUNT_KEY, CONCIERGE_DAY_KEY);
  if (current > 0) return current;

  const legacy = await AsyncStorage.getItem(LEGACY_SHARED_KEY);
  if (legacy !== null) {
    const value = Number(legacy) || 0;
    await writeDailyCount(CONCIERGE_COUNT_KEY, CONCIERGE_DAY_KEY, value);
    return value;
  }
  return 0;
}

export async function incrementConciergeUsageCount(): Promise<number> {
  const next = (await getConciergeUsageCount()) + 1;
  await writeDailyCount(CONCIERGE_COUNT_KEY, CONCIERGE_DAY_KEY, next);
  return next;
}

export async function getItineraryUsageCount(): Promise<number> {
  return readDailyCount(ITINERARY_COUNT_KEY, ITINERARY_DAY_KEY);
}

export async function incrementItineraryUsageCount(): Promise<number> {
  const next = (await getItineraryUsageCount()) + 1;
  await writeDailyCount(ITINERARY_COUNT_KEY, ITINERARY_DAY_KEY, next);
  return next;
}

export async function getFreeTierRemaining(kind: 'concierge' | 'itinerary'): Promise<number> {
  const used = kind === 'concierge' ? await getConciergeUsageCount() : await getItineraryUsageCount();
  return Math.max(0, FREE_TIER_DAILY_LIMIT - used);
}
