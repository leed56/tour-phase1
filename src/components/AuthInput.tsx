interface Props {
  label: string;
  placeholder: string;
  type?: string;
}

export default function AuthInput({ label, placeholder, type = 'text' }: Props) {
  return (
    <label className="block">
      <span className="cinzel mb-2 block text-[10px] uppercase tracking-widest text-gold">
        {label}
      </span>
      <input
        type={type}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-white/10 bg-bg-card px-4 py-4 text-sm text-white outline-none placeholder:text-white/25 focus:border-gold"
      />
    </label>
  );
}
