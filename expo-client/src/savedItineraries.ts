import AsyncStorage from '@react-native-async-storage/async-storage';
import type { GeneratedItinerary } from './tourismApi';

const SAVED_ITINERARIES_KEY = 'ceylon_royal_travels_saved_itineraries_v1';

export type SavedItinerary = GeneratedItinerary & {
  id: string;
  createdAt: string;
  language: string;
  style: string;
  source: 'gemini' | 'fallback' | 'local';
};

function makeId() {
  return `itinerary-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function loadSavedItineraries(): Promise<SavedItinerary[]> {
  try {
    const raw = await AsyncStorage.getItem(SAVED_ITINERARIES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Failed to load saved itineraries', error);
    return [];
  }
}

export async function saveGeneratedItinerary(input: {
  itinerary: GeneratedItinerary;
  language: string;
  style: string;
  source?: 'gemini' | 'fallback' | 'local';
}): Promise<SavedItinerary | null> {
  try {
    const current = await loadSavedItineraries();
    const saved: SavedItinerary = {
      ...input.itinerary,
      id: makeId(),
      createdAt: new Date().toISOString(),
      language: input.language,
      style: input.style,
      source: input.source || 'fallback',
    };

    const next = [saved, ...current].slice(0, 20);
    await AsyncStorage.setItem(SAVED_ITINERARIES_KEY, JSON.stringify(next));
    return saved;
  } catch (error) {
    console.warn('Failed to save itinerary', error);
    return null;
  }
}

export async function deleteSavedItinerary(id: string): Promise<void> {
  const current = await loadSavedItineraries();
  const next = current.filter((item) => item.id !== id);
  await AsyncStorage.setItem(SAVED_ITINERARIES_KEY, JSON.stringify(next));
}

export async function clearSavedItineraries(): Promise<void> {
  await AsyncStorage.removeItem(SAVED_ITINERARIES_KEY);
}
