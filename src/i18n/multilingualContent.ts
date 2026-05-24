import { AppLanguage } from '../types';

export type MultilingualText = Partial<Record<AppLanguage, string>>;

export type MultilingualStringArray = Partial<Record<AppLanguage, string[]>>;

export interface MultilingualContentBlock {
  title?: MultilingualText;
  subtitle?: MultilingualText;
  description?: MultilingualText;
  highlights?: MultilingualStringArray;
  amenities?: MultilingualStringArray;
  itinerary?: MultilingualStringArray;
  inclusions?: MultilingualStringArray;
  exclusions?: MultilingualStringArray;
  luxuryTag?: MultilingualText;
}

export const defaultContentLanguage: AppLanguage = 'en';

export function createEmptyMultilingualText(defaultValue = ''): MultilingualText {
  return defaultValue ? { en: defaultValue } : {};
}

export function getLocalizedText(value: MultilingualText | undefined, language: AppLanguage, fallback = ''): string {
  if (!value) return fallback;
  return value[language] || value[defaultContentLanguage] || fallback;
}

export function setLocalizedText(value: MultilingualText | undefined, language: AppLanguage, text: string): MultilingualText {
  return {
    ...(value || {}),
    [language]: text,
  };
}

export function getLocalizedList(value: MultilingualStringArray | undefined, language: AppLanguage, fallback: string[] = []): string[] {
  if (!value) return fallback;
  return value[language] || value[defaultContentLanguage] || fallback;
}

export function setLocalizedList(value: MultilingualStringArray | undefined, language: AppLanguage, list: string[]): MultilingualStringArray {
  return {
    ...(value || {}),
    [language]: list,
  };
}

export function getTranslationCompletion(value: MultilingualText | undefined, languages: AppLanguage[]): number {
  if (!value || languages.length === 0) return 0;
  const completed = languages.filter((language) => Boolean(value[language]?.trim())).length;
  return Math.round((completed / languages.length) * 100);
}
