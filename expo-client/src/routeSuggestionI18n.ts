import type { MobileLanguage } from './mobileI18n';

export type RouteSuggestionId = 'royal-cultural-route' | 'coast-safari-route' | 'tea-country-route';

export type RouteSuggestionKey =
  | 'route.royal-cultural.title'
  | 'route.royal-cultural.subtitle'
  | 'route.coast-safari.title'
  | 'route.coast-safari.subtitle'
  | 'route.tea-country.title'
  | 'route.tea-country.subtitle'
  | 'theme.heritage'
  | 'theme.beach'
  | 'theme.wildlife'
  | 'theme.hillCountry'
  | 'theme.signature'
  | 'theme.beachWildlife';

const en: Record<RouteSuggestionKey, string> = {
  'route.royal-cultural.title': 'Royal Heritage Route',
  'route.royal-cultural.subtitle': 'Colombo · Sigiriya · Dambulla · Kandy · Galle',
  'route.coast-safari.title': 'Coast & Safari Luxury Route',
  'route.coast-safari.subtitle': 'Galle · Mirissa · Yala · Bentota',
  'route.tea-country.title': 'Tea Country Slow Luxury',
  'route.tea-country.subtitle': 'Kandy · Nuwara Eliya · Ella · Haputale',
  'theme.heritage': 'Heritage',
  'theme.beach': 'Beach',
  'theme.wildlife': 'Wildlife',
  'theme.hillCountry': 'Hill Country',
  'theme.signature': 'Signature',
  'theme.beachWildlife': 'Beach + Wildlife',
};

const localized: Partial<Record<MobileLanguage, Partial<Record<RouteSuggestionKey, string>>>> = {
  ar: {
    'route.royal-cultural.title': 'مسار التراث الملكي',
    'route.royal-cultural.subtitle': 'كولومبو · سيجيريا · دامبulla · كاندي · غالي',
    'route.coast-safari.title': 'مسار الساحل والسفاري الفاخر',
    'route.coast-safari.subtitle': 'غالي · mirissa · yala · بنتوتا',
    'route.tea-country.title': 'فخامة بلاد الشاي',
    'route.tea-country.subtitle': 'كاندي · nuwara eliya · ella · haputale',
    'theme.heritage': 'تراث',
    'theme.beach': 'شاطئ',
    'theme.wildlife': 'حياة برية',
    'theme.hillCountry': 'المرتفعات',
    'theme.signature': 'مميز',
    'theme.beachWildlife': 'شاطئ + حياة برية',
  },
  fr: {
    'route.royal-cultural.title': 'Route du Patrimoine Royal',
    'route.royal-cultural.subtitle': 'Colombo · Sigiriya · Dambulla · Kandy · Galle',
    'route.coast-safari.title': 'Route Côte et Safari de Luxe',
    'route.coast-safari.subtitle': 'Galle · Mirissa · Yala · Bentota',
    'route.tea-country.title': 'Luxe apaisé au pays du thé',
    'route.tea-country.subtitle': 'Kandy · Nuwara Eliya · Ella · Haputale',
    'theme.heritage': 'Patrimoine',
    'theme.beach': 'Plage',
    'theme.wildlife': 'Faune',
    'theme.hillCountry': 'Hautes terres',
    'theme.signature': 'Signature',
    'theme.beachWildlife': 'Plage + Faune',
  },
  zh: {
    'route.royal-cultural.title': '皇家遗产路线',
    'route.coast-safari.title': '海岸与 safari 奢华路线',
    'route.tea-country.title': '茶区慢奢之旅',
    'theme.heritage': '遗产',
    'theme.beach': '海滩',
    'theme.wildlife': '野生动物',
    'theme.hillCountry': '山区',
  },
  de: {
    'route.royal-cultural.title': 'Konigliches Erbe Route',
    'route.coast-safari.title': 'Kuste und Safari Luxus',
    'route.tea-country.title': 'Tee-Land Slow Luxury',
    'theme.heritage': 'Erbe',
    'theme.hillCountry': 'Hochland',
  },
  si: {
    'route.royal-cultural.title': 'Royal Heritage Route',
    'theme.heritage': 'උරුමය',
    'theme.beach': 'Beach',
  },
  ja: {
    'route.royal-cultural.title': '王家の遺産ルート',
    'route.coast-safari.title': '海岸とサファリのラグジュアリールート',
    'route.tea-country.title': '茶畑スローラグジュアリー',
    'theme.heritage': '遺産',
    'theme.hillCountry': '丘陵地帯',
  },
  ru: {
    'route.royal-cultural.title': 'Маршрут королевского наследия',
    'route.coast-safari.title': 'Побережье и сафари',
    'route.tea-country.title': 'Медленная роскошь чайной страны',
    'theme.heritage': 'Наследие',
    'theme.hillCountry': 'Горы',
  },
  ko: {
    'route.royal-cultural.title': '왕실 유산 루트',
    'route.coast-safari.title': '해안 & 사파리 럭셔리 루트',
    'route.tea-country.title': '티 컨트리 슬로우 럭셔리',
    'theme.heritage': '유산',
    'theme.hillCountry': '산악',
  },
  pl: {
    'route.royal-cultural.title': 'Trasa Royal Heritage',
    'theme.heritage': 'Dziedzictwo',
    'theme.hillCountry': 'Gory',
  },
  hi: {
    'route.royal-cultural.title': 'रॉयल हेरिटेज रूट',
    'theme.heritage': 'विरासत',
    'theme.hillCountry': 'पहाड़ी क्षेत्र',
  },
  ta: {
    'route.royal-cultural.title': 'Royal Heritage Route',
    'theme.heritage': 'பாரம்பரியம்',
    'theme.hillCountry': 'மலைநாடு',
  },
};

export type RouteSuggestionTranslator = ReturnType<typeof createRouteSuggestionTranslator>;

export function createRouteSuggestionTranslator(language: MobileLanguage) {
  const dictionary = localized[language] || {};
  return (key: RouteSuggestionKey) => dictionary[key] || en[key] || key;
}

export function routeTitle(t: RouteSuggestionTranslator, id: RouteSuggestionId) {
  if (id === 'royal-cultural-route') return t('route.royal-cultural.title');
  if (id === 'coast-safari-route') return t('route.coast-safari.title');
  return t('route.tea-country.title');
}

export function routeSubtitle(t: RouteSuggestionTranslator, id: RouteSuggestionId) {
  if (id === 'royal-cultural-route') return t('route.royal-cultural.subtitle');
  if (id === 'coast-safari-route') return t('route.coast-safari.subtitle');
  return t('route.tea-country.subtitle');
}

export type PreferredTheme = 'Beach' | 'Wildlife' | 'Hill Country' | 'Heritage' | 'Signature';

export function themeLabel(t: RouteSuggestionTranslator, theme: PreferredTheme | 'Beach + Wildlife') {
  if (theme === 'Beach') return t('theme.beach');
  if (theme === 'Wildlife') return t('theme.wildlife');
  if (theme === 'Hill Country') return t('theme.hillCountry');
  if (theme === 'Heritage') return t('theme.heritage');
  if (theme === 'Beach + Wildlife') return t('theme.beachWildlife');
  return t('theme.signature');
}
