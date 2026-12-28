import AsyncStorage from '@react-native-async-storage/async-storage';

export type MobileLanguage = 'en' | 'fr' | 'de' | 'ru' | 'ar' | 'ja' | 'zh' | 'ko' | 'it' | 'pl' | 'hi' | 'ta' | 'si' | 'nl';
export type MobileTranslationKey =
  | 'language.kicker' | 'language.title' | 'language.subtitle'
  | 'onboarding.skip' | 'onboarding.next' | 'onboarding.start'
  | 'login.kicker' | 'login.title' | 'login.text' | 'login.demo' | 'login.continue'
  | 'header.premiumDetail' | 'header.home' | 'header.destinations' | 'header.hotels' | 'header.packages' | 'header.vehicles' | 'header.pois' | 'header.itinerary' | 'header.feed' | 'header.map' | 'header.ai' | 'header.profile'
  | 'tab.home' | 'tab.explore' | 'tab.trips' | 'tab.pois' | 'tab.profile'
  | 'home.kicker' | 'home.heroTitle' | 'home.heroButton' | 'home.recommended' | 'home.openItinerary' | 'home.topPois' | 'home.seeAll' | 'home.matchedPois'
  | 'home.title' | 'home.planTrip' | 'home.recommendedRoute'
  | 'profile.languageTitle' | 'profile.collectionTitle' | 'profile.collectionText' | 'profile.emptySaved' | 'profile.savedPois' | 'profile.savedHotels' | 'profile.savedPackages' | 'profile.savedVehicles' | 'profile.savedDestinations'
  | 'poi.intro' | 'poi.searchPlaceholder' | 'poi.allPremium' | 'poi.curatedPlaces' | 'poi.familyFriendly' | 'poi.categories' | 'poi.matching' | 'poi.family' | 'poi.emptyTitle' | 'poi.emptyText'
  | 'poi.cat.All' | 'poi.cat.Heritage' | 'poi.cat.Beach' | 'poi.cat.Hill Country' | 'poi.cat.Wildlife' | 'poi.cat.Adventure' | 'poi.cat.Religious' | 'poi.cat.Food' | 'poi.cat.Shopping'
  | 'poi.guide.All' | 'poi.guide.Heritage' | 'poi.guide.Beach' | 'poi.guide.Hill Country' | 'poi.guide.Wildlife' | 'poi.guide.Adventure' | 'poi.guide.Religious' | 'poi.guide.Food' | 'poi.guide.Shopping';

export const MOBILE_LANGUAGE_KEY = 'ceylon_royal_travels_language_v1';

export const mobileLanguages: { code: MobileLanguage; englishName: string; nativeName: string; direction: 'ltr' | 'rtl' }[] = [
  { code: 'en', englishName: 'English', nativeName: 'English', direction: 'ltr' },
  { code: 'fr', englishName: 'French', nativeName: 'Français', direction: 'ltr' },
  { code: 'de', englishName: 'German', nativeName: 'Deutsch', direction: 'ltr' },
  { code: 'ru', englishName: 'Russian', nativeName: 'Русский', direction: 'ltr' },
  { code: 'ar', englishName: 'Arabic', nativeName: 'العربية', direction: 'rtl' },
  { code: 'ja', englishName: 'Japanese', nativeName: '日本語', direction: 'ltr' },
  { code: 'zh', englishName: 'Chinese', nativeName: '中文', direction: 'ltr' },
  { code: 'ko', englishName: 'Korean', nativeName: '한국어', direction: 'ltr' },
  { code: 'it', englishName: 'Italian', nativeName: 'Italiano', direction: 'ltr' },
  { code: 'pl', englishName: 'Polish', nativeName: 'Polski', direction: 'ltr' },
  { code: 'hi', englishName: 'Hindi', nativeName: 'हिन्दी', direction: 'ltr' },
  { code: 'ta', englishName: 'Tamil', nativeName: 'தமிழ்', direction: 'ltr' },
  { code: 'si', englishName: 'Sinhala', nativeName: 'සිංහල', direction: 'ltr' },
  { code: 'nl', englishName: 'Dutch', nativeName: 'Nederlands', direction: 'ltr' },
];

/** Primary app languages — matches product language lineup. */
export const APP_SUPPORTED_LANGUAGE_CODES: MobileLanguage[] = [
  'en', // English
  'ar', // Arabic (RTL)
  'fr', // French
  'zh', // Chinese
  'de', // German
  'pl', // Polish
  'si', // Sinhala
  'ta', // Tamil
  'hi', // Hindi
  'ja', // Japanese
  'ru', // Russian
  'ko', // Korean
];

export function getAppSupportedLanguages() {
  return APP_SUPPORTED_LANGUAGE_CODES.map((code) => mobileLanguages.find((item) => item.code === code)).filter(
    (item): item is (typeof mobileLanguages)[number] => Boolean(item),
  );
}

export function getMobileLanguageMeta(code: MobileLanguage) {
  return mobileLanguages.find((item) => item.code === code);
}

const en: Record<MobileTranslationKey, string> = {
  'language.kicker': 'Select Language',
  'language.title': 'Choose your travel language',
  'language.subtitle': 'Your choice will be saved for this mobile preview.',
  'onboarding.skip': 'Skip',
  'onboarding.next': 'Next',
  'onboarding.start': 'Start Journey',
  'login.kicker': 'Welcome Back',
  'login.title': 'Your royal travel companion',
  'login.text': 'Preview as guest now. Later we can connect Firebase login, saved trips and booking history.',
  'login.demo': 'Demo access',
  'login.continue': 'Continue as Guest',
  'header.premiumDetail': 'Premium Detail',
  'header.home': 'Plan your royal Sri Lanka escape',
  'header.destinations': 'Luxury Destinations',
  'header.hotels': 'Hotels',
  'header.packages': 'Trips',
  'header.vehicles': 'Chauffeurs',
  'header.pois': 'Premium POIs',
  'header.itinerary': 'AI Itinerary',
  'header.feed': 'Crowd Feed',
  'header.map': 'Sri Lanka Route Map',
  'header.ai': 'AI Concierge',
  'header.profile': 'Your Luxury Profile',
  'tab.home': 'Home',
  'tab.explore': 'Explore',
  'tab.trips': 'Trips',
  'tab.pois': 'POIs',
  'tab.profile': 'Profile',
  'home.kicker': 'Sri Lanka luxury super app',
  'home.heroTitle': 'Private tours, royal comfort',
  'home.heroButton': 'Explore premium trips',
  'home.recommended': 'Recommended for you',
  'home.openItinerary': 'Open itinerary',
  'home.topPois': 'Top Sri Lanka POIs',
  'home.seeAll': 'See all',
  'home.matchedPois': 'matched premium POIs from your saved collection',
  'home.title': 'Private tours, royal comfort',
  'home.planTrip': 'Plan my journey',
  'home.recommendedRoute': 'Recommended for you',
  'profile.languageTitle': 'APP LANGUAGE',
  'profile.collectionTitle': 'Your Collection',
  'profile.collectionText': 'saved luxury picks across POIs, hotels, packages, vehicles and destinations.',
  'profile.emptySaved': 'Tap the heart on hotels, packages, vehicles or POIs to build a personal Sri Lanka route.',
  'profile.savedPois': 'Saved POIs',
  'profile.savedHotels': 'Saved hotels',
  'profile.savedPackages': 'Saved packages',
  'profile.savedVehicles': 'Saved vehicles',
  'profile.savedDestinations': 'Saved destinations',
  'poi.intro': 'Discover Sri Lanka by premium travel category, location, family suitability and luxury route value.',
  'poi.searchPlaceholder': 'Search POI, city, district, category...',
  'poi.allPremium': 'All premium POIs',
  'poi.curatedPlaces': 'Curated places',
  'poi.familyFriendly': 'Family friendly',
  'poi.categories': 'Categories',
  'poi.matching': 'matching POIs',
  'poi.family': 'Family',
  'poi.emptyTitle': 'No POIs found',
  'poi.emptyText': 'Try another category or search by city, district, beach, safari, temple, tea, food or shopping.',
  'poi.cat.All': 'All',
  'poi.cat.Heritage': 'Heritage',
  'poi.cat.Beach': 'Beach',
  'poi.cat.Hill Country': 'Hill Country',
  'poi.cat.Wildlife': 'Wildlife',
  'poi.cat.Adventure': 'Adventure',
  'poi.cat.Religious': 'Religious',
  'poi.cat.Food': 'Food',
  'poi.cat.Shopping': 'Shopping',
  'poi.guide.All': 'A curated island-wide collection across culture, coast, hills, wildlife, food, shopping and spiritual routes.',
  'poi.guide.Heritage': 'Ancient kingdoms, UNESCO sites, forts, ruins and royal history experiences.',
  'poi.guide.Beach': 'Luxury coastlines, family swimming beaches, surf bays and sunset villa routes.',
  'poi.guide.Hill Country': 'Tea estates, misty mountain viewpoints, railway icons and cool-climate escapes.',
  'poi.guide.Wildlife': 'Safari parks, elephants, leopards, rainforest trails and nature-focused route stops.',
  'poi.guide.Adventure': 'Soft adventure, rafting, whale watching, surfing, boat trips and scenic hikes.',
  'poi.guide.Religious': 'Sacred temples, mosques, churches and multi-faith pilgrimage places.',
  'poi.guide.Food': 'Local food trails, tea tasting, seafood dining, markets and cultural cuisine.',
  'poi.guide.Shopping': 'Premium malls, gem stops, souvenirs, crafts, city precincts and boutique shopping.',
};

const introDictionaries: Partial<Record<MobileLanguage, Partial<Record<MobileTranslationKey, string>>>> = {
  fr: {
    'language.kicker': 'Choisir la langue',
    'language.title': 'Choisissez votre langue de voyage',
    'language.subtitle': 'Votre choix sera enregistré pour votre séjour.',
    'onboarding.skip': 'Passer',
    'onboarding.next': 'Suivant',
    'onboarding.start': 'Commencer le voyage',
    'login.kicker': 'Bon retour',
    'login.title': 'Votre compagnon de voyage royal',
    'login.text': 'Connectez-vous ou continuez en tant qu’invité pour retrouver vos voyages enregistrés.',
    'login.demo': 'Accès invité',
    'login.continue': 'Continuer en tant qu’invité',
    'header.premiumDetail': 'Détail Premium',
    'header.home': 'Planifiez votre escapade royale au Sri Lanka',
    'header.destinations': 'Destinations de luxe',
    'header.hotels': 'Hôtels',
    'header.packages': 'Circuits',
    'header.vehicles': 'Chauffeurs',
    'header.pois': 'Lieux d’exception',
    'header.itinerary': 'Itinéraire IA',
    'header.feed': 'Fil communauté',
    'header.map': 'Carte du Sri Lanka',
    'header.ai': 'Concierge IA',
    'header.profile': 'Votre profil Royal',
    'tab.home': 'Accueil',
    'tab.explore': 'Explorer',
    'tab.trips': 'Voyages',
    'tab.pois': 'Lieux',
    'tab.profile': 'Profil',
    'home.kicker': 'Super-app de luxe Sri Lanka',
    'home.heroTitle': 'Circuits privés, confort royal',
    'home.heroButton': 'Explorer les circuits premium',
    'home.recommended': 'Recommandé pour vous',
    'home.openItinerary': 'Ouvrir l’itinéraire',
    'home.topPois': 'Meilleurs lieux du Sri Lanka',
    'home.seeAll': 'Tout voir',
    'home.matchedPois': 'lieux premium sélectionnés depuis vos favoris',
    'home.title': 'Circuits privés, confort royal',
    'home.planTrip': 'Planifier mon voyage',
    'home.recommendedRoute': 'Recommandé pour vous',
    'profile.languageTitle': 'LANGUE DE L’APPLICATION',
    'profile.collectionTitle': 'Votre collection',
    'profile.collectionText': 'sélections enregistrées parmi les lieux, hôtels, forfaits et véhicules.',
    'profile.emptySaved': 'Touchez le cœur sur des hôtels, forfaits, véhicules ou lieux pour créer votre itinéraire.',
    'profile.savedPois': 'Lieux enregistrés',
    'profile.savedHotels': 'Hôtels enregistrés',
    'profile.savedPackages': 'Forfaits enregistrés',
    'profile.savedVehicles': 'Véhicules enregistrés',
    'profile.savedDestinations': 'Destinations enregistrées',
    'poi.intro': 'Découvrez le Sri Lanka par catégorie, région, confort familial et intérêt du parcours.',
    'poi.searchPlaceholder': 'Rechercher un lieu, une ville, une région...',
    'poi.allPremium': 'Tous les lieux premium',
    'poi.curatedPlaces': 'Lieux sélectionnés',
    'poi.familyFriendly': 'Adapté aux familles',
    'poi.categories': 'Catégories',
    'poi.matching': 'lieux correspondants',
    'poi.family': 'Famille',
    'poi.emptyTitle': 'Aucun lieu trouvé',
    'poi.emptyText': 'Essayez une autre catégorie ou recherchez par ville, plage, safari, temple ou thé.',
    'poi.cat.All': 'Tout',
    'poi.cat.Heritage': 'Patrimoine',
    'poi.cat.Beach': 'Plage',
    'poi.cat.Hill Country': 'Hautes terres',
    'poi.cat.Wildlife': 'Faune',
    'poi.cat.Adventure': 'Aventure',
    'poi.cat.Religious': 'Spirituel',
    'poi.cat.Food': 'Gastronomie',
    'poi.cat.Shopping': 'Shopping',
    'poi.guide.All': 'Une collection sélectionnée à travers l’île : culture, côtes, montagnes, safaris, gastronomie et spiritualité.',
    'poi.guide.Heritage': 'Anciens royaumes, sites UNESCO, forts historiques et patrimoine royal.',
    'poi.guide.Beach': 'Littoraux de luxe, plages familiales, baies de surf et villas au coucher du soleil.',
    'poi.guide.Hill Country': 'Plantations de thé, panoramas brumeux, trains mythiques et climat frais.',
    'poi.guide.Wildlife': 'Parcs nationaux, éléphants, léopards, forêts tropicales et nature sauvage.',
    'poi.guide.Adventure': 'Aventure douce, rafting, observation des baleines, surf et randonnées panoramiques.',
    'poi.guide.Religious': 'Temples sacrés, mosquées, églises et lieux de pèlerinage.',
    'poi.guide.Food': 'Saveurs locales, dégustation de thé, fruits de mer, marchés et cuisine traditionnelle.',
    'poi.guide.Shopping': 'Centres commerciaux, pierres précieuses, artisanat local et boutiques.',
  },
  de: {
    'language.kicker': 'Sprache waehlen',
    'language.title': 'Waehlen Sie Ihre Reisesprache',
    'language.subtitle': 'Ihre Auswahl wird fuer diese mobile Vorschau gespeichert.',
    'onboarding.skip': 'Ueberspringen',
    'onboarding.next': 'Weiter',
    'onboarding.start': 'Reise starten',
  },
  ru: {
    'language.kicker': 'Выбор языка',
    'language.title': 'Выберите язык путешествия',
    'language.subtitle': 'Ваш выбор будет сохранен для мобильного просмотра.',
    'onboarding.skip': 'Пропустить',
    'onboarding.next': 'Далее',
    'onboarding.start': 'Начать',
  },
  ar: {
    'language.kicker': 'اختيار اللغة',
    'language.title': 'اختر لغة السفر',
    'language.subtitle': 'سيتم حفظ اختيارك لهذه المعاينة على الهاتف.',
    'onboarding.skip': 'تخطي',
    'onboarding.next': 'التالي',
    'onboarding.start': 'ابدأ الرحلة',
  },
  ja: {
    'language.kicker': '言語を選択',
    'language.title': '旅行で使う言語を選択',
    'language.subtitle': 'この選択はモバイルプレビューに保存されます。',
    'onboarding.skip': 'スキップ',
    'onboarding.next': '次へ',
    'onboarding.start': '開始',
  },
  zh: {
    'language.kicker': '选择语言',
    'language.title': '选择你的旅行语言',
    'language.subtitle': '你的选择会保存到此移动预览。',
    'onboarding.skip': '跳过',
    'onboarding.next': '下一步',
    'onboarding.start': '开始旅程',
  },
  ko: {
    'language.kicker': '언어 선택',
    'language.title': '여행 언어를 선택하세요',
    'language.subtitle': '선택한 언어가 모바일 미리보기에 저장됩니다.',
    'onboarding.skip': '건너뛰기',
    'onboarding.next': '다음',
    'onboarding.start': '시작하기',
  },
  it: {
    'language.kicker': 'Seleziona lingua',
    'language.title': 'Scegli la lingua del viaggio',
    'language.subtitle': 'La scelta verra salvata per questa anteprima mobile.',
    'onboarding.skip': 'Salta',
    'onboarding.next': 'Avanti',
    'onboarding.start': 'Inizia',
  },
  pl: {
    'language.kicker': 'Wybierz jezyk',
    'language.title': 'Wybierz jezyk podrozy',
    'language.subtitle': 'Wybor zostanie zapisany dla tej wersji mobilnej.',
    'onboarding.skip': 'Pomin',
    'onboarding.next': 'Dalej',
    'onboarding.start': 'Start',
  },
  hi: {
    'language.kicker': 'भाषा चुनें',
    'language.title': 'अपनी यात्रा भाषा चुनें',
    'language.subtitle': 'आपकी पसंद इस मोबाइल प्रीव्यू में सेव रहेगी।',
    'onboarding.skip': 'छोड़ें',
    'onboarding.next': 'आगे',
    'onboarding.start': 'यात्रा शुरू करें',
  },
  ta: {
    'language.kicker': 'மொழியை தேர்வு செய்யவும்',
    'language.title': 'உங்கள் பயண மொழியை தேர்வு செய்யவும்',
    'language.subtitle': 'இந்த மொபைல் முன்னோட்டத்திற்கு உங்கள் தேர்வு சேமிக்கப்படும்.',
    'onboarding.skip': 'தவிர்க்க',
    'onboarding.next': 'அடுத்து',
    'onboarding.start': 'பயணம் தொடங்கு',
  },
  si: {
    'language.kicker': 'භාෂාව තෝරන්න',
    'language.title': 'ඔබගේ ගමන් භාෂාව තෝරන්න',
    'language.subtitle': 'මෙම මොබයිල් පෙරදසුන සඳහා ඔබගේ තේරීම සුරැකේ.',
    'onboarding.skip': 'මඟ හරින්න',
    'onboarding.next': 'ඊළඟ',
    'onboarding.start': 'ගමන අරඹන්න',
  },
  nl: {
    'language.kicker': 'Taal kiezen',
    'language.title': 'Kies je reistaal',
    'language.subtitle': 'Je keuze wordt opgeslagen voor deze mobiele preview.',
    'onboarding.skip': 'Overslaan',
    'onboarding.next': 'Volgende',
    'onboarding.start': 'Start reis',
  },
};

const dictionaries: Partial<Record<MobileLanguage, Partial<Record<MobileTranslationKey, string>>>> = {
  en,
  ...introDictionaries,
};

export function isMobileLanguage(value: string | null): value is MobileLanguage {
  return mobileLanguages.some((item) => item.code === value);
}

export function createMobileTranslator(language: MobileLanguage) {
  const dictionary = dictionaries[language] || en;
  return (key: MobileTranslationKey) => dictionary[key] || en[key] || key;
}

export async function loadMobileLanguage(): Promise<MobileLanguage> {
  try {
    const saved = await AsyncStorage.getItem(MOBILE_LANGUAGE_KEY);
    return isMobileLanguage(saved) ? saved : 'en';
  } catch {
    return 'en';
  }
}

export async function saveMobileLanguage(language: MobileLanguage): Promise<void> {
  await AsyncStorage.setItem(MOBILE_LANGUAGE_KEY, language);
}
