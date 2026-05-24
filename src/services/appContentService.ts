import { Destination, Hotel, TourPackage } from '../types';
import { destinations as defaultDestinations, hotels as defaultHotels, tourPackages as defaultPackages } from '../data/premiumContent';
import { getPublicHotelListings, getPublicPackageListings } from './publicContentRepository';

export interface AppContent {
  destinations: Destination[];
  hotels: Hotel[];
  packages: TourPackage[];
}

export async function loadAppContent(): Promise<AppContent> {
  const [hotels, packages] = await Promise.all([
    getPublicHotelListings(),
    getPublicPackageListings(),
  ]);

  return {
    destinations: defaultDestinations,
    hotels: hotels.length ? hotels : defaultHotels,
    packages: packages.length ? packages : defaultPackages,
  };
}

export function getFallbackAppContent(): AppContent {
  return {
    destinations: defaultDestinations,
    hotels: defaultHotels,
    packages: defaultPackages,
  };
}
