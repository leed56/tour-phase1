import { MobileFavorite } from './favorites';

const MEMORY_STORE: { favorites: MobileFavorite[] } = {
  favorites: [],
};

export function loadMobileFavorites(): MobileFavorite[] {
  return MEMORY_STORE.favorites;
}

export function saveMobileFavorites(items: MobileFavorite[]) {
  MEMORY_STORE.favorites = items;
}

export function resetMobilePreviewState() {
  MEMORY_STORE.favorites = [];
}
