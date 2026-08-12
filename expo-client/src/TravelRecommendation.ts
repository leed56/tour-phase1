import { MobileFavorite } from './favorites';
import { MobileLanguage } from './mobileI18n';
import { PremiumPOI, premiumPOIs } from './poiCatalog';
import {
  createRouteSuggestionTranslator,
  routeSubtitle,
  routeTitle,
  themeLabel,
  type PreferredTheme,
  type RouteSuggestionId,
} from './routeSuggestionI18n';

export type LuxuryRouteSuggestion = {
  id: RouteSuggestionId;
  title: string;
  subtitle: string;
  theme: string;
  days: number;
  matchingPOIs: PremiumPOI[];
};

function resolvePreferredTheme(savedText: string): PreferredTheme {
  if (savedText.includes('beach')) return 'Beach';
  if (savedText.includes('safari') || savedText.includes('wildlife')) return 'Wildlife';
  if (savedText.includes('tea') || savedText.includes('ella') || savedText.includes('hill')) return 'Hill Country';
  if (savedText.includes('temple') || savedText.includes('heritage') || savedText.includes('fort')) return 'Heritage';
  return 'Signature';
}

export function buildLuxuryRouteSuggestions(
  favorites: MobileFavorite[],
  language: MobileLanguage = 'en',
): LuxuryRouteSuggestion[] {
  const t = createRouteSuggestionTranslator(language);
  const savedText = favorites.map((item) => `${item.title} ${item.type}`).join(' ').toLowerCase();
  const preferredTheme = resolvePreferredTheme(savedText);

  return [
    {
      id: 'royal-cultural-route',
      title: routeTitle(t, 'royal-cultural-route'),
      subtitle: routeSubtitle(t, 'royal-cultural-route'),
      theme: themeLabel(t, preferredTheme === 'Signature' ? 'Heritage' : preferredTheme),
      days: 5,
      matchingPOIs: premiumPOIs.filter((poi) => ['Heritage', 'Religious'].includes(poi.category)).slice(0, 5),
    },
    {
      id: 'coast-safari-route',
      title: routeTitle(t, 'coast-safari-route'),
      subtitle: routeSubtitle(t, 'coast-safari-route'),
      theme: themeLabel(t, preferredTheme === 'Signature' ? 'Beach + Wildlife' : preferredTheme),
      days: 6,
      matchingPOIs: premiumPOIs.filter((poi) => ['Beach', 'Wildlife', 'Adventure'].includes(poi.category)).slice(0, 5),
    },
    {
      id: 'tea-country-route',
      title: routeTitle(t, 'tea-country-route'),
      subtitle: routeSubtitle(t, 'tea-country-route'),
      theme: themeLabel(t, preferredTheme === 'Signature' ? 'Hill Country' : preferredTheme),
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
