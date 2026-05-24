import { Destination, Hotel, TourPackage } from '../types';
import { destinations as defaultDestinations, hotels as defaultHotels, tourPackages as defaultPackages } from '../data/premiumContent';
import { adminRepository } from './adminRepository';

export interface AppContent {
  destinations: Destination[];
  hotels: Hotel[];
  packages: TourPackage[];
}

export async function loadAppContent(): Promise<AppContent> {
  const [hotels, packages] = await Promise.all([
    adminRepository.getHotels(),
    adminRepository.getPackages(),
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
