import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAuth } from 'firebase/auth';
import { getMobileFirebaseApp, hasMobileFirebaseConfig } from './mobileFirebaseApp';
import type { GeneratedItinerary } from './tourismApi';

const LEGACY_SAVED_ITINERARIES_KEY = 'ceylon_royal_travels_saved_itineraries_v1';

export type SavedItinerary = GeneratedItinerary & {
  id: string;
  createdAt: string;
  language: string;
  style: string;
  source: 'gemini' | 'curated_fallback' | 'fallback' | 'local';
};

function currentScopeKey(): string {
  let uid = 'guest';
  if (hasMobileFirebaseConfig()) {
    try {
      const u = getAuth(getMobileFirebaseApp()).currentUser;
      if (u?.uid) uid = u.uid;
    } catch {
      uid = 'guest';
    }
  }
  return `ceylon_royal_travels_saved_itineraries_v2_${uid.replace(/[^A-Za-z0-9_-]/g, '_')}`;
}

function makeId() {
  return `itinerary-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function loadSavedItineraries(): Promise<SavedItinerary[]> {
  try {
    const key = currentScopeKey();
    const raw = await AsyncStorage.getItem(key);
    let parsed: SavedItinerary[] = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) parsed = [];

    // ONLY migrate legacy global records into the `guest` scope — never into an arbitrary signed-in account —
    // and clear the legacy global key immediately so another account on this device cannot inherit them.
    if (key.endsWith('_guest') && parsed.length === 0) {
      const legacyRaw = await AsyncStorage.getItem(LEGACY_SAVED_ITINERARIES_KEY);
      if (legacyRaw) {
        const legacy = JSON.parse(legacyRaw);
        if (Array.isArray(legacy) && legacy.length > 0) {
          parsed = legacy;
          await AsyncStorage.setItem(key, JSON.stringify(parsed));
        }
        await AsyncStorage.removeItem(LEGACY_SAVED_ITINERARIES_KEY);
      }
    }
    return parsed;
  } catch (error) {
    console.warn('Failed to load saved itineraries', error);
    return [];
  }
}

export async function saveGeneratedItinerary(input: {
  itinerary: GeneratedItinerary;
  language: string;
  style: string;
  source?: 'gemini' | 'curated_fallback' | 'fallback' | 'local';
}): Promise<SavedItinerary | null> {
  try {
    const current = await loadSavedItineraries();
    const saved: SavedItinerary = {
      ...input.itinerary,
      id: makeId(),
      createdAt: new Date().toISOString(),
      language: input.language,
      style: input.style,
      source: input.source || 'curated_fallback',
    };

    const next = [saved, ...current].slice(0, 20);
    await AsyncStorage.setItem(currentScopeKey(), JSON.stringify(next));
    return saved;
  } catch (error) {
    console.warn('Failed to save itinerary', error);
    return null;
  }
}

export async function deleteSavedItinerary(id: string): Promise<void> {
  const current = await loadSavedItineraries();
  const next = current.filter((item) => item.id !== id);
  await AsyncStorage.setItem(currentScopeKey(), JSON.stringify(next));
}

export async function clearSavedItineraries(): Promise<void> {
  await AsyncStorage.removeItem(currentScopeKey());
}
