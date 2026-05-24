import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { getFirebaseStorage } from './firebase';

export type ImageUploadFolder = 'hotels' | 'packages' | 'pois' | 'vehicles' | 'general';
export type ImageStorageBackend = 'local-preview' | 'firebase' | 'supabase';

export interface ImageUploadResult {
  url: string;
  storagePath?: string;
  backend: ImageStorageBackend;
}

export interface ImageStorageAdapter {
  uploadImage(file: File, folder: ImageUploadFolder): Promise<ImageUploadResult>;
}

function cleanFileName(fileName: string) {
  return fileName
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function buildStoragePath(file: File, folder: ImageUploadFolder) {
  const safeName = cleanFileName(file.name || 'image');
  return `${folder}/${Date.now()}-${safeName}`;
}

class LocalPreviewImageStorageAdapter implements ImageStorageAdapter {
  uploadImage(file: File, folder: ImageUploadFolder): Promise<ImageUploadResult> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Unable to read image file.'));
      reader.onload = () => {
        const url = String(reader.result || '');
        resolve({
          url,
          storagePath: buildStoragePath(file, folder),
          backend: 'local-preview',
        });
      };
      reader.readAsDataURL(file);
    });
  }
}

class FirebaseImageStorageAdapter implements ImageStorageAdapter {
  async uploadImage(file: File, folder: ImageUploadFolder): Promise<ImageUploadResult> {
    const storage = getFirebaseStorage();
    if (!storage) throw new Error('Firebase Storage is not configured.');

    const storagePath = buildStoragePath(file, folder);
    const imageRef = ref(storage, storagePath);
    await uploadBytes(imageRef, file, {
      contentType: file.type || 'image/jpeg',
    });
    const url = await getDownloadURL(imageRef);
    return {
      url,
      storagePath,
      backend: 'firebase',
    };
  }
}

function getRequestedStorageBackend(): ImageStorageBackend {
  const backend = import.meta.env.VITE_IMAGE_STORAGE_BACKEND;
  if (backend === 'firebase') return 'firebase';
  if (backend === 'supabase') return 'supabase';
  return 'local-preview';
}

function createImageStorageAdapter(): ImageStorageAdapter {
  const backend = getRequestedStorageBackend();
  if (backend === 'firebase') return new FirebaseImageStorageAdapter();
  return new LocalPreviewImageStorageAdapter();
}

export const imageStorage: ImageStorageAdapter = createImageStorageAdapter();

export function getImageStorageMode() {
  return getRequestedStorageBackend();
}

export function getImageStorageProductionNotes() {
  return [
    'Default mode is local-preview so development works without Firebase Storage rules.',
    'Set VITE_IMAGE_STORAGE_BACKEND=firebase to upload images to Firebase Storage.',
    'For production, save only the public CDN URL and storage path in the admin repository.',
  ];
}
