export type ImageUploadFolder = 'hotels' | 'packages' | 'pois' | 'vehicles' | 'general';

export interface ImageUploadResult {
  url: string;
  storagePath?: string;
  backend: 'local-preview' | 'firebase' | 'supabase';
}

export interface ImageStorageAdapter {
  uploadImage(file: File, folder: ImageUploadFolder): Promise<ImageUploadResult>;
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
          storagePath: `${folder}/${Date.now()}-${file.name}`,
          backend: 'local-preview',
        });
      };
      reader.readAsDataURL(file);
    });
  }
}

export const imageStorage: ImageStorageAdapter = new LocalPreviewImageStorageAdapter();

export function getImageStorageMode() {
  return 'local-preview';
}

export function getImageStorageProductionNotes() {
  return [
    'Local preview stores images as base64 data URLs and is suitable only for MVP/demo usage.',
    'For production, replace LocalPreviewImageStorageAdapter with Firebase Storage or Supabase Storage.',
    'After upload, save only the public CDN URL and storage path in the admin repository.',
  ];
}
