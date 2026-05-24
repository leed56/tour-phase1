import { AppLanguage } from '../types';

export type LanguageOption = {
  code: AppLanguage;
  englishName: string;
  nativeName: string;
  direction: 'ltr' | 'rtl';
};

export const LANGUAGE_STORAGE_KEY = 'crt_selected_language';

export const supportedLanguages: LanguageOption[] = [
  { code: 'ar', englishName: 'Arabic', nativeName: 'العربية', direction: 'rtl' },
  { code: 'zh', englishName: 'Chinese', nativeName: '中文', direction: 'ltr' },
  { code: 'ru', englishName: 'Russian', nativeName: 'Русский', direction: 'ltr' },
  { code: 'ja', englishName: 'Japanese', nativeName: '日本語', direction: 'ltr' },
  { code: 'fr', englishName: 'French', nativeName: 'Français', direction: 'ltr' },
  { code: 'pl', englishName: 'Polish', nativeName: 'Polski', direction: 'ltr' },
  { code: 'en', englishName: 'English', nativeName: 'English', direction: 'ltr' },
  { code: 'ta', englishName: 'Tamil', nativeName: 'தமிழ்', direction: 'ltr' },
  { code: 'si', englishName: 'Sinhala', nativeName: 'සිංහල', direction: 'ltr' },
  { code: 'de', englishName: 'German', nativeName: 'Deutsch', direction: 'ltr' },
  { code: 'nl', englishName: 'Dutch', nativeName: 'Nederlands', direction: 'ltr' },
  { code: 'it', englishName: 'Italian', nativeName: 'Italiano', direction: 'ltr' },
  { code: 'hi', englishName: 'Hindi', nativeName: 'हिन्दी', direction: 'ltr' },
];

export function getLanguageOption(code: AppLanguage) {
  return supportedLanguages.find((language) => language.code === code) || supportedLanguages.find((language) => language.code === 'en')!;
}

export function isAppLanguage(value: string | null): value is AppLanguage {
  return supportedLanguages.some((language) => language.code === value);
}
