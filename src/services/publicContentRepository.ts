import { Hotel, TourPackage } from '../types';
import { POI } from '../data/poiData';
import { VehicleRental } from '../data/travelBusinessData';
import { getAdminBackendMode, adminRepository } from './adminRepository';
import { getPublishedFirebaseItems } from './firebasePublicContent';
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

function shouldUseFirebasePublicReads() {
  return getAdminBackendMode() === 'firebase';
}

export async function getPublicHotelListings(): Promise<PublicHotel[]> {
  if (shouldUseFirebasePublicReads()) {
    const firebaseItems = await getPublishedFirebaseItems<Hotel>('hotels');
    if (firebaseItems.length) return getPublicHotels(firebaseItems as PublicHotel[]);
  }

  const items = await adminRepository.getHotels();
  return getPublicHotels(items as PublicHotel[]);
}

export async function getPublicPackageListings(): Promise<PublicTourPackage[]> {
  if (shouldUseFirebasePublicReads()) {
    const firebaseItems = await getPublishedFirebaseItems<TourPackage>('packages');
    if (firebaseItems.length) return getPublicPackages(firebaseItems as PublicTourPackage[]);
  }

  const items = await adminRepository.getPackages();
  return getPublicPackages(items as PublicTourPackage[]);
}

export async function getPublicPOIListings(): Promise<PublicPOI[]> {
  if (shouldUseFirebasePublicReads()) {
    const firebaseItems = await getPublishedFirebaseItems<POI>('pois');
    if (firebaseItems.length) return getPublicPOIs(firebaseItems as PublicPOI[]);
  }

  const items = await adminRepository.getPOIs();
  return getPublicPOIs(items as PublicPOI[]);
}

export async function getPublicVehicleListings(): Promise<PublicVehicleRental[]> {
  if (shouldUseFirebasePublicReads()) {
    const firebaseItems = await getPublishedFirebaseItems<VehicleRental>('vehicles');
    if (firebaseItems.length) return getPublicVehicles(firebaseItems as PublicVehicleRental[]);
  }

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
