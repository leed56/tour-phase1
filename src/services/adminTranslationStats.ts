import { AppLanguage, MultilingualStringArray, MultilingualText } from '../types';
import { adminContentLanguages, getAdminLanguageProgressLabel } from '../i18n/adminContentLanguages';

type TranslatableValue = MultilingualText | MultilingualStringArray | undefined;

export type TranslationFieldMap = Record<string, TranslatableValue>;

export type TranslationReadiness = {
  language: AppLanguage;
  nativeName: string;
  englishName: string;
  completedFields: number;
  totalFields: number;
  percent: number;
  label: string;
};

export type ItemTranslationSummary = {
  totalLanguages: number;
  completedLanguages: number;
  averagePercent: number;
  readiness: TranslationReadiness[];
};

function hasLanguageValue(value: TranslatableValue, language: AppLanguage): boolean {
  if (!value) return false;
  const languageValue = value[language];
  if (Array.isArray(languageValue)) return languageValue.some((item) => item.trim().length > 0);
  return typeof languageValue === 'string' && languageValue.trim().length > 0;
}

export function getItemTranslationReadiness(fields: TranslationFieldMap, languages: AppLanguage[] = adminContentLanguages.map((item) => item.code)): ItemTranslationSummary {
  const fieldEntries = Object.entries(fields).filter(([, value]) => Boolean(value));
  const totalFields = fieldEntries.length;

  const readiness = languages.map((language) => {
    const option = adminContentLanguages.find((item) => item.code === language);
    const completedFields = fieldEntries.filter(([, value]) => hasLanguageValue(value, language)).length;
    const percent = totalFields === 0 ? 0 : Math.round((completedFields / totalFields) * 100);

    return {
      language,
      nativeName: option?.nativeName || language,
      englishName: option?.englishName || language,
      completedFields,
      totalFields,
      percent,
      label: getAdminLanguageProgressLabel(percent),
    };
  });

  const completedLanguages = readiness.filter((item) => item.percent >= 100).length;
  const averagePercent = readiness.length === 0 ? 0 : Math.round(readiness.reduce((sum, item) => sum + item.percent, 0) / readiness.length);

  return {
    totalLanguages: readiness.length,
    completedLanguages,
    averagePercent,
    readiness,
  };
}

export function getPrimaryTranslationStatus(fields: TranslationFieldMap): { percent: number; label: string } {
  const summary = getItemTranslationReadiness(fields);
  return {
    percent: summary.averagePercent,
    label: getAdminLanguageProgressLabel(summary.averagePercent),
  };
}

export function getMissingLanguages(fields: TranslationFieldMap): TranslationReadiness[] {
  return getItemTranslationReadiness(fields).readiness.filter((item) => item.percent === 0);
}

export function getPartialLanguages(fields: TranslationFieldMap): TranslationReadiness[] {
  return getItemTranslationReadiness(fields).readiness.filter((item) => item.percent > 0 && item.percent < 100);
}
