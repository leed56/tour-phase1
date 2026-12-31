import AsyncStorage from '@react-native-async-storage/async-storage';
import { MobileFavorite } from './favorites';

const LEGACY_FAVORITES_KEY = 'ceylon_royal_travels_favorites_v1';
const FAVORITES_PREFIX = 'ceylon_royal_travels_favorites_v2';
const MIGRATION_PREFIX = 'ceylon_royal_travels_favorites_migrated_v1';

function normalizeUserKey(userId?: string | null) {
  return userId && userId.trim().length ? userId.trim().replace(/[^a-zA-Z0-9_-]/g, '_') : 'device_guest';
}

function scopedFavoritesKey(userId?: string | null) {
  return `${FAVORITES_PREFIX}_${normalizeUserKey(userId)}`;
}

function migrationKey(userId?: string | null) {
  return `${MIGRATION_PREFIX}_${normalizeUserKey(userId)}`;
}

function parseFavorites(raw: string | null): MobileFavorite[] {
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

function uniqueFavorites(items: MobileFavorite[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = `${item.type}:${item.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return Boolean(item.id && item.type);
  });
}

export async function loadMobileFavorites(userId?: string | null): Promise<MobileFavorite[]> {
  try {
    const scope = normalizeUserKey(userId);
    const scopedKey = scopedFavoritesKey(userId);
    const scopedItems = parseFavorites(await AsyncStorage.getItem(scopedKey));
    const alreadyMigrated = await AsyncStorage.getItem(migrationKey(userId));

    if (alreadyMigrated) return scopedItems;

    // Only migrate legacy unscoped favorites into the isolated guest scope — never into an
    // arbitrary signed-in account — and delete the legacy global key immediately afterward.
    if (scope === 'device_guest') {
      const legacyRaw = await AsyncStorage.getItem(LEGACY_FAVORITES_KEY);
      if (legacyRaw) {
        const legacyItems = parseFavorites(legacyRaw);
        const merged = uniqueFavorites([...scopedItems, ...legacyItems]);
        await AsyncStorage.setItem(scopedKey, JSON.stringify(merged));
        await AsyncStorage.removeItem(LEGACY_FAVORITES_KEY);
        await AsyncStorage.setItem(migrationKey(userId), 'true');
        return merged;
      }
    }

    await AsyncStorage.setItem(migrationKey(userId), 'true');
    return scopedItems;
  } catch (error) {
    console.warn('Failed to load mobile favorites', error);
    return [];
  }
}

export async function saveMobileFavorites(items: MobileFavorite[], userId?: string | null): Promise<void> {
  try {
    await AsyncStorage.setItem(scopedFavoritesKey(userId), JSON.stringify(uniqueFavorites(items)));
  } catch (error) {
    console.warn('Failed to save mobile favorites', error);
  }
}

export async function resetMobilePreviewState(userId?: string | null): Promise<void> {
  try {
    await AsyncStorage.removeItem(scopedFavoritesKey(userId));
    await AsyncStorage.removeItem(migrationKey(userId));
  } catch (error) {
    console.warn('Failed to reset mobile state', error);
  }
}
