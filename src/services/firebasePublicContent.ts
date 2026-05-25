import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import { firestoreDb, isFirebaseConfigured } from './firebaseClient';
import type { PublicInventoryCollection } from './firebaseCollections';

export async function getPublishedFirebaseItems<T>(collectionName: PublicInventoryCollection): Promise<T[]> {
  if (!isFirebaseConfigured) return [];

  const snapshot = await getDocs(query(
    collection(firestoreDb, collectionName),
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
