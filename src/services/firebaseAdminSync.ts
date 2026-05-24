import { doc, writeBatch } from 'firebase/firestore';
import { getFirebaseDb } from './firebase';
import type { PublicInventoryCollection } from './firebaseCollections';

export async function syncInventoryToFirebase<T extends { id: string }>(collectionName: PublicInventoryCollection, items: T[]): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error('Firebase Firestore is not configured.');

  const batch = writeBatch(db);
  const now = new Date().toISOString();

  items.forEach((item) => {
    batch.set(doc(db, collectionName, item.id), {
      ...item,
      updatedAt: now,
    }, { merge: true });
  });

  await batch.commit();
}
