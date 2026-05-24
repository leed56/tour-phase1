import { FavoriteItem } from '../types';

const FAVORITES_KEY = 'crt_app_favorites';

export function loadFavorites(): FavoriteItem[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) as FavoriteItem[] : [];
  } catch {
    return [];
  }
}

export function saveFavorites(items: FavoriteItem[]): void {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(items));
}

export function clearFavorites(): void {
  localStorage.removeItem(FAVORITES_KEY);
}
