import { Check } from 'lucide-react';
import { supportedLanguages } from '../i18n/languages';
import { TranslationKey } from '../i18n/translations';
import { AppLanguage, FavoriteItem } from '../types';

interface Props {
  favorites: FavoriteItem[];
  language: AppLanguage;
  onLanguageChange: (language: AppLanguage) => void;
  t: (key: TranslationKey) => string;
}

export default function ProfileScreen({ favorites, language, onLanguageChange, t }: Props) {
  const destinations = favorites.filter((item) => item.type === 'destination').length;
  const hotels = favorites.filter((item) => item.type === 'hotel').length;
  const packages = favorites.filter((item) => item.type === 'package').length;

  return (
    <div className="no-scrollbar h-full overflow-y-auto px-6 pt-14 pb-32">
      <div className="luxury-card luxury-border gold-luxury-glow rounded-[2rem] p-6">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-4xl">
          🦁
        </div>
        <p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">{t('profile.kicker')}</p>
        <h1 className="serif-heading mt-3 text-4xl font-bold text-white">{t('profile.title')}</h1>
        <p className="mt-4 text-sm leading-7 text-white/60">
          {t('profile.subtitle')}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <Stat label={t('profile.places')} value={destinations} />
        <Stat label={t('profile.hotels')} value={hotels} />
        <Stat label={t('profile.trips')} value={packages} />
      </div>

      <div className="luxury-card mt-6 rounded-[2rem] p-5">
        <h2 className="serif-heading text-2xl font-bold text-white">{t('profile.languageTitle')}</h2>
        <p className="mt-2 text-sm leading-6 text-white/50">{t('profile.languageSubtitle')}</p>
        <div className="mt-4 grid gap-2">
          {supportedLanguages.map((item) => {
            const active = item.code === language;
            return (
              <button
                key={item.code}
                onClick={() => onLanguageChange(item.code)}
                className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${active ? 'border-gold/50 bg-gold/10' : 'border-white/10 bg-white/5 hover:border-gold/30'}`}
              >
                <div>
                  <p className="font-semibold text-white">{item.nativeName}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-widest text-white/40">{item.englishName}</p>
                </div>
                <div className={`flex h-8 w-8 items-center justify-center rounded-full ${active ? 'bg-gold text-black' : 'bg-white/10 text-white/30'}`}>
                  {active ? <Check size={15} /> : <span className="text-[10px] font-bold">{item.code.toUpperCase()}</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="luxury-card mt-6 rounded-[2rem] p-5">
        <h2 className="serif-heading text-2xl font-bold text-white">{t('profile.savedCollection')}</h2>
        {favorites.length === 0 ? (
          <p className="mt-4 text-sm leading-7 text-white/55">
            {t('profile.emptySaved')}
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {favorites.map((item) => (
              <div key={`${item.type}-${item.id}`} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/75">
                {item.type.toUpperCase()} · {item.id}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="luxury-card rounded-2xl p-4 text-center">
      <p className="text-2xl font-bold text-gold">{value}</p>
      <p className="mt-1 text-[10px] uppercase tracking-widest text-white/45">{label}</p>
    </div>
  );
}
