import { useEffect, useState } from 'react';
import { Check, Languages } from 'lucide-react';
import {
  adminContentLanguages,
  getAdminContentLanguageOption,
  readAdminContentLanguage,
  saveAdminContentLanguage,
} from '../i18n/adminContentLanguages';
import { AppLanguage } from '../types';

interface Props {
  value?: AppLanguage;
  onChange?: (language: AppLanguage) => void;
  compact?: boolean;
}

export default function AdminContentLanguageSelector({ value, onChange, compact = false }: Props) {
  const [selected, setSelected] = useState<AppLanguage>(value || readAdminContentLanguage());
  const option = getAdminContentLanguageOption(selected);

  useEffect(() => {
    if (value) setSelected(value);
  }, [value]);

  const chooseLanguage = (language: AppLanguage) => {
    setSelected(language);
    saveAdminContentLanguage(language);
    onChange?.(language);
  };

  return (
    <div className="luxury-card rounded-[1.6rem] p-4">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/15 text-gold">
          <Languages size={18} />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Content language</p>
          <p className="text-xs text-white/45">Editing: {option.nativeName} · {option.marketHint}</p>
        </div>
      </div>

      <div className={compact ? 'flex flex-wrap gap-2' : 'grid gap-2 sm:grid-cols-2 lg:grid-cols-3'}>
        {adminContentLanguages.map((language) => {
          const active = language.code === selected;
          return (
            <button
              key={language.code}
              type="button"
              onClick={() => chooseLanguage(language.code)}
              className={`flex items-center justify-between gap-3 rounded-2xl border px-3 py-2 text-left transition ${
                active
                  ? 'border-gold/60 bg-gold/10 text-white'
                  : 'border-white/10 bg-white/5 text-white/65 hover:border-gold/30'
              }`}
              dir={language.direction}
            >
              <span>
                <span className="block text-sm font-semibold">{language.nativeName}</span>
                {!compact && <span className="block text-[10px] uppercase tracking-widest text-white/35">{language.englishName}</span>}
              </span>
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${active ? 'bg-gold text-black' : 'bg-white/10 text-white/30'}`}>
                {active ? <Check size={14} /> : <span className="text-[9px] font-bold">{language.code.toUpperCase()}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
