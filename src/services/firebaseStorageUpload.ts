import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { getFirebaseStorage } from './firebase';

export type UploadFolder = 'hotels' | 'packages' | 'pois' | 'vehicles' | 'destinations' | 'general';

function safeFileName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9.\-_]+/g, '-');
}

export async function uploadAdminImageToFirebase(file: File, folder: UploadFolder = 'general'): Promise<string> {
  const storage = getFirebaseStorage();
  if (!storage) throw new Error('Firebase Storage is not configured.');

  const fileName = safeFileName(file.name || 'image.jpg');
  const imageRef = ref(storage, `admin-uploads/${folder}/${Date.now()}-${fileName}`);
  await uploadBytes(imageRef, file);
  return getDownloadURL(imageRef);
}

export function canUseFirebaseStorage(): boolean {
  return Boolean(getFirebaseStorage());
}
