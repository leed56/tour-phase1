export type MobileFavorite = {
  id: string;
  title: string;
  type: 'destination' | 'hotel' | 'package' | 'vehicle' | 'poi';
};

export function isSaved(items: MobileFavorite[], id: string) {
  return items.some((item) => item.id === id);
}

export function toggleSaved(items: MobileFavorite[], next: MobileFavorite) {
  if (isSaved(items, next.id)) {
    return items.filter((item) => item.id !== next.id);
  }
  return [next, ...items];
}
