import type { AppLanguage } from './types';

const languages: { code: AppLanguage; name: string; nativeName: string; badge: string }[] = [
  { code: 'en', name: 'English', nativeName: 'English', badge: 'EN' },
  { code: 'si', name: 'Sinhala', nativeName: 'Sinhala', badge: 'SI' },
  { code: 'ta', name: 'Tamil', nativeName: 'Tamil', badge: 'TA' },
  { code: 'ar', name: 'Arabic', nativeName: 'Arabic', badge: 'AR' },
  { code: 'zh', name: 'Chinese', nativeName: 'Chinese', badge: 'ZH' },
  { code: 'ru', name: 'Russian', nativeName: 'Russian', badge: 'RU' },
  { code: 'ja', name: 'Japanese', nativeName: 'Japanese', badge: 'JA' },
  { code: 'fr', name: 'French', nativeName: 'Francais', badge: 'FR' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', badge: 'DE' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', badge: 'IT' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', badge: 'NL' },
  { code: 'hi', name: 'Hindi', nativeName: 'Hindi', badge: 'HI' },
];

export default function LanguageScreen({ selectedLanguage, onSelect }: { selectedLanguage: AppLanguage; onSelect: (language: AppLanguage) => void }) {
  return (
    <div className="h-full w-full bg-bg-deep overflow-y-auto px-6 pt-12 pb-16">
      <div className="text-center mb-8">
        <p className="cinzel text-gold text-[10px] tracking-[0.3em] uppercase mb-3">Choose Language</p>
        <h1 className="serif-heading text-white text-4xl font-bold leading-tight">Select your<br/>travel language</h1>
        <p className="text-white/40 text-sm leading-6 mt-4">Personalize your Sri Lanka journey in one of 12 languages.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {languages.map((language) => (
          <button
            key={language.code}
            onClick={() => onSelect(language.code)}
            className={`rounded-3xl p-4 border text-left transition-all ${selectedLanguage === language.code ? 'bg-gold text-bg-deep border-gold' : 'bg-bg-card text-white border-white/5 hover:border-gold/40'}`}
          >
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center font-bold mb-3">{language.badge}</div>
            <div className="font-bold text-sm">{language.nativeName}</div>
            <div className={`text-[10px] uppercase tracking-widest mt-1 ${selectedLanguage === language.code ? 'text-bg-deep/60' : 'text-white/35'}`}>{language.name}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
