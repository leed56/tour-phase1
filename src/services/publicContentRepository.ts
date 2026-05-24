import { adminRepository } from './adminRepository';
import {
  getPublicHotels,
  getPublicPackages,
  getPublicPOIs,
  getPublicVehicles,
  PublicHotel,
  PublicPOI,
  PublicTourPackage,
  PublicVehicleRental,
} from './publicContent';

export async function getPublicHotelListings(): Promise<PublicHotel[]> {
  const items = await adminRepository.getHotels();
  return getPublicHotels(items as PublicHotel[]);
}

export async function getPublicPackageListings(): Promise<PublicTourPackage[]> {
  const items = await adminRepository.getPackages();
  return getPublicPackages(items as PublicTourPackage[]);
}

export async function getPublicPOIListings(): Promise<PublicPOI[]> {
  const items = await adminRepository.getPOIs();
  return getPublicPOIs(items as PublicPOI[]);
}

export async function getPublicVehicleListings(): Promise<PublicVehicleRental[]> {
  const items = await adminRepository.getVehicles();
  return getPublicVehicles(items as PublicVehicleRental[]);
}

export async function getPublicTourismContent() {
  const [hotels, packages, pois, vehicles] = await Promise.all([
    getPublicHotelListings(),
    getPublicPackageListings(),
    getPublicPOIListings(),
    getPublicVehicleListings(),
  ]);

  return {
    hotels,
    packages,
    pois,
    vehicles,
  };
}
