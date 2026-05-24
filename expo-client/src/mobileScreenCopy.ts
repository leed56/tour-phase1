import { MobileLanguage } from './mobileI18n';

type ScreenCopy = {
  title: string;
  text: string;
};

type ItineraryCopy = ScreenCopy & {
  smartRoutes: string;
  samplePreview: string;
  matchedPois: string;
  days: string;
};

type FeedCopy = ScreenCopy & {
  posts: string[];
};

const en = {
  map: {
    title: 'Sri Lanka Journey Map',
    text: 'Preview Colombo, Sigiriya, Kandy, Ella and Galle as a premium route.',
  },
  ai: {
    title: 'AI Concierge',
    text: 'Ask for beach stays, chauffeur tours, halal routes, safari and hill-country plans.',
  },
  feed: {
    title: 'Luxury Crowd Feed',
    text: 'Live-style guest tips and destination updates. Real community feed can connect later.',
    posts: [
      'Galle Fort sunset walk is calm today.',
      'Ella Nine Arch Bridge is best before 9 AM.',
      'Bentota beach weather is perfect for villa guests.',
    ],
  },
  itinerary: {
    title: 'AI Luxury Itinerary',
    text: 'Preview a premium Sri Lanka route. Later this will connect to Gemini itinerary generation.',
    smartRoutes: 'Smart route suggestions',
    samplePreview: 'Sample day-by-day preview',
    matchedPois: 'matched premium POIs',
    days: 'days',
  },
};

const localized: Partial<Record<MobileLanguage, typeof en>> = {
  ar: {
    map: { title: 'خريطة رحلة سريلانكا', text: 'معاينة طريق فاخر بين كولومبو وسيجيريا وكاندي وإيلا وجالي.' },
    ai: { title: 'مساعد السفر الذكي', text: 'اسأل عن الشواطئ والسائق الخاص والرحلات الحلال والسفاري والمرتفعات.' },
    feed: { title: 'تحديثات السفر الفاخرة', text: 'نصائح ضيوف وتحديثات وجهات. سيتم ربط المجتمع الحقيقي لاحقاً.', posts: ['ممشى غالي وقت الغروب هادئ اليوم.', 'جسر إيلا الأفضل قبل الساعة 9 صباحاً.', 'طقس بنتوتا مناسب لضيوف الفلل.'] },
    itinerary: { title: 'برنامج سفر فاخر بالذكاء الاصطناعي', text: 'معاينة طريق فاخر في سريلانكا. لاحقاً سيتم ربط Gemini.', smartRoutes: 'اقتراحات طرق ذكية', samplePreview: 'معاينة يومية', matchedPois: 'أماكن فاخرة مطابقة', days: 'أيام' },
  },
  ta: {
    map: { title: 'இலங்கை பயண வரைபடம்', text: 'கொழும்பு, சிகிரியா, கண்டி, எல்ல, காலி ஆகியவற்றை பிரீமியம் பயண பாதையாக காணுங்கள்.' },
    ai: { title: 'AI பயண உதவியாளர்', text: 'கடற்கரை, சாரதி, ஹலால் வழிகள், சபாரி, மலைநாடு திட்டங்களை கேளுங்கள்.' },
    feed: { title: 'லக்ஷரி பயண தகவல்கள்', text: 'விருந்தினர் குறிப்புகள் மற்றும் இடங்களின் புதுப்பிப்புகள். உண்மையான community feed பின்னர் வரும்.', posts: ['காலி கோட்டை sunset walk இன்று அமைதியாக உள்ளது.', 'எல்ல Nine Arch Bridge காலை 9 மணிக்கு முன் சிறந்தது.', 'பெந்தோட்டை weather villa guests க்கு நன்றாக உள்ளது.'] },
    itinerary: { title: 'AI லக்ஷரி பயண திட்டம்', text: 'பிரீமியம் இலங்கை route preview. பின்னர் Gemini itinerary generation இணைக்கப்படும்.', smartRoutes: 'Smart route suggestions', samplePreview: 'Day-by-day preview', matchedPois: 'பொருந்தும் premium POIs', days: 'நாட்கள்' },
  },
  si: {
    map: { title: 'ශ්‍රී ලංකා ගමන් සිතියම', text: 'කොළඹ, සීගිරිය, මහනුවර, ඇල්ල සහ ගාල්ල luxury route එකක් ලෙස බලන්න.' },
    ai: { title: 'AI සංචාරක සහායක', text: 'Beach stays, chauffeur tours, halal routes, safari සහ hill-country plans ඉල්ලන්න.' },
    feed: { title: 'Luxury Crowd Feed', text: 'Guest tips සහ destination updates. Real community feed පසුව සම්බන්ධ කරමු.', posts: ['Galle Fort sunset walk අද සාමකාමීයි.', 'Ella Nine Arch Bridge උදේ 9ට පෙර හොඳයි.', 'Bentota weather villa guests සඳහා හොඳයි.'] },
    itinerary: { title: 'AI Luxury Itinerary', text: 'Premium Sri Lanka route preview. පසුව Gemini itinerary generation සම්බන්ධ වේ.', smartRoutes: 'Smart route suggestions', samplePreview: 'Day-by-day preview', matchedPois: 'matched premium POIs', days: 'days' },
  },
  fr: {
    map: { title: 'Carte du voyage au Sri Lanka', text: 'Prévisualisez Colombo, Sigiriya, Kandy, Ella et Galle en route premium.' },
    ai: { title: 'Concierge IA', text: 'Demandez plages, chauffeur, routes halal, safari et montagne.' },
    feed: { title: 'Flux voyage premium', text: 'Conseils voyageurs et mises à jour. Le vrai flux communauté viendra plus tard.', posts: ['Galle Fort est calme au coucher du soleil.', 'Ella Nine Arch Bridge est mieux avant 9h.', 'La météo de Bentota est parfaite pour les villas.'] },
    itinerary: { title: 'Itinéraire IA de luxe', text: 'Aperçu d’un circuit premium. Gemini sera connecté plus tard.', smartRoutes: 'Suggestions intelligentes', samplePreview: 'Aperçu jour par jour', matchedPois: 'POI premium trouvés', days: 'jours' },
  },
};

function getBundle(language: MobileLanguage) {
  return localized[language] || en;
}

export function getMapCopy(language: MobileLanguage): ScreenCopy {
  return getBundle(language).map;
}

export function getAICopy(language: MobileLanguage): ScreenCopy {
  return getBundle(language).ai;
}

export function getFeedCopy(language: MobileLanguage): FeedCopy {
  return getBundle(language).feed;
}

export function getItineraryCopy(language: MobileLanguage): ItineraryCopy {
  return getBundle(language).itinerary;
}
