import { Hotel, PublishStatus, TourPackage } from '../types';
import { POI } from '../data/poiData';
import { VehicleRental } from '../data/travelBusinessData';

type MaybePublishable = {
  status?: PublishStatus;
  featured?: boolean;
};

export function isPublicContent(item: MaybePublishable): boolean {
  return !item.status || item.status === 'published';
}

export function getPublicItems<T extends MaybePublishable>(items: T[]): T[] {
  return items.filter(isPublicContent);
}

export function getFeaturedItems<T extends MaybePublishable>(items: T[], limit = 6): T[] {
  return getPublicItems(items).filter((item) => item.featured).slice(0, limit);
}

export function sortFeaturedFirst<T extends MaybePublishable>(items: T[]): T[] {
  return [...getPublicItems(items)].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
}

export type PublicHotel = Hotel & MaybePublishable;
export type PublicTourPackage = TourPackage & MaybePublishable;
export type PublicPOI = POI & MaybePublishable;
export type PublicVehicleRental = VehicleRental & MaybePublishable;

export function getPublicHotels(items: PublicHotel[]): PublicHotel[] {
  return sortFeaturedFirst(items);
}

export function getPublicPackages(items: PublicTourPackage[]): PublicTourPackage[] {
  return sortFeaturedFirst(items);
}

export function getPublicPOIs(items: PublicPOI[]): PublicPOI[] {
  return sortFeaturedFirst(items);
}

export function getPublicVehicles(items: PublicVehicleRental[]): PublicVehicleRental[] {
  return sortFeaturedFirst(items);
}
