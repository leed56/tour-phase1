import { useEffect, useState } from 'react';
import { imageStorage, ImageUploadFolder } from '../services/imageStorage';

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

  useEffect(() => {
    setPreview(value);
  }, [value]);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setIsUploading(true);
    setError('');
    try {
      const result = await imageStorage.uploadImage(file, folder);
      setPreview(result.url);
      onChange(result.url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Image upload failed.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-widest text-gold">{label}</p>
        <span className="rounded-full bg-white/5 px-2 py-1 text-[10px] uppercase tracking-widest text-white/40">{folder}</span>
      </div>
      {preview && <img src={preview} alt="Preview" className="mb-3 h-32 w-full rounded-xl object-cover" />}
      <input
        type="file"
        accept="image/*"
        disabled={isUploading}
        onChange={(event) => { void handleFile(event.target.files?.[0]); }}
        className="w-full text-xs text-white/60 file:mr-3 file:rounded-xl file:border-0 file:bg-gold file:px-3 file:py-2 file:text-xs file:font-bold file:text-black disabled:opacity-50"
      />
      {isUploading && <p className="mt-2 text-xs text-gold">Uploading preview...</p>}
      {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
      <input
        value={value}
        onChange={(event) => { setPreview(event.target.value); onChange(event.target.value); }}
        placeholder="Or paste image URL"
        className="mt-3 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-xs text-white outline-none"
      />
    </div>
  );
}
