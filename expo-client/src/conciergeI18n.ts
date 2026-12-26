import type { MobileLanguage } from './mobileI18n';

export type ConciergeTranslationKey =
  | 'concierge.kicker.live'
  | 'concierge.kicker.fallback'
  | 'concierge.kicker.default'
  | 'concierge.badge.live'
  | 'concierge.badge.fallback'
  | 'concierge.badge.default'
  | 'concierge.welcome'
  | 'concierge.quickStarts'
  | 'concierge.prompt.1'
  | 'concierge.prompt.2'
  | 'concierge.prompt.3'
  | 'concierge.prompt.4'
  | 'concierge.intel.route'
  | 'concierge.intel.hotels'
  | 'concierge.intel.vehicle'
  | 'concierge.intel.safety'
  | 'concierge.inputPlaceholder'
  | 'concierge.typing'
  | 'concierge.saveInline'
  | 'concierge.requestQuote'
  | 'concierge.saveLatest'
  | 'concierge.note'
  | 'concierge.upgrade'
  | 'concierge.saveSuccessTitle'
  | 'concierge.saveSuccessText'
  | 'concierge.saveFailTitle'
  | 'concierge.saveFailText'
  | 'concierge.contactPanelTitle'
  | 'concierge.contactPanelText'
  | 'concierge.sendWhatsApp'
  | 'concierge.sendEmail'
  | 'concierge.contactPanelClose'
  | 'concierge.contactPanelEmpty'
  | 'concierge.section.route'
  | 'concierge.section.days'
  | 'concierge.section.hotels'
  | 'concierge.section.vehicle'
  | 'concierge.section.halal'
  | 'concierge.section.safety'
  | 'concierge.section.quote'
  | 'concierge.section.note'
  | 'concierge.plan.title'
  | 'concierge.plan.style'
  | 'concierge.plan.disclaimer'
  | 'concierge.plan.summaryTitle'
  | 'concierge.plan.refineAfternoon'
  | 'concierge.plan.quoteEvening';

const en: Record<ConciergeTranslationKey, string> = {
  'concierge.kicker.live': 'LIVE CONCIERGE',
  'concierge.kicker.fallback': 'QUOTE-READY FALLBACK',
  'concierge.kicker.default': 'ROYAL AI CONCIERGE',
  'concierge.badge.live': 'LIVE ROYAL ADVISOR',
  'concierge.badge.fallback': 'CURATED ROYAL ADVISOR',
  'concierge.badge.default': 'ROYAL ADVISOR',
  'concierge.welcome': 'Welcome to your Royal Concierge. Tell me your arrival date, region, travelers, food preference, and budget — I will shape it into a quote-ready Sri Lanka plan.',
  'concierge.quickStarts': 'Quote-ready quick starts',
  'concierge.prompt.1': '3-day Eastern Coast tour with beaches & seafood',
  'concierge.prompt.2': 'Plan a 7 day luxury family route with chauffeur',
  'concierge.prompt.3': 'Northern Sri Lanka Jaffna & islands 4-day route',
  'concierge.prompt.4': 'Quote-ready honeymoon plan under a luxury budget',
  'concierge.intel.route': 'Route',
  'concierge.intel.hotels': 'Hotels',
  'concierge.intel.vehicle': 'Vehicle',
  'concierge.intel.safety': 'Safety',
  'concierge.inputPlaceholder': 'Example: 3-day Eastern tour, couple, seafood...',
  'concierge.typing': 'Royal Concierge is preparing a quote-ready answer...',
  'concierge.saveInline': 'Save to My Trips',
  'concierge.requestQuote': 'Request quote',
  'concierge.saveLatest': 'Save to My Trips',
  'concierge.note': 'Inquiry-ready plans only — not confirmed booking or payment.',
  'concierge.upgrade': 'Upgrade',
  'concierge.saveSuccessTitle': 'Plan saved',
  'concierge.saveSuccessText': 'The concierge plan was added to My Trips.',
  'concierge.saveFailTitle': 'Save failed',
  'concierge.saveFailText': 'Please try again in a moment.',
  'concierge.contactPanelTitle': 'Send this to our concierge team',
  'concierge.contactPanelText': "This chat is inquiry-ready planning only — nothing is booked automatically. Send your plan below and a Royal concierge will follow up with real availability and pricing.",
  'concierge.sendWhatsApp': 'Send via WhatsApp',
  'concierge.sendEmail': 'Send via Email',
  'concierge.contactPanelClose': 'Close',
  'concierge.contactPanelEmpty': 'Chat with the concierge first so there is a plan to send.',
  'concierge.section.route': 'Best route',
  'concierge.section.days': 'Day-by-day outline',
  'concierge.section.hotels': 'Hotel style',
  'concierge.section.vehicle': 'Chauffeur/vehicle',
  'concierge.section.halal': 'Dining & travel notes',
  'concierge.section.safety': 'Safety/weather notes',
  'concierge.section.quote': 'Quote summary',
  'concierge.section.note': 'Royal note',
  'concierge.plan.title': 'Royal Concierge Plan',
  'concierge.plan.style': 'Luxury concierge inquiry',
  'concierge.plan.disclaimer': 'Inquiry-ready plan, not a confirmed booking or final price.',
  'concierge.plan.summaryTitle': 'Concierge summary',
  'concierge.plan.refineAfternoon': 'Refine route, hotel style, and traveler preferences.',
  'concierge.plan.quoteEvening': 'Prepare quote details when ready.',
};

const localized: Partial<Record<MobileLanguage, Partial<Record<ConciergeTranslationKey, string>>>> = {
  ar: {
    'concierge.kicker.default': 'كونسierge AI ملكي',
    'concierge.welcome': 'مرحباً. أخبرني بتاريخ الوصول، عدد المسافرين، الطعام الحلال أو العائلة، الميزانية، والمدن المفضلة. سأحولها إلى خطة جاهزة لطلب السعر.',
    'concierge.quickStarts': 'ابدأ بطلب جاهز',
    'concierge.prompt.1': 'أصل إلى كولومبو 14 يونيو وأحتاج طعام حلال مع زوجتي',
    'concierge.prompt.2': 'خطط رحلة عائلية فاخرة 7 أيام مع سائق',
    'concierge.prompt.3': 'شاطئ وسفاري وجالي مع فنادق فاخرة',
    'concierge.prompt.4': 'خطة شهر عسل جاهزة لطلب السعر',
    'concierge.inputPlaceholder': 'مثال: أصل 14 يونيو، زوجان، طعام حلال...',
    'concierge.typing': 'يجهز المساعد خطة قابلة لطلب السعر...',
    'concierge.saveInline': 'حفظ في رحلاتي',
    'concierge.requestQuote': 'طلب عرض سعر',
    'concierge.saveLatest': 'حفظ في رحلاتي',
    'concierge.note': 'خطة جاهزة لطلب السعر — وليست حجزاً مؤكداً.',
    'concierge.saveSuccessTitle': 'تم حفظ الخطة',
    'concierge.saveSuccessText': 'تمت إضافة خطة المساعد إلى My Trips.',
    'concierge.saveFailTitle': 'تعذر الحفظ',
    'concierge.saveFailText': 'حاول مرة أخرى بعد قليل.',
    'concierge.section.route': 'أفضل مسار',
    'concierge.section.days': 'خطة الأيام',
    'concierge.section.hotels': 'الفنادق',
    'concierge.section.vehicle': 'السيارة والسائق',
    'concierge.section.halal': 'ملاحظات حلال',
    'concierge.section.safety': 'ملاحظات الأمان',
    'concierge.section.quote': 'ملخص طلب السعر',
    'concierge.section.note': 'ملاحظة ملكية',
    'concierge.plan.title': 'خطة من المساعد الملكي',
    'concierge.plan.style': 'طلب استشارة فاخر',
    'concierge.plan.disclaimer': 'خطة جاهزة لطلب السعر — وليست حجزاً مؤكداً.',
    'concierge.plan.summaryTitle': 'ملخص المساعد',
  },
  fr: {
    'concierge.quickStarts': 'Demarrages rapides',
    'concierge.inputPlaceholder': 'Ex: arrivee 14 juin, couple, halal...',
    'concierge.note': 'Plans pour devis uniquement — pas de reservation confirmee.',
    'concierge.section.route': 'Meilleur itineraire',
    'concierge.section.quote': 'Resume devis',
  },
  zh: {
    'concierge.quickStarts': '快速开始',
    'concierge.inputPlaceholder': '例如：6月14日抵达，夫妻，清真饮食...',
    'concierge.note': '仅供询价方案 — 非确认预订。',
    'concierge.section.route': '推荐路线',
    'concierge.section.quote': '报价摘要',
  },
  de: {
    'concierge.quickStarts': 'Schnellstart',
    'concierge.note': 'Nur Anfrage-Plaene — keine bestaetigte Buchung.',
    'concierge.section.route': 'Beste Route',
    'concierge.section.quote': 'Angebotsuebersicht',
  },
  ja: {
    'concierge.quickStarts': 'クイックスタート',
    'concierge.note': '見積もり用プラン — 確定予約ではありません。',
    'concierge.section.route': 'おすすめルート',
    'concierge.section.quote': '見積もり概要',
  },
  ru: {
    'concierge.quickStarts': 'Быстрый старт',
    'concierge.note': 'Только планы для запроса — не подтвержденное бронирование.',
    'concierge.section.route': 'Лучший маршрут',
    'concierge.section.quote': 'Сводка запроса',
  },
  ko: {
    'concierge.quickStarts': '빠른 시작',
    'concierge.note': '견적용 계획 — 확정 예약이 아닙니다.',
    'concierge.section.route': '추천 루트',
    'concierge.section.quote': '견적 요약',
  },
  si: {
    'concierge.saveInline': 'මගේ ගමන් වලට සුරකින්න',
  },
  ta: {
    'concierge.saveInline': 'என் பயணங்களில் சேமி',
  },
  hi: {
    'concierge.saveInline': 'मेरी यात्राओं में सहेजें',
  },
  pl: {
    'concierge.quickStarts': 'Szybki start',
  },
};

export type ConciergeTranslator = ReturnType<typeof createConciergeTranslator>;

export function createConciergeTranslator(language: MobileLanguage) {
  const dictionary = localized[language] || {};
  return (key: ConciergeTranslationKey) => dictionary[key] || en[key] || key;
}

export function conciergeQuickPrompts(t: ConciergeTranslator) {
  return [
    t('concierge.prompt.1'),
    t('concierge.prompt.2'),
    t('concierge.prompt.3'),
    t('concierge.prompt.4'),
  ];
}

export function conciergeKicker(t: ConciergeTranslator, mode: 'local' | 'live' | 'fallback') {
  if (mode === 'live') return t('concierge.kicker.live');
  if (mode === 'fallback') return t('concierge.kicker.fallback');
  return t('concierge.kicker.default');
}

export function conciergeBadge(t: ConciergeTranslator, source?: 'live' | 'fallback' | 'local') {
  if (source === 'live') return t('concierge.badge.live');
  if (source === 'fallback') return t('concierge.badge.fallback');
  return t('concierge.badge.default');
}

export function welcomeMessage(t: ConciergeTranslator) {
  return t('concierge.welcome');
}

type ConciergeSectionKey = 'route' | 'days' | 'hotels' | 'vehicle' | 'halal' | 'safety' | 'quote';

function sectionLine(t: ConciergeTranslator, key: ConciergeSectionKey, body: string) {
  return `${t(`concierge.section.${key}`)}: ${body}`;
}

function joinSections(t: ConciergeTranslator, sections: Record<ConciergeSectionKey, string>) {
  return (Object.keys(sections) as ConciergeSectionKey[]).map((key) => sectionLine(t, key, sections[key])).join('\n');
}

export function buildConciergeLocalReply(prompt: string, language: MobileLanguage) {
  const t = createConciergeTranslator(language);
  const lower = prompt.toLowerCase();

  if (language === 'ar') {
    if (prompt.includes('حلال') || prompt.includes('زوج') || prompt.includes('عائل')) {
      return joinSections(t, {
        route: 'كولومبو → كاندي → نوارا إليا → بنتوتا أو جالي.',
        days: 'وصول هادئ في كولومبو، ثقافة كاندي، مزارع الشاي، ثم ساحل فاخر للاسترخاء.',
        hotels: 'فنادق 5 نجوم أو فيلا خاصة مع خصوصية عالية وخدمة عائلية.',
        vehicle: 'سيارة خاصة مع سائق يتحدث الإنجليزية، وتوقفات مريحة للصلاة والطعام.',
        halal: 'نختار مطاعم حلال أو مأكولات بحرية/نباتية موثوقة ونرتب الوجبات مسبقاً.',
        safety: 'تجنب الرحلات الطويلة جداً في يوم واحد، واترك وقتاً كافياً بين المدن.',
        quote: 'تاريخ الوصول، عدد المسافرين، مستوى الفندق، نوع السيارة، ومدة الرحلة مطلوبة لإرسال عرض رسمي.',
      });
    }
    if (prompt.includes('سفاري') || prompt.includes('شاطئ')) {
      return joinSections(t, {
        route: 'كولومبو → جالي → ميريسا أو بنتوتا → يالا أو أوداوالاوي.',
        days: 'ساحل جنوبي فاخر، قلعة جالي، يوم استرخاء، ثم سفاري خاص في الصباح الباكر.',
        hotels: 'منتجع شاطئي فاخر مع ليلة سفاري لودج أو فيلا قريبة من الحديقة.',
        vehicle: 'سيارة خاصة طوال الرحلة مع جيب سفاري منفصل داخل الحديقة.',
        halal: 'نرتب وجبات مناسبة للعائلة ونؤكد توقيتات الراحة.',
        safety: 'نوصي بسفاري صباحي، ملابس خفيفة، ومراجعة حالة البحر قبل أنشطة القوارب.',
        quote: 'نحتاج الشهر، عدد المسافرين، فئة الفندق، وهل تفضلون ميريسا أم بنتوتا.',
      });
    }
    return joinSections(t, {
      route: 'كولومبو → سيجيريا → كاندي → إيلا → جالي والساحل الجنوبي.',
      days: 'وصول VIP، تراث وثقافة، منطقة الشاي، ثم نهاية شاطئية فاخرة.',
      hotels: 'مزيج من منتجع تراثي، بنغل شاي، وفيلا ساحلية.',
      vehicle: 'سيارة خاصة مريحة مع سائق وخطة توقفات قصيرة.',
      halal: 'ننسق وجبات مناسبة للمسافرين ونبقي أيام السفر متوازنة.',
      safety: 'تجنب الرحلات الطويلة جداً في يوم واحد، واترك وقتاً كافياً بين المدن.',
      quote: 'أرسل تاريخ الوصول، عدد الأيام، عدد المسافرين، والميزانية التقريبية.',
    });
  }

  const foodNote = lower.includes('seafood')
    ? 'Curate fresh Indian Ocean seafood dining — lagoon crab, grilled prawns, and beachfront catch-of-the-day restaurants.'
    : lower.includes('vegetarian') || lower.includes('vegan')
      ? 'Curate authentic Sri Lankan vegetarian curries, organic farm-to-table kitchens, and plant-based resort menus.'
      : lower.includes('halal')
        ? 'Prioritize halal-certified restaurants, family-friendly resorts, and flexible prayer and rest stops.'
        : 'Curate top local and international dining along your route with comfortable, unhurried daily pacing.';

  if (lower.includes('east') || lower.includes('trincomalee') || lower.includes('pasikuda') || lower.includes('nilaveli') || lower.includes('arugam')) {
    return joinSections(t, {
      route: 'Trincomalee & Nilaveli Beach → Pigeon Island Marine Park → Pasikuda Bay (or Arugam Bay extension).',
      days: 'Day 1: Arrive on the East Coast (Nilaveli / Pasikuda) for sunset beachfront relaxation. Day 2: Morning Pigeon Island coral snorkeling and Trincomalee harbour viewpoints. Day 3: Calm lagoon swim in Pasikuda and scenic return or hill-country connection.',
      hotels: 'Uga Jungle Beach Trincomalee, Karpaha Sands or Uga Bay Pasikuda, and luxury east-coast beachfront villas.',
      vehicle: 'Executive SUV or luxury van with dedicated long-distance chauffeur for smooth cross-island transfers.',
      halal: foodNote,
      safety: 'Best season is May to September when east-coast seas are crystal clear and calm for snorkeling.',
      quote: 'Share your dates, traveler count, and whether you prefer Nilaveli, Pasikuda, or Arugam Bay to prepare your quote.',
    });
  }
  if (lower.includes('north') || lower.includes('jaffna') || lower.includes('delft') || lower.includes('mannar')) {
    return joinSections(t, {
      route: 'Jaffna Fort & Library → Nallur Kandaswamy Temple → Delft Island → Mannar Island.',
      days: 'Day 1: Arrive in Jaffna and explore Jaffna Fort & lagoon causeways. Day 2: Nallur Temple, northern markets, and Point Pedro coast. Day 3: Morning boat crossing to Delft Island for wild ponies & coral walls, returning via Mannar.',
      hotels: 'Jetwing Jaffna, Fox Jaffna, or The Thinnai boutique suites.',
      vehicle: 'Private Executive SUV or Luxury Van (optional domestic flight to Jaffna available).',
      halal: foodNote,
      safety: 'Best season is February to September; start temple and island crossings early to beat midday heat.',
      quote: 'Share your travel dates, group size, and hotel preference to finalize a Northern Heritage quote.',
    });
  }
  if (lower.includes('hill') || lower.includes('ella') || lower.includes('tea') || lower.includes('nuwara')) {
    return joinSections(t, {
      route: 'Kandy (Temple of the Tooth) → Nuwara Eliya Tea Estates → Scenic Highland Train → Ella (Nine Arch Bridge).',
      days: 'Day 1: Kandy culture & botanical gardens. Day 2: Tea plantations & Nuwara Eliya bungalows. Day 3: Iconic scenic train to Ella, Nine Arch Bridge, and Little Adam’s Peak sunset.',
      hotels: 'Ceylon Tea Trails, 98 Acres Resort Ella, and boutique Kandy hillside sanctuaries.',
      vehicle: 'Mountain-ready Executive SUV with experienced highland chauffeur (luggage transferred while you ride the train).',
      halal: foodNote,
      safety: 'Pack a light jacket for cool highland evenings and allow relaxed timing on winding mountain roads.',
      quote: 'Confirm dates, travelers, and whether you want first-class scenic train seats included in your quote.',
    });
  }
  if (lower.includes('halal') || lower.includes('wife') || lower.includes('family')) {
    return joinSections(t, {
      route: 'Colombo arrival → Kandy culture → Nuwara Eliya tea country → Bentota or Galle coast.',
      days: 'Soft arrival near Colombo, Temple of the Tooth and viewpoints in Kandy, tea estates and cool weather in Nuwara Eliya, then a relaxed beach finale.',
      hotels: '5-star city comfort, a colonial tea-country hotel, and a private beach resort or villa with privacy.',
      vehicle: 'Private sedan for couples or van for families, with flexible prayer, dining, and photo stops.',
      halal: 'Prioritize halal-friendly restaurants, seafood or vegetarian alternatives, slower travel days, and family-safe evening plans.',
      safety: 'Keep transfers comfortable and avoid overloading single travel days.',
      quote: 'Arrival date, travelers, hotel level, vehicle type, meal preferences, and final city are enough to prepare an inquiry quote.',
    });
  }
  if (lower.includes('safari') || lower.includes('beach') || lower.includes('galle')) {
    return joinSections(t, {
      route: 'Colombo → Galle Fort → Mirissa or Bentota → Yala or Udawalawe safari.',
      days: 'Coastal drive, Galle heritage walk, luxury beach day, private safari morning, then return with a relaxed buffer.',
      hotels: 'Boutique Galle fort stay, premium beach resort, and safari lodge or nearby villa depending on comfort level.',
      vehicle: 'Private chauffeur vehicle for transfers, plus a separate licensed safari jeep for the park.',
      halal: 'Plan family-friendly dining and flexible rest stops along the coast.',
      safety: 'Start safari early, keep beach activities weather-dependent, and avoid overloading the coastal day.',
      quote: 'Confirm month, guest count, preferred beach area, and whether safari should be Yala or Udawalawe.',
    });
  }
  if (lower.includes('honeymoon') || lower.includes('luxury')) {
    return joinSections(t, {
      route: 'Colombo VIP arrival → Sigiriya retreat → Kandy → Ella or Hatton → Galle coast.',
      days: 'Heritage and private dining, scenic hill country, tea estate luxury, then a slow beach ending near Galle or Bentota.',
      hotels: 'Private plunge-pool resort, tea bungalow, and coastal suite with romantic dining options.',
      vehicle: 'Premium private car with scenic stops and luggage support throughout.',
      halal: 'Match dining style to traveler preferences and keep evenings unhurried.',
      safety: 'Keep long drives split across regions and avoid tight same-day hill-country transfers.',
      quote: 'Travel month, number of nights, hotel category, honeymoon extras, and budget range are needed for a refined inquiry.',
    });
  }
  return joinSections(t, {
    route: 'Colombo VIP arrival → Sigiriya heritage → Kandy culture → Ella tea country → Galle Fort and south coast.',
    days: 'Arrival recovery, cultural triangle, hill-country scenery, then premium coastal relaxation.',
    hotels: 'Luxury city hotel, nature resort, tea bungalow, and boutique beach property.',
    vehicle: 'Private chauffeur car or van with scenic stops and flexible timing.',
    halal: 'Align dining and pacing with traveler preferences when relevant.',
    safety: 'Avoid rushed transfers, keep safari and beach plans weather-aware, and leave buffer time before departure.',
    quote: 'Share dates, travelers, hotel level, interests, and preferred pace to turn this into an inquiry-ready proposal.',
  });
}

export function conciergeSectionTitle(t: ConciergeTranslator, normalizedHeading: string) {
  const aliases: Record<string, ConciergeTranslationKey> = {
    'best route': 'concierge.section.route',
    'day-by-day outline': 'concierge.section.days',
    'hotel style': 'concierge.section.hotels',
    'chauffeur/vehicle': 'concierge.section.vehicle',
    'halal/family notes': 'concierge.section.halal',
    'safety/weather notes': 'concierge.section.safety',
    'quote summary': 'concierge.section.quote',
    'أفضل مسار': 'concierge.section.route',
    'خطة الأيام': 'concierge.section.days',
    'الفنادق': 'concierge.section.hotels',
    'السيارة والسائق': 'concierge.section.vehicle',
    'ملاحظات حلال': 'concierge.section.halal',
    'ملاحظات الأمان': 'concierge.section.safety',
    'ملخص طلب السعر': 'concierge.section.quote',
  };
  const key = aliases[normalizedHeading];
  return key ? t(key) : undefined;
}
