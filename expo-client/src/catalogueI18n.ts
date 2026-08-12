import type { MobileLanguage } from './mobileI18n';

export type CatalogueTranslationKey =
  | 'catalogue.subtitle.destinations'
  | 'catalogue.subtitle.hotels'
  | 'catalogue.subtitle.packages'
  | 'catalogue.subtitle.vehicles'
  | 'catalogue.searchPlaceholder'
  | 'catalogue.destNote'
  | 'catalogue.vehicleNote'
  | 'catalogue.featuredDestination'
  | 'catalogue.featuredVehicle'
  | 'catalogue.editorsPick'
  | 'catalogue.fleetPick'
  | 'catalogue.royalMembersOnly'
  | 'catalogue.secretLocation'
  | 'catalogue.emptyTitle'
  | 'catalogue.emptyText'
  | 'filter.all'
  | 'filter.luxury'
  | 'filter.suv'
  | 'filter.van'
  | 'filter.family'
  | 'filter.popular'
  | 'filter.beaches'
  | 'filter.culture'
  | 'filter.nature'
  | 'vehicle.spec.seats'
  | 'vehicle.spec.seatsRange'
  | 'vehicle.spec.chauffeurIncluded'
  | 'vehicle.spec.selfDrive'
  | 'vehicle.spec.insurance'
  | 'vehicle.category.title.car'
  | 'vehicle.category.title.suv'
  | 'vehicle.category.title.van'
  | 'vehicle.category.title.luxury'
  | 'vehicle.category.count'
  | 'vehicle.category.modelsHeading'
  | 'vehicle.tip.luxury'
  | 'vehicle.tip.suv'
  | 'vehicle.tip.van'
  | 'vehicle.tip.default'
  | 'intel.season.coast'
  | 'intel.season.hills'
  | 'intel.season.default'
  | 'intel.safety.hike'
  | 'intel.safety.beach'
  | 'intel.safety.default'
  | 'intel.route.central'
  | 'intel.route.southern'
  | 'intel.route.default'
  | 'intel.tip.destination'
  | 'intel.tip.hotel'
  | 'intel.tip.package'
  | 'intel.tip.vehicle'
  | 'intel.poiDesc'
  | 'catalogue.hotelNote'
  | 'catalogue.packageNote'
  | 'catalogue.hotelDesc'
  | 'catalogue.quoteOnRequest'
  | 'catalogue.priceHotelGuide'
  | 'package.six-days.title'
  | 'package.six-days.sub'
  | 'package.six-days.desc'
  | 'package.beach-escape.title'
  | 'package.beach-escape.sub'
  | 'package.beach-escape.desc'
  | 'package.heritage-luxe.title'
  | 'package.heritage-luxe.sub'
  | 'package.heritage-luxe.desc'
  | 'package.wildlife-coast.title'
  | 'package.wildlife-coast.sub'
  | 'package.wildlife-coast.desc'
  | 'package.honeymoon-royal.title'
  | 'package.honeymoon-royal.sub'
  | 'package.honeymoon-royal.desc'
  | 'package.family-discovery.title'
  | 'package.family-discovery.sub'
  | 'package.family-discovery.desc'
  | 'catalogue.priceVehicleGuide'
  | 'catalogue.vehicleDesc'
  | 'catalogue.vehicleSub'
  | 'vehicle.type.car'
  | 'vehicle.type.suv'
  | 'vehicle.type.van'
  | 'vehicle.type.luxury';

const en: Record<CatalogueTranslationKey, string> = {
  'catalogue.subtitle.destinations': 'Verified POIs · travel intelligence',
  'catalogue.subtitle.hotels': 'Luxury stays · guide rates',
  'catalogue.subtitle.packages': 'Curated routes · private travel',
  'catalogue.subtitle.vehicles': 'Premium fleet · chauffeur ready',
  'catalogue.searchPlaceholder': 'Search catalogue...',
  'catalogue.destNote': '{count} POIs · {verified} with verified local images and travel intelligence.',
  'catalogue.vehicleNote': '{count} vehicle classes · chauffeur-ready fleet with concierge quote planning.',
  'catalogue.featuredDestination': 'FEATURED DESTINATION',
  'catalogue.featuredVehicle': 'FEATURED VEHICLE',
  'catalogue.editorsPick': "Editor's pick",
  'catalogue.fleetPick': 'Fleet pick',
  'catalogue.royalMembersOnly': 'Royal Members Only',
  'catalogue.secretLocation': 'Secret Location',
  'catalogue.emptyTitle': 'No matches found',
  'catalogue.emptyText': 'Try another filter or search term.',
  'filter.all': 'All',
  'filter.luxury': 'Luxury',
  'filter.suv': 'SUV',
  'filter.van': 'Van',
  'filter.family': 'Family',
  'filter.popular': 'Popular',
  'filter.beaches': 'Beaches',
  'filter.culture': 'Culture',
  'filter.nature': 'Nature',
  'vehicle.spec.seats': '{count} seats',
  'vehicle.spec.seatsRange': '{min}-{max} seats',
  'vehicle.spec.chauffeurIncluded': 'Chauffeur included',
  'vehicle.spec.selfDrive': 'Self-drive option',
  'vehicle.spec.insurance': 'Insurance guide',
  'vehicle.category.title.car': 'Economy Cars',
  'vehicle.category.title.suv': 'SUVs & 4x4s',
  'vehicle.category.title.van': 'Vans & Minibuses',
  'vehicle.category.title.luxury': 'Luxury Fleet',
  'vehicle.category.count': '{count} vehicles in this class',
  'vehicle.category.modelsHeading': 'Popular models in this class',
  'vehicle.tip.luxury': 'Best for airport VIP arrivals, Colombo city transfers, and honeymoon coast routes with premium stops.',
  'vehicle.tip.suv': 'Ideal for Yala safari legs, hill-country drives to Ella, and mixed terrain with luggage.',
  'vehicle.tip.van': 'Perfect for family groups, conference travel, and airport-to-hotel moves with large luggage.',
  'vehicle.tip.default': 'Great for city hops, short coastal runs, and budget-conscious custom day routes with a local driver.',
  'intel.season.coast': 'Best from December to April for calmer south-coast weather.',
  'intel.season.hills': 'Best for cool-weather journeys, tea estates and scenic rail-style routes.',
  'intel.season.default': 'Best with an early morning start to avoid heat, crowds and stronger midday sun.',
  'intel.safety.hike': 'Wear proper footwear, start early and keep water. Avoid rushing viewpoints during rain.',
  'intel.safety.beach': 'Check sea conditions, lifeguard guidance and sunset transfer timing before swimming.',
  'intel.safety.default': 'Use licensed guides where needed and confirm ticket windows, dress rules and road timing before departure.',
  'intel.route.central': 'Colombo → Dambulla → Sigiriya → Kandy',
  'intel.route.southern': 'Colombo → Galle → Mirissa → Yala or Bentota',
  'intel.route.default': 'Colombo → Kandy → Tea Country → South Coast',
  'intel.tip.destination': 'Pair this destination with a private guide, flexible lunch stop and hotel route planning for a smoother luxury day.',
  'intel.tip.hotel': 'Ask for room category, breakfast policy, early check-in and chauffeur parking before confirming.',
  'intel.tip.package': 'Treat package routes as a starting point. Upgrade hotels and transfer timing after sharing arrival flights.',
  'intel.tip.vehicle': 'Reserve a chauffeur window rather than only a vehicle. Sri Lanka routes are more comfortable with local timing advice.',
  'intel.poiDesc': '{name} is a curated {category} experience around {area}, selected for premium Sri Lanka travel planning, private guiding, boutique stays, chauffeur routing and nearby hotel discovery.',
  'catalogue.hotelNote': '{count} luxury stays · guide rates and concierge quote planning only.',
  'catalogue.packageNote': '{count} curated routes · private travel planning without in-app booking.',
  'catalogue.hotelDesc': '{name} is a curated luxury stay in {area}, selected for premium Sri Lanka travel planning, chauffeur routing, and concierge quote guidance.',
  'catalogue.quoteOnRequest': 'Quote on request',
  'catalogue.priceHotelGuide': 'From USD {price}/night guide',
  'package.six-days.title': '6D Best of Sri Lanka',
  'package.six-days.sub': '6 Days / 5 Nights',
  'package.six-days.desc': 'Curated cultural triangle, hill country and beach route with private vehicle.',
  'package.beach-escape.title': '4D Beach Escape',
  'package.beach-escape.sub': '4 Days / 3 Nights',
  'package.beach-escape.desc': 'Short premium south-coast escape with boutique stay and private transfers.',
  'package.heritage-luxe.title': '5D Heritage Luxe',
  'package.heritage-luxe.sub': '5 Days / 4 Nights',
  'package.heritage-luxe.desc': 'Sigiriya, Dambulla, Kandy and tea country with boutique hotels and private guiding.',
  'package.wildlife-coast.title': '7D Wildlife & Coast',
  'package.wildlife-coast.sub': '7 Days / 6 Nights',
  'package.wildlife-coast.desc': 'Yala safari, south coast beaches and Galle Fort with flexible luxury pacing.',
  'package.honeymoon-royal.title': '8D Royal Honeymoon',
  'package.honeymoon-royal.sub': '8 Days / 7 Nights',
  'package.honeymoon-royal.desc': 'Honeymoon route with villa stays, sunset dining, spa time and chauffeur transfers.',
  'package.family-discovery.title': '6D Family Discovery',
  'package.family-discovery.sub': '6 Days / 5 Nights',
  'package.family-discovery.desc': 'Family-friendly pacing with van transfers, gentle activities and halal-friendly options.',
  'catalogue.priceVehicleGuide': 'From LKR {price} / day guide',
  'catalogue.vehicleDesc': 'Premium {type} rental for Sri Lanka airport transfers, city rides, hill-country trips, and custom tours with Royal Concierge route planning.',
  'catalogue.vehicleSub': '{type} · {seats}',
  'vehicle.type.car': 'CAR',
  'vehicle.type.suv': 'SUV',
  'vehicle.type.van': 'VAN',
  'vehicle.type.luxury': 'LUXURY',
};

const localized: Partial<Record<MobileLanguage, Partial<Record<CatalogueTranslationKey, string>>>> = {
  ar: {
    'filter.beaches': 'شواطئ',
    'catalogue.subtitle.destinations': 'POIs موثقة · ذكاء السفر',
    'catalogue.hotelNote': '{count} إقامات فاخرة · أسعار إرشادية وتخطيط عروض الكونسierge فقط.',
    'catalogue.packageNote': '{count} مسارات منسقة · تخطيط سفر خاص بدون حجز داخل التطبيق.',
    'catalogue.hotelDesc': '{name} إقامة فاخرة منسقة في {area}، للتخطيط premium مع السائق وعروض الكونسierge.',
    'catalogue.quoteOnRequest': 'عرض سعر عند الطلب',
    'package.six-days.title': '6 أيام أفضل سريلانكا',
    'package.six-days.desc': 'مثلث ثقافي ومرتفعات وشاطئ مع مركبة خاصة.',
    'package.beach-escape.desc': 'هروب قصير فاخر للساحل الجنوبي مع إقامة بوتique.',
    'package.heritage-luxe.desc': 'سيجيريا ودامبulla وكاندي وبلاد الشاي مع فنادق بوتique.',
    'catalogue.priceHotelGuide': 'من USD {price} / ليلة إرشادي',
    'catalogue.priceVehicleGuide': 'من LKR {price} / يوم إرشادي',
    'catalogue.vehicleDesc': 'تأجير {type} فاخر لانتقالات المطار والمدينة والمرتفعات مع تخطيط Royal Concierge.',
    'vehicle.type.suv': 'SUV',
    'filter.all': 'الكل',
    'filter.culture': 'ثقافة',
    'intel.season.default': 'الأفضل في الصباح الباكر لتجنب الحر والازدحام.',
    'intel.tip.destination': 'اجمع هذا المكان مع دليل خاص وتخطيط فندق ليوم فاخر أكثر سلاسة.',
    'vehicle.tip.luxury': 'مثالي لوصول VIP من المطار وانتقالات كولومبو الساحلية.',
  },
  fr: {
    'catalogue.subtitle.destinations': 'POIs verifies · intelligence voyage',
    'catalogue.priceHotelGuide': 'Des USD {price} / nuit guide',
    'catalogue.priceVehicleGuide': 'Des LKR {price} / jour guide',
    'catalogue.vehicleDesc': 'Location {type} premium pour transferts aeroport, ville et montagne avec Royal Concierge.',
    'catalogue.hotelDesc': '{name} est un sejour de luxe a {area}, selectionne pour chauffeur et devis concierge.',
    'package.six-days.title': '6J Best of Sri Lanka',
    'package.six-days.desc': 'Triangle culturel, montagne et plage avec vehicule prive.',
    'filter.all': 'Tout',
    'filter.beaches': 'Plages',
    'intel.tip.destination': 'Associez cette destination a un guide prive et un dejeuner flexible.',
  },
  zh: {
    'catalogue.subtitle.destinations': '认证 POI · 旅行情报',
    'catalogue.priceHotelGuide': 'USD {price} 起/晚（参考价）',
    'catalogue.priceVehicleGuide': 'LKR {price} 起/天（参考价）',
    'catalogue.vehicleDesc': '高端{type}租赁，适用于机场接送、城市与山区行程及 Royal Concierge 路线规划。',
    'catalogue.hotelDesc': '{name}是{area}的精选奢华住宿，适合高端路线与礼宾报价规划。',
    'package.six-days.title': '6日斯里兰卡精华',
    'package.six-days.desc': '文化三角、茶区与海滩，私人车辆。',
    'filter.all': '全部',
    'filter.beaches': '海滩',
    'intel.tip.destination': '搭配私人导游、灵活午餐和酒店路线规划。',
  },
  de: {
    'filter.all': 'Alle',
    'filter.luxury': 'Luxus',
    'catalogue.searchPlaceholder': 'Katalog suchen...',
  },
  si: {
    'filter.all': 'සියල්ල',
    'catalogue.subtitle.destinations': 'සහතික POI · ගමන් බුද්ධිය',
  },
  ja: {
    'filter.all': 'すべて',
    'catalogue.subtitle.destinations': '認証POI · 旅行情報',
  },
  ru: {
    'filter.all': 'Все',
    'catalogue.subtitle.destinations': 'POI · travel intelligence',
  },
  ko: {
    'filter.all': '전체',
    'catalogue.subtitle.destinations': '인증 POI · 여행 정보',
  },
  pl: {
    'filter.all': 'Wszystko',
  },
  hi: {
    'filter.all': 'सभी',
  },
  ta: {
    'filter.all': 'அனைத்தும்',
  },
};

export function createCatalogueTranslator(language: MobileLanguage) {
  const dictionary = localized[language] || {};
  return (key: CatalogueTranslationKey, vars?: Record<string, string | number>) => {
    const template = dictionary[key] || en[key] || key;
    if (!vars) return template;
    return Object.entries(vars).reduce(
      (text, [name, value]) => text.replace(`{${name}}`, String(value)),
      template,
    );
  };
}

export type CatalogueTranslator = ReturnType<typeof createCatalogueTranslator>;

export function vehicleFilterOptions(t: CatalogueTranslator) {
  return [
    { id: 'all' as const, label: t('filter.all') },
    { id: 'luxury' as const, label: t('filter.luxury') },
    { id: 'suv' as const, label: t('filter.suv') },
    { id: 'van' as const, label: t('filter.van') },
    { id: 'family' as const, label: t('filter.family') },
  ];
}

export function destinationFilterOptions(t: CatalogueTranslator) {
  return [
    { id: 'all' as const, label: t('filter.all') },
    { id: 'popular' as const, label: t('filter.popular') },
    { id: 'beaches' as const, label: t('filter.beaches') },
    { id: 'culture' as const, label: t('filter.culture') },
    { id: 'nature' as const, label: t('filter.nature') },
  ];
}

export function catalogueSubtitle(t: CatalogueTranslator, cat: 'destinations' | 'hotels' | 'packages' | 'vehicles') {
  return t(`catalogue.subtitle.${cat}`);
}

export function vehicleSpecsFor(item: { vehicleType?: string; vehicleSeats?: number; vehicleSeatsMax?: number }, t: CatalogueTranslator) {
  const seats = item.vehicleSeats ?? 4;
  const seatsLabel = item.vehicleSeatsMax && item.vehicleSeatsMax !== seats
    ? t('vehicle.spec.seatsRange', { min: seats, max: item.vehicleSeatsMax })
    : t('vehicle.spec.seats', { count: seats });
  const type = (item.vehicleType ?? 'car').toUpperCase();
  const chauffeur = item.vehicleType === 'car' ? t('vehicle.spec.selfDrive') : t('vehicle.spec.chauffeurIncluded');
  return [
    { icon: 'people-outline' as const, label: seatsLabel },
    { icon: 'car-sport-outline' as const, label: type },
    { icon: 'person-outline' as const, label: chauffeur },
    { icon: 'shield-checkmark-outline' as const, label: t('vehicle.spec.insurance') },
  ];
}

export function vehicleRouteTipFor(item: { vehicleType?: string }, t: CatalogueTranslator) {
  if (item.vehicleType === 'luxury') return t('vehicle.tip.luxury');
  if (item.vehicleType === 'suv') return t('vehicle.tip.suv');
  if (item.vehicleType === 'van') return t('vehicle.tip.van');
  return t('vehicle.tip.default');
}

export function seasonFor(item: { title: string }, t: CatalogueTranslator) {
  const title = item.title.toLowerCase();
  if (title.includes('mirissa') || title.includes('galle')) return t('intel.season.coast');
  if (title.includes('ella') || title.includes('nuwara')) return t('intel.season.hills');
  return t('intel.season.default');
}

export function royalTipFor(item: { cat: string }, t: CatalogueTranslator) {
  if (item.cat === 'vehicles') return t('intel.tip.vehicle');
  if (item.cat === 'hotels') return t('intel.tip.hotel');
  if (item.cat === 'packages') return t('intel.tip.package');
  return t('intel.tip.destination');
}

export function safetyFor(item: { tags: string[] }, t: CatalogueTranslator) {
  if (item.tags.some((tag) => tag.toLowerCase().includes('hike'))) return t('intel.safety.hike');
  if (item.tags.some((tag) => tag.toLowerCase().includes('beach'))) return t('intel.safety.beach');
  return t('intel.safety.default');
}

export function routeFor(item: { sub: string }, t: CatalogueTranslator) {
  const sub = item.sub.toLowerCase();
  if (sub.includes('central')) return t('intel.route.central');
  if (sub.includes('southern')) return t('intel.route.southern');
  return t('intel.route.default');
}

export function descriptionForPoi(name: string, category: string, area: string, t: CatalogueTranslator) {
  return t('intel.poiDesc', { name, category, area });
}

export type PackageCatalogueId =
  | 'six-days'
  | 'beach-escape'
  | 'heritage-luxe'
  | 'wildlife-coast'
  | 'honeymoon-royal'
  | 'family-discovery';

function packageKey(id: PackageCatalogueId, field: 'title' | 'sub' | 'desc'): CatalogueTranslationKey {
  return `package.${id}.${field}` as CatalogueTranslationKey;
}

export function hotelDescription(name: string, area: string, t: CatalogueTranslator) {
  return t('catalogue.hotelDesc', { name, area });
}

export function packageTitle(id: PackageCatalogueId, t: CatalogueTranslator) {
  return t(packageKey(id, 'title'));
}

export function packageSubtitle(id: PackageCatalogueId, t: CatalogueTranslator) {
  return t(packageKey(id, 'sub'));
}

export function packageDescription(id: PackageCatalogueId, t: CatalogueTranslator) {
  return t(packageKey(id, 'desc'));
}

export function quoteOnRequest(t: CatalogueTranslator) {
  return t('catalogue.quoteOnRequest');
}

export function hotelPriceGuide(priceUsd: number, t: CatalogueTranslator) {
  return t('catalogue.priceHotelGuide', { price: priceUsd });
}

export function vehiclePriceGuide(priceLkr: number, t: CatalogueTranslator, locale = 'en-LK') {
  const formatted = priceLkr.toLocaleString(locale);
  return t('catalogue.priceVehicleGuide', { price: formatted });
}

export function vehicleTypeLabel(type: string | undefined, t: CatalogueTranslator) {
  const key = `vehicle.type.${type || 'car'}` as CatalogueTranslationKey;
  return t(key);
}

export function vehicleCategoryTitle(type: string | undefined, t: CatalogueTranslator) {
  const key = `vehicle.category.title.${type || 'car'}` as CatalogueTranslationKey;
  return t(key);
}

export function vehicleSubtitle(type: string | undefined, seats: number | undefined, t: CatalogueTranslator, seatsMax?: number) {
  const typeLabel = vehicleTypeLabel(type, t);
  const seatLabel = seatsMax && seatsMax !== seats
    ? t('vehicle.spec.seatsRange', { min: seats ?? 4, max: seatsMax })
    : t('vehicle.spec.seats', { count: seats ?? 4 });
  return t('catalogue.vehicleSub', { type: typeLabel, seats: seatLabel });
}

export function vehicleDescription(type: string | undefined, t: CatalogueTranslator) {
  return t('catalogue.vehicleDesc', { type: vehicleTypeLabel(type, t) });
}

export function formatCataloguePrice(
  item: { cat: string; price?: string; priceUsd?: number; vehiclePriceLkr?: number },
  t: CatalogueTranslator,
) {
  if (item.cat === 'hotels' && item.priceUsd != null) return hotelPriceGuide(item.priceUsd, t);
  if (item.cat === 'vehicles' && item.vehiclePriceLkr != null) return vehiclePriceGuide(item.vehiclePriceLkr, t);
  if (item.cat === 'packages' && item.price?.includes('Quote')) return quoteOnRequest(t);
  return item.price;
}

export function catalogueItemDescription(
  item: { id: string; cat: string; title: string; sub: string; tags: string[]; desc: string; vehicleType?: string },
  t: CatalogueTranslator,
) {
  if (item.cat === 'destinations') {
    return descriptionForPoi(item.title, item.tags[0] || 'Premium', item.sub.split(',')[0]?.trim() || 'Sri Lanka', t);
  }
  if (item.cat === 'hotels') {
    return hotelDescription(item.title, item.sub, t);
  }
  if (item.cat === 'packages' && isPackageId(item.id)) {
    return packageDescription(item.id, t);
  }
  if (item.cat === 'vehicles') {
    return vehicleDescription(item.vehicleType, t);
  }
  return item.desc;
}

export function catalogueItemTitle(
  item: { id: string; cat: string; title: string; vehicleType?: string },
  t: CatalogueTranslator,
) {
  if (item.cat === 'packages' && isPackageId(item.id)) {
    return packageTitle(item.id, t);
  }
  if (item.cat === 'vehicles') {
    return vehicleCategoryTitle(item.vehicleType, t);
  }
  return item.title;
}

export function catalogueItemSubtitle(
  item: { id: string; cat: string; sub: string; vehicleType?: string; vehicleSeats?: number; vehicleSeatsMax?: number },
  t: CatalogueTranslator,
) {
  if (item.cat === 'packages' && isPackageId(item.id)) {
    return packageSubtitle(item.id, t);
  }
  if (item.cat === 'vehicles') {
    return vehicleSubtitle(item.vehicleType, item.vehicleSeats, t, item.vehicleSeatsMax);
  }
  return item.sub;
}

function isPackageId(id: string): id is PackageCatalogueId {
  return ['six-days', 'beach-escape', 'heritage-luxe', 'wildlife-coast', 'honeymoon-royal', 'family-discovery'].includes(id);
}
