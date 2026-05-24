import { PublishStatus } from '../types';

export type PublishableItem = {
  id: string;
  status?: PublishStatus;
  featured?: boolean;
  updatedAt?: string;
};

export function getNowIso(): string {
  return new Date().toISOString();
}

export function withPublishStatus<T extends PublishableItem>(item: T, status: PublishStatus): T {
  return {
    ...item,
    status,
    updatedAt: getNowIso(),
  };
}

export function publishItem<T extends PublishableItem>(item: T): T {
  return withPublishStatus(item, 'published');
}

export function hideItem<T extends PublishableItem>(item: T): T {
  return withPublishStatus(item, 'hidden');
}

export function draftItem<T extends PublishableItem>(item: T): T {
  return withPublishStatus(item, 'draft');
}

export function toggleFeatured<T extends PublishableItem>(item: T): T {
  return {
    ...item,
    featured: !item.featured,
    updatedAt: getNowIso(),
  };
}

export function getPublishBadge(status?: PublishStatus): { label: string; className: string } {
  if (status === 'published') {
    return { label: 'Published', className: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200' };
  }

  if (status === 'hidden') {
    return { label: 'Hidden', className: 'border-slate-400/30 bg-slate-400/10 text-slate-200' };
  }

  return { label: 'Draft', className: 'border-gold/30 bg-gold/10 text-gold' };
}

export function getPublishStats<T extends PublishableItem>(items: T[]) {
  const draft = items.filter((item) => !item.status || item.status === 'draft').length;
  const published = items.filter((item) => item.status === 'published').length;
  const hidden = items.filter((item) => item.status === 'hidden').length;
  const featured = items.filter((item) => item.featured).length;

  return {
    total: items.length,
    draft,
    published,
    hidden,
    featured,
  };
}

export function isVisibleToStudent(item: PublishableItem): boolean {
  return item.status === 'published';
}
