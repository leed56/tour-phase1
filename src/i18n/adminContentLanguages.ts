import { AppLanguage } from '../types';

export type AdminContentLanguageOption = {
  code: AppLanguage;
  englishName: string;
  nativeName: string;
  direction: 'ltr' | 'rtl';
  marketHint: string;
};

export const adminContentLanguages: AdminContentLanguageOption[] = [
  { code: 'en', englishName: 'English', nativeName: 'English', direction: 'ltr', marketHint: 'Global default content' },
  { code: 'ar', englishName: 'Arabic', nativeName: 'العربية', direction: 'rtl', marketHint: 'Middle East travellers' },
  { code: 'zh', englishName: 'Chinese', nativeName: '中文', direction: 'ltr', marketHint: 'Chinese travellers' },
  { code: 'ru', englishName: 'Russian', nativeName: 'Русский', direction: 'ltr', marketHint: 'Russian-speaking travellers' },
  { code: 'ja', englishName: 'Japanese', nativeName: '日本語', direction: 'ltr', marketHint: 'Japanese travellers' },
  { code: 'fr', englishName: 'French', nativeName: 'Français', direction: 'ltr', marketHint: 'French-speaking travellers' },
  { code: 'pl', englishName: 'Polish', nativeName: 'Polski', direction: 'ltr', marketHint: 'Polish travellers' },
  { code: 'ta', englishName: 'Tamil', nativeName: 'தமிழ்', direction: 'ltr', marketHint: 'Tamil-speaking travellers' },
  { code: 'si', englishName: 'Sinhala', nativeName: 'සිංහල', direction: 'ltr', marketHint: 'Sri Lankan local travellers' },
  { code: 'de', englishName: 'German', nativeName: 'Deutsch', direction: 'ltr', marketHint: 'German-speaking travellers' },
  { code: 'nl', englishName: 'Dutch', nativeName: 'Nederlands', direction: 'ltr', marketHint: 'Dutch travellers' },
  { code: 'it', englishName: 'Italian', nativeName: 'Italiano', direction: 'ltr', marketHint: 'Italian travellers' },
  { code: 'hi', englishName: 'Hindi', nativeName: 'हिन्दी', direction: 'ltr', marketHint: 'Indian travellers' },
];

export const ADMIN_CONTENT_LANGUAGE_KEY = 'crt_admin_content_language';

export function getAdminContentLanguageOption(language: AppLanguage): AdminContentLanguageOption {
  return adminContentLanguages.find((item) => item.code === language) || adminContentLanguages[0];
}

export function readAdminContentLanguage(): AppLanguage {
  try {
    const saved = localStorage.getItem(ADMIN_CONTENT_LANGUAGE_KEY) as AppLanguage | null;
    return adminContentLanguages.some((item) => item.code === saved) ? saved as AppLanguage : 'en';
  } catch {
    return 'en';
  }
}

export function saveAdminContentLanguage(language: AppLanguage): void {
  localStorage.setItem(ADMIN_CONTENT_LANGUAGE_KEY, language);
}

export function isRightToLeftContent(language: AppLanguage): boolean {
  return getAdminContentLanguageOption(language).direction === 'rtl';
}

export function getAdminLanguageProgressLabel(completedPercent: number): string {
  if (completedPercent >= 100) return 'Complete';
  if (completedPercent >= 60) return 'Good coverage';
  if (completedPercent > 0) return 'Partial';
  return 'Missing';
}
