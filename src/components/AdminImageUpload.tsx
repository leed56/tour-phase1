import { useEffect, useState } from 'react';
import { imageStorage, ImageUploadFolder, getImageStorageMode } from '../services/imageStorage';

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
  folder?: ImageUploadFolder;
}

export default function AdminImageUpload({ label, value, onChange, folder = 'general' }: Props) {
  const [preview, setPreview] = useState(value);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [uploadMessage, setUploadMessage] = useState('');
  const storageMode = getImageStorageMode();

  useEffect(() => {
    setPreview(value);
  }, [value]);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setIsUploading(true);
    setError('');
    setUploadMessage(storageMode === 'firebase' ? 'Uploading to Firebase Storage...' : 'Creating local preview...');
    try {
      const result = await imageStorage.uploadImage(file, folder);
      setPreview(result.url);
      onChange(result.url);
      setUploadMessage(result.backend === 'firebase' ? 'Firebase image URL saved to this form.' : 'Local preview ready. Use Firebase mode for permanent uploads.');
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Image upload failed.');
      setUploadMessage('');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-widest text-gold">{label}</p>
        <div className="flex gap-2">
          <span className="rounded-full bg-white/5 px-2 py-1 text-[10px] uppercase tracking-widest text-white/40">{folder}</span>
          <span className="rounded-full bg-gold/10 px-2 py-1 text-[10px] uppercase tracking-widest text-gold">{storageMode}</span>
        </div>
      </div>
      {preview && <img src={preview} alt="Preview" className="mb-3 h-32 w-full rounded-xl object-cover" />}
      <input
        type="file"
        accept="image/*"
        disabled={isUploading}
        onChange={(event) => { void handleFile(event.target.files?.[0]); }}
        className="w-full text-xs text-white/60 file:mr-3 file:rounded-xl file:border-0 file:bg-gold file:px-3 file:py-2 file:text-xs file:font-bold file:text-black disabled:opacity-50"
      />
      {uploadMessage && <p className="mt-2 text-xs text-gold">{uploadMessage}</p>}
      {isUploading && <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full w-2/3 animate-pulse rounded-full bg-gold" /></div>}
      {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
      <input
        value={value}
        onChange={(event) => { setPreview(event.target.value); setUploadMessage('Manual image URL set.'); onChange(event.target.value); }}
        placeholder="Or paste image URL"
        className="mt-3 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-xs text-white outline-none"
      />
    </div>
  );
}
