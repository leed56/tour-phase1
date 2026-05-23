import { useState } from 'react';

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export default function AdminImageUpload({ label, value, onChange }: Props) {
  const [preview, setPreview] = useState(value);

  const handleFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      setPreview(result);
      onChange(result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <p className="mb-3 text-xs uppercase tracking-widest text-gold">{label}</p>
      {preview && <img src={preview} alt="Preview" className="mb-3 h-32 w-full rounded-xl object-cover" />}
      <input
        type="file"
        accept="image/*"
        onChange={(event) => handleFile(event.target.files?.[0])}
        className="w-full text-xs text-white/60 file:mr-3 file:rounded-xl file:border-0 file:bg-gold file:px-3 file:py-2 file:text-xs file:font-bold file:text-black"
      />
      <input
        value={value}
        onChange={(event) => { setPreview(event.target.value); onChange(event.target.value); }}
        placeholder="Or paste image URL"
        className="mt-3 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-xs text-white outline-none"
      />
    </div>
  );
}
