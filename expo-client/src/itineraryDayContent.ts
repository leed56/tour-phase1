import type { MobileLanguage } from './mobileI18n';
import type { TravelStyleKey } from './itineraryI18n';

export type DayContentKey =
  | 'day.label'
  | 'day.heading'
  | 'day.morningGeneric'
  | 'day.evening'
  | 'day.chauffeur'
  | 'day.hotelGeneric'
  | 'day.hotelNamed'
  | 'day.flexTitle'
  | 'day.flexText'
  | 'day.disclaimer'
  | 'day.exportMeta'
  | 'day.routeSuffix'
  | 'rh1.label'
  | 'rh1.title'
  | 'rh1.text'
  | 'rh2.label'
  | 'rh2.title'
  | 'rh2.text'
  | 'rh3.label'
  | 'rh3.title'
  | 'rh3.text'
  | 'cs1.label'
  | 'cs1.title'
  | 'cs1.text'
  | 'cs2.label'
  | 'cs2.title'
  | 'cs2.text'
  | 'cs3.label'
  | 'cs3.title'
  | 'cs3.text'
  | 'tc1.label'
  | 'tc1.title'
  | 'tc1.text'
  | 'tc2.label'
  | 'tc2.title'
  | 'tc2.text'
  | 'tc3.label'
  | 'tc3.title'
  | 'tc3.text'
  | 'fc1.label'
  | 'fc1.title'
  | 'fc1.text'
  | 'fc2.label'
  | 'fc2.title'
  | 'fc2.text'
  | 'fc3.label'
  | 'fc3.title'
  | 'fc3.text';

const en: Record<DayContentKey, string> = {
  'day.label': 'Day {n}',
  'day.heading': 'DAY {n}',
  'day.morningGeneric': 'Private transfer with scenic stops and relaxed check-in pace.',
  'day.evening': 'Relaxed evening with private dining or sunset stop.',
  'day.chauffeur': 'Private chauffeur with scenic comfort stops and flexible timing.',
  'day.hotelGeneric': 'Suggested stay: boutique luxury hotel or private villa matched to route pace.',
  'day.hotelNamed': 'Suggested stay: {hotel}',
  'day.flexTitle': 'Flexible luxury day',
  'day.flexText': 'Private transfer, scenic lunch stop, boutique stay and relaxed evening.',
  'day.disclaimer': 'Inquiry-ready plan, not a confirmed booking or final price.',
  'day.exportMeta': '{start} · {days} days · {travelers} travelers',
  'day.routeSuffix': ' Route',
  'rh1.label': 'Day 1',
  'rh1.title': 'Colombo VIP arrival',
  'rh1.text': 'Airport meet, luxury check-in and sunset dining.',
  'rh2.label': 'Day 2',
  'rh2.title': 'Sigiriya royal heritage',
  'rh2.text': 'Private guide, sunrise climb and boutique stay.',
  'rh3.label': 'Day 3',
  'rh3.title': 'Kandy culture route',
  'rh3.text': 'Temple visit, scenic drive and hill-country hotel.',
  'cs1.label': 'Day 1',
  'cs1.title': 'Galle Fort boutique arrival',
  'cs1.text': 'Private transfer, fort walk, ocean dinner.',
  'cs2.label': 'Day 2',
  'cs2.title': 'South coast villa stay',
  'cs2.text': 'Mirissa or Bentota beach, spa and sunset.',
  'cs3.label': 'Day 3',
  'cs3.title': 'Yala safari luxury camp',
  'cs3.text': 'Private jeep safari, wildlife guide and camp dinner.',
  'tc1.label': 'Day 1',
  'tc1.title': 'Kandy cultural welcome',
  'tc1.text': 'Temple visit, garden walk and luxury hotel.',
  'tc2.label': 'Day 2',
  'tc2.title': 'Tea estate bungalow',
  'tc2.text': 'Scenic drive, tea tasting and cool weather stay.',
  'tc3.label': 'Day 3',
  'tc3.title': 'Ella slow luxury',
  'tc3.text': 'Nine Arch Bridge, viewpoints and relaxed dining.',
  'fc1.label': 'Day 1',
  'fc1.title': 'Colombo soft arrival',
  'fc1.text': 'Airport pickup, easy check-in and family dinner.',
  'fc2.label': 'Day 2',
  'fc2.title': 'Kandy family route',
  'fc2.text': 'Short cultural stops, private van and child-friendly hotel.',
  'fc3.label': 'Day 3',
  'fc3.title': 'Bentota beach comfort',
  'fc3.text': 'Slow beach day, pool villa and optional boat safari.',
};

const stylePrefix: Record<TravelStyleKey, string> = {
  'Royal Heritage': 'rh',
  'Coast & Safari': 'cs',
  'Tea Country': 'tc',
  'Family Comfort': 'fc',
};

const localized: Partial<Record<MobileLanguage, Partial<Record<DayContentKey, string>>>> = {
  ar: {
    'day.label': 'اليوم {n}',
    'day.heading': 'اليوم {n}',
    'day.evening': 'مساء هادئ مع عشاء خاص أو محطة غروب.',
    'day.chauffeur': 'سائق خاص مع محطات راحة خلابة وتوقيت مرن.',
    'day.flexTitle': 'يوم فاخر مرن',
    'day.flexText': 'انتقال خاص، غداء خلاب، إقامة بوتيك ومساء مريح.',
    'rh1.label': 'اليوم 1',
    'rh1.title': 'وصول VIP إلى كولومبو',
    'rh1.text': 'استقبال المطار، دخول فاخر وعشاء عند الغروب.',
    'rh2.label': 'اليوم 2',
    'rh2.title': 'تراث سيجيريا الملكي',
    'rh2.text': 'دليل خاص، صعود وقت الشروق وإقامة بوتيك.',
    'rh3.label': 'اليوم 3',
    'rh3.title': 'طريق ثقافي إلى كاندي',
    'rh3.text': 'زيارة المعبد، طريق جميل وفندق في المرتفعات.',
  },
  fr: {
    'day.label': 'Jour {n}',
    'day.evening': 'Soiree detendue avec diner prive ou coucher de soleil.',
    'day.chauffeur': 'Chauffeur prive avec pauses panoramiques et horaires flexibles.',
    'rh1.title': 'Arrivee VIP a Colombo',
    'rh1.text': 'Accueil aeroport, check-in luxe et diner au coucher du soleil.',
    'rh2.title': 'Heritage royal de Sigiriya',
    'rh2.text': 'Guide prive, ascension a l aube et stay boutique.',
    'rh3.title': 'Route culturelle vers Kandy',
    'rh3.text': 'Visite du temple, route panoramique et hotel de montagne.',
  },
  zh: {
    'day.label': '第{n}天',
    'day.evening': '轻松傍晚，私人用餐或日落停留。',
    'day.chauffeur': '私人司机，风景休息站与灵活时间。',
    'rh1.title': '科伦坡VIP抵达',
    'rh1.text': '机场迎接、豪华入住与日落晚餐。',
    'rh2.title': '锡吉里耶皇家遗产',
    'rh2.text': '私人导游、日出攀登与精品住宿。',
    'rh3.title': '康提文化路线',
    'rh3.text': '寺庙参观、风景车程与山城酒店。',
  },
  de: {
    'day.label': 'Tag {n}',
    'day.evening': 'Entspannter Abend mit privatem Dinner oder Sonnenuntergang.',
    'day.chauffeur': 'Privater Chauffeur mit landschaftlichen Pausen.',
    'rh1.title': 'VIP-Ankunft in Colombo',
    'rh2.title': 'Konigliches Erbe Sigiriya',
    'rh3.title': 'Kulturroute nach Kandy',
  },
  si: {
    'day.label': 'දින {n}',
    'day.evening': 'පෞද්ගලික dining හෝ sunset නැවතුමක් සමඟ සන්සුන් සවස.',
    'rh1.title': 'කොළඹ VIP පැමිණීම',
    'rh2.title': 'සීගිරිය රාජකීය උරුමය',
    'rh3.title': 'කandy සංස්කෘතික මාර්ගය',
  },
  ta: {
    'day.label': 'நாள் {n}',
    'day.evening': 'தனியார் dining அல்லது sunset நிறுத்தத்துடன் அமைதியான மாலை.',
    'rh1.title': 'கொழும்பு VIP வருகை',
    'rh2.title': 'சிகிரியா அரச பாரம்பரியம்',
    'rh3.title': 'கandy கலாச்சார பாதை',
  },
  hi: {
    'day.label': 'दिन {n}',
    'day.evening': 'निजी dining या sunset स्टॉप के साथ आरामदायक शाम।',
    'rh1.title': 'कोलंबो VIP आगमन',
    'rh2.title': 'सिगिरिया रॉयल विरासत',
    'rh3.title': 'कandy सांस्कृतिक मार्ग',
  },
  ja: {
    'day.label': '{n}日目',
    'day.evening': 'プライベートディナーまたはサンセット付きのゆったりした夕方。',
    'rh1.title': 'コロンボVIP到着',
    'rh2.title': 'シギリヤ王家の遺産',
    'rh3.title': 'キャンディ文化ルート',
  },
  ru: {
    'day.label': 'День {n}',
    'day.evening': 'Спокойный вечер с ужином или закатом.',
    'rh1.title': 'VIP-прибытие в Коломбо',
    'rh2.title': 'Королевское наследие Сигирии',
    'rh3.title': 'Культурный маршрут в Кandy',
  },
  ko: {
    'day.label': '{n}일차',
    'day.evening': '프라이빗 다이닝 또는 일몰과 함께하는 여유로운 저녁.',
    'rh1.title': '콜롬보 VIP 도착',
    'rh2.title': '시기리야 왕실 유산',
    'rh3.title': '캔디 문화 루트',
  },
  pl: {
    'day.label': 'Dzien {n}',
    'day.evening': 'Spokojny wieczor z prywatna kolacja lub zachodem slonca.',
    'rh1.title': 'VIP przyjazd do Colombo',
    'rh2.title': 'Krolewskie dziedzictwo Sigiriya',
    'rh3.title': 'Trasa kulturalna do Kandy',
  },
};

export type DayContentTranslator = ReturnType<typeof createDayContentTranslator>;

export function createDayContentTranslator(language: MobileLanguage) {
  const dictionary = localized[language] || {};
  return (key: DayContentKey, vars?: Record<string, string | number>) => {
    const template = dictionary[key] || en[key] || key;
    if (!vars) return template;
    return Object.entries(vars).reduce(
      (text, [name, value]) => text.replace(`{${name}}`, String(value)),
      template,
    );
  };
}

export function buildStyleDays(
  t: DayContentTranslator,
  style: TravelStyleKey,
  count: number,
): string[][] {
  const prefix = stylePrefix[style];
  const base: string[][] = [];
  for (let i = 1; i <= 3; i += 1) {
    base.push([
      t(`${prefix}${i}.label` as DayContentKey),
      t(`${prefix}${i}.title` as DayContentKey),
      t(`${prefix}${i}.text` as DayContentKey),
    ]);
  }
  while (base.length < count) {
    const next = base.length + 1;
    base.push([
      t('day.label', { n: next }),
      t('day.flexTitle'),
      t('day.flexText'),
    ]);
  }
  return base.slice(0, count);
}

export function dayHeading(t: DayContentTranslator, dayNumber: number) {
  return t('day.heading', { n: String(dayNumber).padStart(2, '0') });
}

export function morningNote(t: DayContentTranslator) {
  return t('day.morningGeneric');
}

export function eveningNote(t: DayContentTranslator) {
  return t('day.evening');
}

export function chauffeurNote(t: DayContentTranslator) {
  return t('day.chauffeur');
}

export function hotelNote(t: DayContentTranslator, hotel?: string) {
  if (hotel) return t('day.hotelNamed', { hotel });
  return t('day.hotelGeneric');
}

export function itineraryDisclaimer(t: DayContentTranslator) {
  return t('day.disclaimer');
}

export function exportMetaLine(
  t: DayContentTranslator,
  start: string,
  days: number,
  travelers: number,
) {
  return t('day.exportMeta', { start, days, travelers });
}

export function routeTitleSuffix(t: DayContentTranslator) {
  return t('day.routeSuffix');
}
