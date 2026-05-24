export type MobilePublishStatus = 'draft' | 'published' | 'hidden';

export type MobilePublishable = {
  status?: MobilePublishStatus;
  featured?: boolean;
};

export function isPublicMobileContent(item: MobilePublishable): boolean {
  return !item.status || item.status === 'published';
}

export function getPublicMobileItems<T extends MobilePublishable>(items: T[]): T[] {
  return items.filter(isPublicMobileContent);
}

export function getFeaturedMobileItems<T extends MobilePublishable>(items: T[], limit = 6): T[] {
  return getPublicMobileItems(items).filter((item) => item.featured).slice(0, limit);
}

export function sortMobileFeaturedFirst<T extends MobilePublishable>(items: T[]): T[] {
  return [...getPublicMobileItems(items)].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
}

export function getMobilePublishLabel(status?: MobilePublishStatus): string {
  if (status === 'published') return 'Published';
  if (status === 'hidden') return 'Hidden';
  return 'Draft';
}
