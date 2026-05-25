import { MobileFavorite } from './favorites';
import { categoryImages, premiumPOIs } from './poiCatalog';
import { getPublicMobileItems, sortMobileFeaturedFirst, type MobilePublishable } from './publicMobileContent';

type MobileContentSource = 'firebase' | 'local';

type MobileCardItem = {
  id: string;
  type: 'destination' | 'hotel' | 'package' | 'vehicle' | 'poi';
  title: string;
  subtitle: string;
  rating: string;
  image: string;
  latitude?: number;
  longitude?: number;
  source?: MobileContentSource;
} & MobilePublishable;

const localPOICoordinates: Record<string, { latitude: number; longitude: number }> = {
  sigiriya: { latitude: 7.9570, longitude: 80.7603 },
  'galle-fort': { latitude: 6.0269, longitude: 80.2170 },
  'ella-hills': { latitude: 6.8667, longitude: 81.0466 },
  yala: { latitude: 6.3725, longitude: 81.5207 },
  kandy: { latitude: 7.2906, longitude: 80.6337 },
  colombo: { latitude: 6.9271, longitude: 79.8612 },
  bentota: { latitude: 6.4214, longitude: 80.0054 },
  mirissa: { latitude: 5.9483, longitude: 80.4716 },
  dambulla: { latitude: 7.8731, longitude: 80.6510 },
  nuwara: { latitude: 6.9497, longitude: 80.7891 },
};

function coordinateForPOI(poi: { id: string; title: string; location?: string }) {
  const text = `${poi.id} ${poi.title} ${poi.location || ''}`.toLowerCase();
  const match = Object.entries(localPOICoordinates).find(([key]) => text.includes(key));
  return match?.[1] || undefined;
}

export function getPublicMobileCards<T extends MobileCardItem>(items: T[]): T[] {
  return sortMobileFeaturedFirst(items);
}

export function getPublicMobilePOICards(limit?: number): MobileCardItem[] {
  const items = getPublicMobileItems(premiumPOIs as unknown as Array<typeof premiumPOIs[number] & MobilePublishable>)
    .map((poi) => {
      const coordinate = coordinateForPOI(poi);
      return {
        id: poi.id,
        type: 'poi' as const,
        title: poi.title,
        subtitle: `${poi.category} · ${poi.location} · ${poi.luxuryTag}`,
        rating: poi.rating,
        image: categoryImages[poi.category],
        latitude: coordinate?.latitude,
        longitude: coordinate?.longitude,
        source: 'local' as const,
        status: poi.status,
        featured: poi.featured,
      };
    });

  return typeof limit === 'number' ? items.slice(0, limit) : items;
}

export function getSavedPublicFavorites(favorites: MobileFavorite[]): MobileFavorite[] {
  return favorites.filter((item) => Boolean(item.id && item.type));
}

export type { MobileCardItem, MobileContentSource };
