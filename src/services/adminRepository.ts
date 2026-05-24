import { Hotel, TourPackage } from '../types';
import { POI } from '../data/poiData';
import { VehicleRental } from '../data/travelBusinessData';
import { adminStoreKeys, readAdminData, writeAdminData } from './adminStore';
import { hotels as defaultHotels, tourPackages as defaultPackages } from '../data/premiumContent';
import { premiumPOIs } from '../data/poiData';
import { vehicleRentals } from '../data/travelBusinessData';

export type AdminCollection = 'hotels' | 'packages' | 'pois' | 'vehicles';

export interface AdminRepository {
  getHotels(): Promise<Hotel[]>;
  saveHotels(items: Hotel[]): Promise<void>;
  getPackages(): Promise<TourPackage[]>;
  savePackages(items: TourPackage[]): Promise<void>;
  getPOIs(): Promise<POI[]>;
  savePOIs(items: POI[]): Promise<void>;
  getVehicles(): Promise<VehicleRental[]>;
  saveVehicles(items: VehicleRental[]): Promise<void>;
}

class LocalStorageAdminRepository implements AdminRepository {
  async getHotels() {
    return readAdminData(adminStoreKeys.hotels, defaultHotels);
  }

  async saveHotels(items: Hotel[]) {
    writeAdminData(adminStoreKeys.hotels, items);
  }

  async getPackages() {
    return readAdminData(adminStoreKeys.packages, defaultPackages);
  }

  async savePackages(items: TourPackage[]) {
    writeAdminData(adminStoreKeys.packages, items);
  }

  async getPOIs() {
    return readAdminData(adminStoreKeys.pois, premiumPOIs);
  }

  async savePOIs(items: POI[]) {
    writeAdminData(adminStoreKeys.pois, items);
  }

  async getVehicles() {
    return readAdminData(adminStoreKeys.vehicles, vehicleRentals);
  }

  async saveVehicles(items: VehicleRental[]) {
    writeAdminData(adminStoreKeys.vehicles, items);
  }
}

export const adminRepository: AdminRepository = new LocalStorageAdminRepository();

export function getAdminBackendMode() {
  return 'local-storage';
}

export function getFutureBackendNotes() {
  return [
    'Replace LocalStorageAdminRepository with FirebaseAdminRepository or SupabaseAdminRepository.',
    'Keep manager components unchanged by preserving the AdminRepository method names.',
    'Move image data URLs to cloud storage before production because localStorage is not suitable for large image libraries.',
  ];
}
