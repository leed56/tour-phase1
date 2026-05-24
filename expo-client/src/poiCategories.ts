export type POICategory = 'All' | 'Heritage' | 'Beach' | 'Hill' | 'Wildlife' | 'Adventure' | 'Religious' | 'Food' | 'Shopping';

export const poiCategories: POICategory[] = [
  'All',
  'Heritage',
  'Beach',
  'Hill',
  'Wildlife',
  'Adventure',
  'Religious',
  'Food',
  'Shopping',
];

export function getPOICategoryFromSubtitle(subtitle: string): POICategory {
  const value = subtitle.toLowerCase();
  if (value.includes('beach') || value.includes('ocean') || value.includes('coast')) return 'Beach';
  if (value.includes('hill') || value.includes('tea') || value.includes('scenic')) return 'Hill';
  if (value.includes('wildlife') || value.includes('safari') || value.includes('leopard')) return 'Wildlife';
  if (value.includes('temple') || value.includes('sacred') || value.includes('mosque') || value.includes('church')) return 'Religious';
  if (value.includes('food') || value.includes('dining') || value.includes('cafe')) return 'Food';
  if (value.includes('shopping') || value.includes('market') || value.includes('souvenir')) return 'Shopping';
  if (value.includes('rafting') || value.includes('surf') || value.includes('hike') || value.includes('boat')) return 'Adventure';
  return 'Heritage';
}
