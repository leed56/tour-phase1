import { MobileTranslationKey } from './mobileI18n';
import { MobileFavorite } from './favorites';

type ItemType = MobileFavorite['type'];
type T = (key: MobileTranslationKey) => string;

export function getSavedGroupTitle(type: ItemType, t: T): string {
  if (type === 'poi') return t('profile.savedPois');
  if (type === 'hotel') return t('profile.savedHotels');
  if (type === 'package') return t('profile.savedPackages');
  if (type === 'vehicle') return t('profile.savedVehicles');
  return t('profile.savedDestinations');
}

export function getSavedCountLabel(type: ItemType): string {
  if (type === 'poi') return 'POIs';
  if (type === 'hotel') return 'Hotels';
  if (type === 'package') return 'Trips';
  if (type === 'vehicle') return 'Cars';
  return 'Places';
}

export function getProfileCollectionText(savedCount: number, t: T): string {
  return `${savedCount} ${t('profile.collectionText')}`;
}
