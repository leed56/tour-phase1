import { AppLanguage, MultilingualStringArray, MultilingualText, PublishStatus } from '../types';
import { getPublishStats } from './adminPublish';
import { getItemTranslationReadiness, TranslationFieldMap } from './adminTranslationStats';

type DashboardItem = {
  id: string;
  status?: PublishStatus;
  featured?: boolean;
  translations?: Record<string, MultilingualText | MultilingualStringArray | undefined>;
};

export type AdminCollectionSummary = {
  label: string;
  total: number;
  draft: number;
  published: number;
  hidden: number;
  featured: number;
  averageTranslationPercent: number;
  completedLanguagesAverage: number;
};

export type AdminDashboardSummary = {
  totalItems: number;
  totalPublished: number;
  totalDraft: number;
  totalHidden: number;
  totalFeatured: number;
  averageTranslationPercent: number;
  collections: AdminCollectionSummary[];
};

function getTranslationAverage(items: DashboardItem[], languages?: AppLanguage[]) {
  if (items.length === 0) {
    return {
      averageTranslationPercent: 0,
      completedLanguagesAverage: 0,
    };
  }

  const summaries = items.map((item) => getItemTranslationReadiness((item.translations || {}) as TranslationFieldMap, languages));
  const averageTranslationPercent = Math.round(summaries.reduce((sum, item) => sum + item.averagePercent, 0) / summaries.length);
  const completedLanguagesAverage = Math.round(summaries.reduce((sum, item) => sum + item.completedLanguages, 0) / summaries.length);

  return {
    averageTranslationPercent,
    completedLanguagesAverage,
  };
}

export function getAdminCollectionSummary(label: string, items: DashboardItem[], languages?: AppLanguage[]): AdminCollectionSummary {
  const publish = getPublishStats(items);
  const translation = getTranslationAverage(items, languages);

  return {
    label,
    total: publish.total,
    draft: publish.draft,
    published: publish.published,
    hidden: publish.hidden,
    featured: publish.featured,
    averageTranslationPercent: translation.averageTranslationPercent,
    completedLanguagesAverage: translation.completedLanguagesAverage,
  };
}

export function getAdminDashboardSummary(collections: Record<string, DashboardItem[]>, languages?: AppLanguage[]): AdminDashboardSummary {
  const collectionSummaries = Object.entries(collections).map(([label, items]) => getAdminCollectionSummary(label, items, languages));
  const totalItems = collectionSummaries.reduce((sum, item) => sum + item.total, 0);
  const totalPublished = collectionSummaries.reduce((sum, item) => sum + item.published, 0);
  const totalDraft = collectionSummaries.reduce((sum, item) => sum + item.draft, 0);
  const totalHidden = collectionSummaries.reduce((sum, item) => sum + item.hidden, 0);
  const totalFeatured = collectionSummaries.reduce((sum, item) => sum + item.featured, 0);
  const averageTranslationPercent = collectionSummaries.length === 0 ? 0 : Math.round(collectionSummaries.reduce((sum, item) => sum + item.averageTranslationPercent, 0) / collectionSummaries.length);

  return {
    totalItems,
    totalPublished,
    totalDraft,
    totalHidden,
    totalFeatured,
    averageTranslationPercent,
    collections: collectionSummaries,
  };
}

export function getDashboardHealthLabel(summary: AdminDashboardSummary): string {
  if (summary.totalItems === 0) return 'No content yet';
  if (summary.averageTranslationPercent >= 80 && summary.totalPublished > 0) return 'Production ready';
  if (summary.totalPublished > 0) return 'Publish in progress';
  return 'Draft setup';
}
