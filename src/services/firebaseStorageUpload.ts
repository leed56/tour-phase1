import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { firebaseStorage, isFirebaseConfigured } from './firebaseClient';

export type UploadFolder = 'hotels' | 'packages' | 'pois' | 'vehicles' | 'destinations' | 'general';

function safeFileName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9.\-_]+/g, '-');
}

export async function uploadAdminImageToFirebase(file: File, folder: UploadFolder = 'general'): Promise<string> {
  if (!isFirebaseConfigured) throw new Error('Firebase Storage is not configured.');

  const fileName = safeFileName(file.name || 'image.jpg');
  const imageRef = ref(firebaseStorage, `admin-uploads/${folder}/${Date.now()}-${fileName}`);
  await uploadBytes(imageRef, file);
  return getDownloadURL(imageRef);
}

export async function uploadCmsImage(file: File, folder: UploadFolder = 'general'): Promise<string | null> {
  try {
    return await uploadAdminImageToFirebase(file, folder);
  } catch (error) {
    console.error('Firebase upload failed', error);
    return null;
  }
}

export function canUseFirebaseStorage(): boolean {
  return isFirebaseConfigured;
}
