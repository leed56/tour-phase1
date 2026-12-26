import type { MobileLanguage } from './mobileI18n';
import type { HomeEditorialPick } from './homeEditorialPicks';

export type HomeTranslationKey =
  | 'home.hero.discover.kicker'
  | 'home.hero.discover.title'
  | 'home.hero.discover.sub'
  | 'home.hero.discover.cta'
  | 'home.hero.heritage.kicker'
  | 'home.hero.heritage.title'
  | 'home.hero.heritage.sub'
  | 'home.hero.heritage.cta'
  | 'home.hero.coast.kicker'
  | 'home.hero.coast.title'
  | 'home.hero.coast.sub'
  | 'home.hero.coast.cta'
  | 'home.hero.ai.kicker'
  | 'home.hero.ai.title'
  | 'home.hero.ai.sub'
  | 'home.hero.ai.cta'
  | 'home.feature.itinerary.text'
  | 'home.feature.crowd.text'
  | 'home.feature.vehicles.text'
  | 'home.feature.antiscam.text'
  | 'home.stat.concierge'
  | 'home.stat.languages'
  | 'home.stat.routes'
  | 'home.editorial.kicker'
  | 'home.editorial.title'
  | 'home.regionalTours'
  | 'home.tours.browse'
  | 'home.tours.previous'
  | 'home.tours.next'
  | 'home.tours.position'
  | 'home.season.peak'
  | 'home.season.east'
  | 'home.season.shoulder'
  | 'home.member.royal.eyebrow'
  | 'home.member.royal.title'
  | 'home.member.royal.cta'
  | 'home.member.free.eyebrow'
  | 'home.member.free.title'
  | 'home.member.free.cta'
  | 'home.member.free.benefits'
  | 'home.member.royal.benefits'
  | 'home.trip.kicker'
  | 'home.trip.continue'
  | 'home.trip.myTrips'
  | 'home.trip.meta'
  | 'home.trip.metaDay'
  | 'home.trip.metaDays'
  | 'home.inquiry.fallbackTitle'
  | 'home.inquiry.fallbackSummary'
  | 'home.inquiry.summary'
  | 'home.dest.central'
  | 'home.dest.southern'
  | 'home.dest.uva'
  | 'home.defaultName'
  | 'editorial.edit-sigiriya.kicker'
  | 'editorial.edit-sigiriya.title'
  | 'editorial.edit-sigiriya.subtitle'
  | 'editorial.edit-sigiriya.tag'
  | 'editorial.edit-mirissa.kicker'
  | 'editorial.edit-mirissa.title'
  | 'editorial.edit-mirissa.subtitle'
  | 'editorial.edit-mirissa.tag'
  | 'editorial.edit-yala.kicker'
  | 'editorial.edit-yala.title'
  | 'editorial.edit-yala.subtitle'
  | 'editorial.edit-yala.tag'
  | 'editorial.edit-chauffeur.kicker'
  | 'editorial.edit-chauffeur.title'
  | 'editorial.edit-chauffeur.subtitle'
  | 'editorial.edit-chauffeur.tag'
  | 'editorial.edit-ella.kicker'
  | 'editorial.edit-ella.title'
  | 'editorial.edit-ella.subtitle'
  | 'editorial.edit-ella.tag';

const en: Record<HomeTranslationKey, string> = {
  'home.hero.discover.kicker': 'DISCOVER SRI LANKA',
  'home.hero.discover.title': 'Luxury Experiences,\nTimeless Memories',
  'home.hero.discover.sub': 'Handpicked journeys for\ndiscerning travelers.',
  'home.hero.discover.cta': 'Explore Now',
  'home.hero.heritage.kicker': 'HERITAGE ROUTES',
  'home.hero.heritage.title': 'Sigiriya & Cultural\nTriangle',
  'home.hero.heritage.sub': 'UNESCO wonders with\nprivate royal guides.',
  'home.hero.heritage.cta': 'View Destinations',
  'home.hero.coast.kicker': 'SOUTH COAST',
  'home.hero.coast.title': 'Beach Villas &\nSunset Escapes',
  'home.hero.coast.sub': 'Mirissa, Galle & golden\nshoreline luxury.',
  'home.hero.coast.cta': 'Discover Beaches',
  'home.hero.ai.kicker': 'AI POWERED',
  'home.hero.ai.title': 'Your Personal\nTravel Concierge',
  'home.hero.ai.sub': 'Quote-ready plans in\nminutes, not days.',
  'home.hero.ai.cta': 'Ask Concierge',
  'home.feature.itinerary.text': 'Plan your perfect\nSri Lanka trip with AI',
  'home.feature.crowd.text': 'Share & discover\ntravel moments',
  'home.feature.vehicles.text': 'Luxury cars, vans\n& chauffeur services',
  'home.feature.antiscam.text': 'Anti-Scam Guide\n& Fares',
  'home.stat.concierge': 'Concierge',
  'home.stat.languages': 'Languages',
  'home.stat.routes': 'Routes',
  'home.editorial.kicker': 'CURATED BY ROYAL CONCIERGE',
  'home.editorial.title': 'Seasonal luxury picks',
  'home.regionalTours': 'Regional tours',
  'home.tours.browse': 'Swipe to explore',
  'home.tours.previous': 'Previous tour',
  'home.tours.next': 'Next tour',
  'home.tours.position': 'Tour {current} of {total}',
  'home.season.peak': 'Peak south-coast & wildlife season',
  'home.season.east': 'East coast & cultural triangle season',
  'home.season.shoulder': 'Shoulder season — flexible boutique routing',
  'home.member.royal.eyebrow': 'ROYAL MEMBER',
  'home.member.royal.title': '{name}, your concierge, secret POIs and unlimited AI are unlocked.',
  'home.member.royal.cta': 'Open My Trips',
  'home.member.free.eyebrow': 'FREE DISCOVERY PLAN',
  'home.member.free.title': '{name}, explore verified POIs free — upgrade for unlimited AI & secret locations.',
  'home.member.free.cta': 'See Royal benefits',
  'home.member.free.benefits': 'Unlock more AI planning and exclusive places with Royal membership.',
  'home.member.royal.benefits': 'Your concierge and member experiences are ready to explore.',
  'home.trip.kicker': 'TRIP IN PROGRESS',
  'home.trip.continue': 'Continue planning',
  'home.trip.myTrips': 'My Trips',
  'home.trip.meta': '{style} · {days} {dayLabel} · saved plan',
  'home.trip.metaDay': 'day',
  'home.trip.metaDays': 'days',
  'home.inquiry.fallbackTitle': 'Sri Lanka route',
  'home.inquiry.fallbackSummary': 'Quote-ready Sri Lanka planning',
  'home.inquiry.summary': '{style} · {days} {dayLabel} · saved plan',
  'home.dest.central': 'Central Province',
  'home.dest.southern': 'Southern Province',
  'home.dest.uva': 'Uva Province',
  'home.defaultName': 'Royal Traveler',
  'editorial.edit-sigiriya.kicker': 'Curated by Royal Concierge',
  'editorial.edit-sigiriya.title': 'Sigiriya sunrise route',
  'editorial.edit-sigiriya.subtitle': 'Private guide · boutique stay · chauffeur timing',
  'editorial.edit-sigiriya.tag': 'Heritage season',
  'editorial.edit-mirissa.kicker': 'South coast edit',
  'editorial.edit-mirissa.title': 'Mirissa golden hour',
  'editorial.edit-mirissa.subtitle': 'Beach villas · whale season · sunset transfers',
  'editorial.edit-mirissa.tag': 'Coastal picks',
  'editorial.edit-yala.kicker': 'Wildlife luxury',
  'editorial.edit-yala.title': 'Yala safari window',
  'editorial.edit-yala.subtitle': 'Private jeep · camp dinner · quote-ready route',
  'editorial.edit-yala.tag': 'Safari season',
  'editorial.edit-chauffeur.kicker': 'Fleet spotlight',
  'editorial.edit-chauffeur.title': 'Chauffeur SUV for hill country',
  'editorial.edit-chauffeur.subtitle': 'Ella · tea country · flexible luggage',
  'editorial.edit-chauffeur.tag': 'Royal fleet',
  'editorial.edit-ella.kicker': 'Tea country mood',
  'editorial.edit-ella.title': 'Nine Arch mist mornings',
  'editorial.edit-ella.subtitle': 'Train timing · mist viewpoints · slow luxury',
  'editorial.edit-ella.tag': 'Hill country',
};

const localized: Partial<Record<MobileLanguage, Partial<Record<HomeTranslationKey, string>>>> = {
  ar: {
    'home.tours.browse': 'اسحب للاستكشاف',
    'home.tours.previous': 'الجولة السابقة',
    'home.tours.next': 'الجولة التالية',
    'home.tours.position': 'الجولة {current} من {total}',
    'home.regionalTours': 'الجولات الإقليمية',
    'home.member.free.benefits': 'استمتع بمزيد من التخطيط بالذكاء الاصطناعي وأماكن حصرية مع عضوية رويال.',
    'home.member.royal.benefits': 'خدمات الكونسيرج وتجارب الأعضاء جاهزة للاستكشاف.',
    'home.hero.discover.kicker': 'اكتشف سريلانكا',
    'home.hero.discover.title': 'تجارب فاخرة\nذكريات خالدة',
    'home.hero.discover.sub': 'رحلات مختارة\nللمسافرين المميزين.',
    'home.hero.discover.cta': 'استكشف الآن',
    'home.hero.heritage.cta': 'عرض الوجهات',
    'home.hero.coast.cta': 'اكتشف الشواطئ',
    'home.hero.ai.cta': 'اسأل الكونسierge',
    'home.feature.itinerary.text': 'خطط رحلتك المثالية\nفي سريلانكا بالذكاء الاصطناعي',
    'home.feature.crowd.text': 'شارك واكتشف\nلحظات السفر',
    'home.editorial.kicker': 'منسق من Royal Concierge',
    'home.editorial.title': 'اختيارات فاخرة موسمية',
    'home.member.royal.eyebrow': 'عضو ROYAL',
    'home.member.free.eyebrow': 'خطة اكتشاف مجانية',
    'home.trip.kicker': 'رحلة قيد التخطيط',
    'home.trip.continue': 'متابعة التخطيط',
    'home.trip.myTrips': 'رحلاتي',
    'home.dest.central': 'المقاطعة الوسطى',
    'home.dest.southern': 'المقاطعة الجنوبية',
    'editorial.edit-sigiriya.title': 'مسار شروق سيجيريا',
  },
  fr: {
    'home.tours.browse': 'Balayer pour explorer',
    'home.tours.previous': 'Circuit précédent',
    'home.tours.next': 'Circuit suivant',
    'home.tours.position': 'Circuit {current} sur {total}',
    'home.regionalTours': 'Circuits régionaux',
    'home.member.free.benefits': 'Profitez de plus de planification IA et de lieux exclusifs avec Royal.',
    'home.member.royal.benefits': 'Votre concierge et vos expériences membres sont disponibles.',
    'home.hero.discover.cta': 'Explorer',
    'home.feature.itinerary.text': 'Planifiez votre voyage\nSri Lanka avec IA',
    'home.editorial.title': 'Selections de luxe saisonnieres',
    'home.trip.continue': 'Continuer la planification',
    'home.trip.myTrips': 'Mes voyages',
  },
  zh: {
    'home.hero.discover.kicker': '探索斯里兰卡',
    'home.hero.discover.title': '奢华体验\n永恒回忆',
    'home.hero.discover.cta': '立即探索',
    'home.feature.itinerary.text': '用AI规划\n完美斯里兰卡之旅',
    'home.editorial.title': '季节性奢华精选',
    'home.trip.continue': '继续规划',
    'home.trip.myTrips': '我的行程',
  },
  de: {
    'home.tours.browse': 'Zum Entdecken wischen',
    'home.tours.previous': 'Vorherige Tour',
    'home.tours.next': 'Nächste Tour',
    'home.tours.position': 'Tour {current} von {total}',
    'home.regionalTours': 'Regionale Touren',
    'home.member.free.benefits': 'Mit Royal erhalten Sie mehr KI-Reiseplanung und Zugang zu exklusiven Orten.',
    'home.member.royal.benefits': 'Ihr Concierge und Ihre Mitgliedserlebnisse stehen bereit.',
    'home.hero.discover.cta': 'Jetzt entdecken',
    'home.trip.continue': 'Planung fortsetzen',
    'home.trip.myTrips': 'Meine Reisen',
  },
  si: {
    'home.tours.browse': 'ගවේෂණය සඳහා ස්වයිප් කරන්න',
    'home.tours.previous': 'පෙර සංචාරය',
    'home.tours.next': 'ඊළඟ සංචාරය',
    'home.tours.position': 'සංචාරය {current} / {total}',
    'home.regionalTours': 'ප්‍රාදේශීය සංචාර',
    'home.member.free.benefits': 'Royal සාමාජිකත්වය සමඟ වැඩි AI සැලසුම් සහ විශේෂ ස්ථාන භුක්ති විඳින්න.',
    'home.member.royal.benefits': 'ඔබේ කොන්සියර්ජ් සහ සාමාජික අත්දැකීම් සූදානම්.',
    'home.trip.continue': 'සැලසුම දිගට',
    'home.trip.myTrips': 'මගේ ගමන්',
  },
  ja: {
    'home.hero.discover.cta': '今すぐ探索',
    'home.trip.continue': '計画を続ける',
    'home.trip.myTrips': 'マイトリップ',
  },
  ru: {
    'home.hero.discover.cta': 'Исследовать',
    'home.trip.continue': 'Продолжить планирование',
    'home.trip.myTrips': 'Мои поездки',
  },
  ko: {
    'home.hero.discover.cta': '지금 탐색',
    'home.trip.continue': '계획 계속',
    'home.trip.myTrips': '내 여행',
  },
  pl: {
    'home.trip.continue': 'Kontynuuj planowanie',
    'home.trip.myTrips': 'Moje wycieczki',
  },
  hi: {
    'home.trip.continue': 'योजना जारी रखें',
    'home.trip.myTrips': 'मेरी यात्राएँ',
  },
  ta: {
    'home.tours.browse': 'ஆராய ஸ்வைப் செய்யவும்',
    'home.tours.previous': 'முந்தைய சுற்றுலா',
    'home.tours.next': 'அடுத்த சுற்றுலா',
    'home.tours.position': 'சுற்றுலா {current} / {total}',
    'home.regionalTours': 'பிராந்திய சுற்றுலாக்கள்',
    'home.member.free.benefits': 'Royal உறுப்பினர் திட்டத்துடன் கூடுதல் AI திட்டமிடல் மற்றும் சிறப்பு இடங்களைப் பெறுங்கள்.',
    'home.member.royal.benefits': 'உங்கள் பயண உதவியும் உறுப்பினர் அனுபவங்களும் தயாராக உள்ளன.',
    'home.trip.continue': 'திட்டம் தொடரவும்',
    'home.trip.myTrips': 'என் பயணங்கள்',
  },
};

export type HomeTranslator = ReturnType<typeof createHomeTranslator>;

export function createHomeTranslator(language: MobileLanguage) {
  const dictionary = localized[language] || {};
  return (key: HomeTranslationKey, vars?: Record<string, string | number>) => {
    const template = dictionary[key] || en[key] || key;
    if (!vars) return template;
    return Object.entries(vars).reduce(
      (text, [name, value]) => text.replace(`{${name}}`, String(value)),
      template,
    );
  };
}

type HeroSlideKey = 'discover' | 'heritage' | 'coast' | 'ai';

export function getHeroSlides(t: HomeTranslator) {
  const keys: HeroSlideKey[] = ['discover', 'heritage', 'coast', 'ai'];
  return keys.map((key) => ({
    kicker: t(`home.hero.${key}.kicker` as HomeTranslationKey),
    title: t(`home.hero.${key}.title` as HomeTranslationKey),
    sub: t(`home.hero.${key}.sub` as HomeTranslationKey),
    cta: t(`home.hero.${key}.cta` as HomeTranslationKey),
  }));
}

export function localizeEditorialPicks(picks: HomeEditorialPick[], t: HomeTranslator): HomeEditorialPick[] {
  return picks.map((pick) => ({
    ...pick,
    kicker: t(`editorial.${pick.id}.kicker` as HomeTranslationKey),
    title: t(`editorial.${pick.id}.title` as HomeTranslationKey),
    subtitle: t(`editorial.${pick.id}.subtitle` as HomeTranslationKey),
    tag: t(`editorial.${pick.id}.tag` as HomeTranslationKey),
  }));
}

export function getSeasonalHomeLabel(t: HomeTranslator, date = new Date()) {
  const month = date.getMonth();
  if (month >= 11 || month <= 3) return t('home.season.peak');
  if (month >= 4 && month <= 8) return t('home.season.east');
  return t('home.season.shoulder');
}

export function getMemberHomeCopy(t: HomeTranslator, subStatus: 'free' | 'royal', name: string) {
  const first = name.split(' ')[0] || t('home.defaultName');
  if (subStatus === 'royal') {
    return {
      eyebrow: t('home.member.royal.eyebrow'),
      title: t('home.member.royal.title', { name: first }),
      cta: t('home.member.royal.cta'),
    };
  }
  return {
    eyebrow: t('home.member.free.eyebrow'),
    title: t('home.member.free.title', { name: first }),
    cta: t('home.member.free.cta'),
  };
}

export function formatTripMeta(t: HomeTranslator, style: string, dayCount: number) {
  const dayLabel = dayCount === 1 ? t('home.trip.metaDay') : t('home.trip.metaDays');
  return t('home.trip.meta', { style, days: dayCount, dayLabel });
}

export function formatInquirySummary(t: HomeTranslator, style: string, dayCount: number) {
  const dayLabel = dayCount === 1 ? t('home.trip.metaDay') : t('home.trip.metaDays');
  return t('home.inquiry.summary', { style, days: dayCount, dayLabel });
}
