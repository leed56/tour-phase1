import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import { getFirebaseDb } from './firebase';
import type { PublicInventoryCollection } from './firebaseCollections';

export async function getPublishedFirebaseItems<T>(collectionName: PublicInventoryCollection): Promise<T[]> {
  const db = getFirebaseDb();
  if (!db) return [];

  const snapshot = await getDocs(query(
    collection(db, collectionName),
    where('status', '==', 'published'),
    orderBy('updatedAt', 'desc'),
  ));

  return snapshot.docs.map((entry) => ({
    id: entry.id,
    ...entry.data(),
  } as T));
}

export async function getFeaturedFirebaseItems<T>(collectionName: PublicInventoryCollection, limitCount = 6): Promise<T[]> {
  const items = await getPublishedFirebaseItems<T & { featured?: boolean }>(collectionName);
  return items.filter((item) => item.featured).slice(0, limitCount) as T[];
}
