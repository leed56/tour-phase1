import { resolveHotelId } from './PoiHotelVehicleData';

export type MobileFavorite = {
  id: string;
  title: string;
  type: 'destination' | 'hotel' | 'package' | 'vehicle' | 'poi';
};

export function normalizeFavoriteId(id: string, type?: MobileFavorite['type']): string {
  if (!type || type === 'hotel') return resolveHotelId(id);
  return id;
}

export function isSaved(items: MobileFavorite[], id: string) {
  const canonical = resolveHotelId(id);
  return items.some((item) => item.id === id || normalizeFavoriteId(item.id, item.type) === canonical);
}

export function toggleSaved(items: MobileFavorite[], next: MobileFavorite) {
  const canonicalNext = normalizeFavoriteId(next.id, next.type);
  if (isSaved(items, next.id)) {
    return items.filter(
      (item) => item.id !== next.id && normalizeFavoriteId(item.id, item.type) !== canonicalNext,
    );
  }
  return [{ ...next, id: canonicalNext }, ...items];
}
