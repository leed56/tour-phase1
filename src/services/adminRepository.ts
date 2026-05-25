import { collection, doc, getDocs, orderBy, query, writeBatch } from 'firebase/firestore';
import { Hotel, TourPackage } from '../types';
import { POI } from '../data/poiData';
import { VehicleRental } from '../data/travelBusinessData';
import { adminStoreKeys, readAdminData, writeAdminData } from './adminStore';
import { firestoreDb, isFirebaseConfigured } from './firebaseClient';
import { hotels as defaultHotels, tourPackages as defaultPackages } from '../data/premiumContent';
import { premiumPOIs } from '../data/poiData';
import { vehicleRentals } from '../data/travelBusinessData';

export type AdminCollection = 'hotels' | 'packages' | 'pois' | 'vehicles';
export type AdminBackendMode = 'local-storage' | 'firebase';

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

function getRequestedAdminBackend(): AdminBackendMode {
  const requested = import.meta.env.VITE_ADMIN_BACKEND;
  if (requested === 'local-storage') return 'local-storage';
  if (requested === 'firebase') return 'firebase';
  return isFirebaseConfigured ? 'firebase' : 'local-storage';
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

class FirebaseAdminRepository implements AdminRepository {
  private async getCollection<T>(name: AdminCollection, fallback: T[]): Promise<T[]> {
    try {
      if (!isFirebaseConfigured) return fallback;

      const snapshot = await getDocs(query(collection(firestoreDb, name), orderBy('updatedAt', 'desc')));
      const items = snapshot.docs.map((entry) => {
        const data = entry.data();
        const { createdAt: _createdAt, updatedAt: _updatedAt, ...rest } = data;
        return { id: entry.id, ...rest } as T;
      });
      return items.length ? items : fallback;
    } catch (error) {
      console.error(`Failed to load ${name} from Firestore`, error);
      return fallback;
    }
  }

  private async saveCollection<T extends { id: string }>(name: AdminCollection, items: T[]): Promise<void> {
    if (!isFirebaseConfigured) throw new Error('Firebase Firestore is not configured.');

    const batch = writeBatch(firestoreDb);
    const now = new Date().toISOString();
    const itemIds = new Set(items.map((item) => item.id));
    const snapshot = await getDocs(collection(firestoreDb, name));

    snapshot.docs.forEach((entry) => {
      if (!itemIds.has(entry.id)) {
        batch.delete(doc(firestoreDb, name, entry.id));
      }
    });

    items.forEach((item) => {
      batch.set(doc(firestoreDb, name, item.id), {
        ...item,
        updatedAt: now,
      }, { merge: true });
    });

    await batch.commit();
    window.dispatchEvent(new CustomEvent('crt_admin_store_changed', { detail: { key: name } }));
  }

  async getHotels() {
    return this.getCollection<Hotel>('hotels', defaultHotels);
  }

  async saveHotels(items: Hotel[]) {
    await this.saveCollection('hotels', items);
  }

  async getPackages() {
    return this.getCollection<TourPackage>('packages', defaultPackages);
  }

  async savePackages(items: TourPackage[]) {
    await this.saveCollection('packages', items);
  }

  async getPOIs() {
    return this.getCollection<POI>('pois', premiumPOIs);
  }

  async savePOIs(items: POI[]) {
    await this.saveCollection('pois', items);
  }

  async getVehicles() {
    return this.getCollection<VehicleRental>('vehicles', vehicleRentals);
  }

  async saveVehicles(items: VehicleRental[]) {
    await this.saveCollection('vehicles', items);
  }
}

function createAdminRepository(): AdminRepository {
  return getRequestedAdminBackend() === 'firebase'
    ? new FirebaseAdminRepository()
    : new LocalStorageAdminRepository();
}

export const adminRepository: AdminRepository = createAdminRepository();

export function getAdminBackendMode() {
  return getRequestedAdminBackend();
}

export function getFutureBackendNotes() {
  return [
    'Admin automatically uses Firebase when VITE_FIREBASE_* config exists.',
    'Set VITE_ADMIN_BACKEND=local-storage only if you want browser-only CMS mode.',
    'Deleting an item in admin now removes the matching Firestore document on save.',
  ];
}
