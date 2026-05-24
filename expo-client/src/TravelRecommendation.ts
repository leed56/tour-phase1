import { MobileFavorite } from './favorites';
import { PremiumPOI, premiumPOIs } from './poiCatalog';

export type LuxuryRouteSuggestion = {
  id: string;
  title: string;
  subtitle: string;
  theme: string;
  days: number;
  matchingPOIs: PremiumPOI[];
};

export function buildLuxuryRouteSuggestions(favorites: MobileFavorite[]): LuxuryRouteSuggestion[] {
  const savedText = favorites.map((item) => `${item.title} ${item.type}`).join(' ').toLowerCase();

  const preferredTheme = savedText.includes('beach')
    ? 'Beach'
    : savedText.includes('safari') || savedText.includes('wildlife')
      ? 'Wildlife'
      : savedText.includes('tea') || savedText.includes('ella') || savedText.includes('hill')
        ? 'Hill Country'
        : savedText.includes('temple') || savedText.includes('heritage') || savedText.includes('fort')
          ? 'Heritage'
          : 'Signature';

  return [
    {
      id: 'royal-cultural-route',
      title: 'Royal Heritage Route',
      subtitle: 'Colombo · Sigiriya · Dambulla · Kandy · Galle',
      theme: preferredTheme === 'Signature' ? 'Heritage' : preferredTheme,
      days: 5,
      matchingPOIs: premiumPOIs.filter((poi) => ['Heritage', 'Religious'].includes(poi.category)).slice(0, 5),
    },
    {
      id: 'coast-safari-route',
      title: 'Coast & Safari Luxury Route',
      subtitle: 'Galle · Mirissa · Yala · Bentota',
      theme: preferredTheme === 'Signature' ? 'Beach + Wildlife' : preferredTheme,
      days: 6,
      matchingPOIs: premiumPOIs.filter((poi) => ['Beach', 'Wildlife', 'Adventure'].includes(poi.category)).slice(0, 5),
    },
    {
      id: 'tea-country-route',
      title: 'Tea Country Slow Luxury',
      subtitle: 'Kandy · Nuwara Eliya · Ella · Haputale',
      theme: preferredTheme === 'Signature' ? 'Hill Country' : preferredTheme,
      days: 4,
      matchingPOIs: premiumPOIs.filter((poi) => poi.category === 'Hill Country' || poi.category === 'Food').slice(0, 5),
    },
  ];
}

export function getTopPOIsForLuxuryHome(limit = 6): PremiumPOI[] {
  return premiumPOIs
    .filter((poi) => Number(poi.rating) >= 4.8 || poi.luxuryTag.toLowerCase().includes('private'))
    .slice(0, limit);
}
