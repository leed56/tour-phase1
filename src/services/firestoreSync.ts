import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { firestoreDb, isFirebaseConfigured } from './firebaseClient';
import type { CmsCollection } from './cmsCollections';
import type { PublicInventoryCollection } from './firebaseCollections';

export type FirestoreUnsubscribe = () => void;
export type FirestoreSyncStatus = 'firebase' | 'fallback';

export interface FirestoreSyncPayload<T> {
  items: T[];
  status: FirestoreSyncStatus;
}

export function subscribeCmsRecords<T extends { id?: string }>(
  collectionName: CmsCollection,
  onChange: (payload: FirestoreSyncPayload<T>) => void,
  onError?: (error: Error) => void,
): FirestoreUnsubscribe {
  if (!isFirebaseConfigured) {
    onChange({ items: [], status: 'fallback' });
    return () => undefined;
  }

  const recordsQuery = query(collection(firestoreDb, collectionName), orderBy('updatedAt', 'desc'));

  return onSnapshot(
    recordsQuery,
    (snapshot) => {
      const items = snapshot.docs.map((entry) => ({
        id: entry.id,
        ...entry.data(),
      } as T));
      onChange({ items, status: 'firebase' });
    },
    (error) => {
      console.error(`Realtime sync failed for ${collectionName}`, error);
      onError?.(error instanceof Error ? error : new Error(String(error)));
      onChange({ items: [], status: 'fallback' });
    },
  );
}

export function subscribePublishedInventory<T extends { id?: string }>(
  collectionName: PublicInventoryCollection,
  onChange: (payload: FirestoreSyncPayload<T>) => void,
  onError?: (error: Error) => void,
): FirestoreUnsubscribe {
  if (!isFirebaseConfigured) {
    onChange({ items: [], status: 'fallback' });
    return () => undefined;
  }

  const recordsQuery = query(
    collection(firestoreDb, collectionName),
    where('status', '==', 'published'),
    orderBy('updatedAt', 'desc'),
  );

  return onSnapshot(
    recordsQuery,
    (snapshot) => {
      const items = snapshot.docs.map((entry) => ({
        id: entry.id,
        ...entry.data(),
      } as T));
      onChange({ items, status: 'firebase' });
    },
    (error) => {
      console.error(`Published realtime sync failed for ${collectionName}`, error);
      onError?.(error instanceof Error ? error : new Error(String(error)));
      onChange({ items: [], status: 'fallback' });
    },
  );
}
