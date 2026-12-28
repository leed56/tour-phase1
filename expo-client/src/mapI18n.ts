import type { MobileLanguage } from './mobileI18n';
import type { RoyalFilterOption } from './components/RoyalFilterChips';

export type MapFilter = 'all' | 'beaches' | 'culture' | 'nature' | 'wildlife';

export type MapTranslationKey =
  | 'map.title'
  | 'map.subtitle'
  | 'map.stats'
  | 'map.exactCoords'
  | 'map.secretLocation'
  | 'map.royalMembersOnly'
  | 'map.unlockRoyal'
  | 'map.openPoi'
  | 'map.province'
  | 'map.note.web'
  | 'map.note.native'
  | 'filter.all'
  | 'filter.beaches'
  | 'filter.culture'
  | 'filter.nature'
  | 'filter.wildlife';

const en: Record<MapTranslationKey, string> = {
  'map.title': 'Sri Lanka Map',
  'map.subtitle': 'Verified POI pins · tap to explore',
  'map.stats': '{count} pins · {verified} verified images',
  'map.exactCoords': 'Exact coords',
  'map.secretLocation': 'Secret Location',
  'map.royalMembersOnly': 'Royal Members Only',
  'map.unlockRoyal': 'Unlock with Royal',
  'map.openPoi': 'Open POI guide',
  'map.province': '{province} Province · {lat}°, {lng}°',
  'map.note.web': 'Web preview uses the stylized Sri Lanka map. Open in Expo Go for live Google Maps pins.',
  'map.note.native': 'Live Google Maps with dark Royal styling and verified POI coordinates.',
  'filter.all': 'All',
  'filter.beaches': 'Beaches',
  'filter.culture': 'Culture',
  'filter.nature': 'Nature',
  'filter.wildlife': 'Wildlife',
};

const localized: Partial<Record<MobileLanguage, Partial<Record<MapTranslationKey, string>>>> = {
  ar: {
    'map.title': 'خريطة سريلانكا',
    'map.subtitle': 'دبابيس POI موثقة · اضغط للاستكشاف',
    'map.stats': '{count} دبابيس · {verified} صور موثقة',
    'map.exactCoords': 'إحداثيات دقيقة',
    'map.secretLocation': 'موقع سري',
    'map.royalMembersOnly': 'لأعضاء Royal فقط',
    'map.unlockRoyal': 'افتح مع Royal',
    'map.openPoi': 'فتح دليل POI',
    'map.province': 'مقاطعة {province} · {lat}°، {lng}°',
    'filter.all': 'الكل',
    'filter.beaches': 'شواطئ',
    'filter.culture': 'ثقافة',
    'filter.nature': 'طبيعة',
    'filter.wildlife': 'حياة برية',
  },
  fr: {
    'map.title': 'Carte du Sri Lanka',
    'map.subtitle': 'Points d’intérêt vérifiés · touchez pour explorer',
    'map.stats': '{count} repères · {verified} photos vérifiées',
    'map.exactCoords': 'Coordonnées exactes',
    'map.secretLocation': 'Lieu secret',
    'map.royalMembersOnly': 'Réservé aux membres Royal',
    'map.unlockRoyal': 'Débloquer avec Royal',
    'map.openPoi': 'Ouvrir le guide du lieu',
    'map.province': 'Province {province} · {lat}°, {lng}°',
    'map.note.web': 'L’aperçu web utilise la carte stylisée du Sri Lanka. Ouvrez l’app mobile pour Google Maps en direct.',
    'map.note.native': 'Google Maps en direct avec thème Royal sombre et coordonnées vérifiées.',
    'filter.all': 'Tout',
    'filter.beaches': 'Plages',
    'filter.culture': 'Culture',
    'filter.nature': 'Nature',
    'filter.wildlife': 'Faune',
  },
  zh: {
    'map.title': '斯里兰卡地图',
    'map.subtitle': '认证 POI 标记 · 点击查看',
    'map.openPoi': '打开 POI 指南',
    'filter.all': '全部',
    'filter.wildlife': '野生动物',
  },
  de: {
    'map.title': 'Sri-Lanka-Karte',
    'filter.all': 'Alle',
    'filter.wildlife': 'Wildtiere',
  },
  ja: {
    'map.title': 'スリランカマップ',
    'filter.all': 'すべて',
  },
  ru: {
    'map.title': 'Карта Шри-Ланки',
    'filter.all': 'Все',
  },
  ko: {
    'map.title': '스리랑카 지도',
    'filter.all': '전체',
  },
  si: { 'filter.all': 'සියල්ල' },
  ta: { 'filter.all': 'அனைத்தும்' },
  hi: { 'filter.all': 'सभी' },
  pl: { 'filter.all': 'Wszystko' },
};

export type MapTranslator = ReturnType<typeof createMapTranslator>;

export function createMapTranslator(language: MobileLanguage) {
  const dictionary = localized[language] || {};
  return (key: MapTranslationKey, vars?: Record<string, string | number>) => {
    const template = dictionary[key] || en[key] || key;
    if (!vars) return template;
    return Object.entries(vars).reduce(
      (text, [name, value]) => text.replace(`{${name}}`, String(value)),
      template,
    );
  };
}

export function mapFilterOptions(t: MapTranslator): RoyalFilterOption<MapFilter>[] {
  return [
    { id: 'all', label: t('filter.all') },
    { id: 'beaches', label: t('filter.beaches') },
    { id: 'culture', label: t('filter.culture') },
    { id: 'nature', label: t('filter.nature') },
    { id: 'wildlife', label: t('filter.wildlife') },
  ];
}

export function formatProvinceLine(
  t: MapTranslator,
  province: string,
  lat: number,
  lng: number,
) {
  return t('map.province', { province, lat: lat.toFixed(2), lng: lng.toFixed(2) });
}
