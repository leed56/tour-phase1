export type CmsCollection = 'hotels' | 'packages' | 'pois' | 'vehicles' | 'affiliates' | 'settings';

export const cmsCollections = {
  hotels: 'hotels',
  packages: 'packages',
  pois: 'pois',
  vehicles: 'vehicles',
  affiliates: 'affiliates',
  settings: 'settings',
} as const;

export interface CmsRecord {
  id?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  [key: string]: unknown;
}
