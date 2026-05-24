import { MobileFavorite } from './favorites';
import { categoryImages, premiumPOIs } from './poiCatalog';
import { getPublicMobileItems, sortMobileFeaturedFirst, type MobilePublishable } from './publicMobileContent';

type MobileCardItem = {
  id: string;
  type: 'destination' | 'hotel' | 'package' | 'vehicle' | 'poi';
  title: string;
  subtitle: string;
  rating: string;
  image: string;
} & MobilePublishable;

export function getPublicMobileCards<T extends MobileCardItem>(items: T[]): T[] {
  return sortMobileFeaturedFirst(items);
}

export function getPublicMobilePOICards(limit?: number): MobileCardItem[] {
  const items = getPublicMobileItems(premiumPOIs as unknown as Array<typeof premiumPOIs[number] & MobilePublishable>)
    .map((poi) => ({
      id: poi.id,
      type: 'poi' as const,
      title: poi.title,
      subtitle: `${poi.category} · ${poi.location} · ${poi.luxuryTag}`,
      rating: poi.rating,
      image: categoryImages[poi.category],
      status: poi.status,
      featured: poi.featured,
    }));

  return typeof limit === 'number' ? items.slice(0, limit) : items;
}

export function getSavedPublicFavorites(favorites: MobileFavorite[]): MobileFavorite[] {
  return favorites.filter((item) => Boolean(item.id && item.type));
}

export type { MobileCardItem };
