import AsyncStorage from '@react-native-async-storage/async-storage';
import { MobileFavorite } from './favorites';

const FAVORITES_KEY = 'ceylon_royal_travels_favorites_v1';

export async function loadMobileFavorites(): Promise<MobileFavorite[]> {
  try {
    const raw = await AsyncStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Failed to load mobile favorites', error);
    return [];
  }
}

export async function saveMobileFavorites(items: MobileFavorite[]): Promise<void> {
  try {
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(items));
  } catch (error) {
    console.warn('Failed to save mobile favorites', error);
  }
}

export async function resetMobilePreviewState(): Promise<void> {
  try {
    await AsyncStorage.removeItem(FAVORITES_KEY);
  } catch (error) {
    console.warn('Failed to reset mobile state', error);
  }
}
