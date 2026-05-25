import { addDoc, collection, deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CmsCollection, CmsRecord } from './cmsCollections';
import { firestoreDb, isFirebaseConfigured } from './firebaseClient';

// Replace demo local auth later with Firebase Auth rules.
// For now, managers can safely fallback to localStorage if Firebase is unavailable.

export async function createCmsRecord(collectionName: CmsCollection, data: CmsRecord): Promise<string | null> {
  if (!isFirebaseConfigured) return null;

  const created = await addDoc(collection(firestoreDb, collectionName), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return created.id;
}

export async function updateCmsRecord(collectionName: CmsCollection, id: string, data: CmsRecord): Promise<void> {
  if (!isFirebaseConfigured) return;

  await setDoc(doc(firestoreDb, collectionName, id), {
    ...data,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

export async function deleteCmsRecord(collectionName: CmsCollection, id: string): Promise<void> {
  if (!isFirebaseConfigured) return;

  await deleteDoc(doc(firestoreDb, collectionName, id));
}
