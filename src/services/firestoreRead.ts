import { collection, getDocs } from 'firebase/firestore';
import { CmsCollection, CmsRecord } from './cmsCollections';
import { firestoreDb, isFirebaseConfigured } from './firebaseClient';

// Firebase live mode read helper.
// Admin managers should keep localStorage/default data as fallback when this returns an empty array or throws.
export async function listCmsRecords(collectionName: CmsCollection): Promise<CmsRecord[]> {
  if (!isFirebaseConfigured) return [];

  const snapshot = await getDocs(collection(firestoreDb, collectionName));

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}
