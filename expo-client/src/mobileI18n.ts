import AsyncStorage from '@react-native-async-storage/async-storage';

export type MobileLanguage = 'ar' | 'zh' | 'ru' | 'ja' | 'fr' | 'pl' | 'en' | 'ta' | 'si' | 'de' | 'nl' | 'it' | 'hi';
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
  { code: 'ar', englishName: 'Arabic', nativeName: 'العربية', direction: 'rtl' },
  { code: 'zh', englishName: 'Chinese', nativeName: '中文', direction: 'ltr' },
  { code: 'ru', englishName: 'Russian', nativeName: 'Русский', direction: 'ltr' },
  { code: 'ja', englishName: 'Japanese', nativeName: '日本語', direction: 'ltr' },
  { code: 'fr', englishName: 'French', nativeName: 'Français', direction: 'ltr' },
  { code: 'pl', englishName: 'Polish', nativeName: 'Polski', direction: 'ltr' },
  { code: 'en', englishName: 'English', nativeName: 'English', direction: 'ltr' },
  { code: 'ta', englishName: 'Tamil', nativeName: 'தமிழ்', direction: 'ltr' },
  { code: 'si', englishName: 'Sinhala', nativeName: 'සිංහල', direction: 'ltr' },
  { code: 'de', englishName: 'German', nativeName: 'Deutsch', direction: 'ltr' },
  { code: 'nl', englishName: 'Dutch', nativeName: 'Nederlands', direction: 'ltr' },
  { code: 'it', englishName: 'Italian', nativeName: 'Italiano', direction: 'ltr' },
  { code: 'hi', englishName: 'Hindi', nativeName: 'हिन्दी', direction: 'ltr' },
];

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

const dictionaries: Record<MobileLanguage, Partial<Record<MobileTranslationKey, string>>> = {
  en,
  ar: { ...en, 'language.kicker': 'اختر اللغة', 'language.title': 'اختر لغة السفر', 'onboarding.skip': 'تخطي', 'onboarding.next': 'التالي', 'onboarding.start': 'ابدأ الرحلة', 'login.kicker': 'مرحباً بعودتك', 'login.continue': 'المتابعة كضيف', 'tab.home': 'الرئيسية', 'tab.explore': 'استكشف', 'tab.trips': 'رحلات', 'tab.profile': 'الملف', 'home.heroButton': 'استكشف الرحلات الفاخرة', 'home.planTrip': 'خطط رحلتي', 'profile.languageTitle': 'لغة التطبيق', 'profile.collectionTitle': 'مجموعتك', 'profile.emptySaved': 'اضغط على القلب لحفظ اختياراتك السياحية.', 'poi.cat.All': 'الكل', 'poi.family': 'عائلي', 'poi.matching': 'أماكن مطابقة' },
  zh: { ...en, 'language.kicker': '选择语言', 'language.title': '选择您的旅行语言', 'onboarding.skip': '跳过', 'onboarding.next': '下一步', 'onboarding.start': '开始旅程', 'login.kicker': '欢迎回来', 'login.continue': '以访客继续', 'tab.home': '首页', 'tab.explore': '探索', 'tab.trips': '行程', 'tab.profile': '资料', 'profile.languageTitle': '应用语言', 'profile.collectionTitle': '您的收藏', 'poi.cat.All': '全部', 'poi.family': '家庭', 'poi.matching': '匹配景点' },
  ru: { ...en, 'language.kicker': 'Выберите язык', 'language.title': 'Выберите язык путешествия', 'onboarding.skip': 'Пропустить', 'onboarding.next': 'Далее', 'onboarding.start': 'Начать', 'login.kicker': 'С возвращением', 'login.continue': 'Продолжить как гость', 'tab.home': 'Главная', 'tab.explore': 'Обзор', 'tab.trips': 'Туры', 'tab.profile': 'Профиль', 'profile.languageTitle': 'ЯЗЫК ПРИЛОЖЕНИЯ', 'profile.collectionTitle': 'Ваша коллекция', 'poi.cat.All': 'Все', 'poi.family': 'Семья', 'poi.matching': 'мест найдено' },
  ja: { ...en, 'language.kicker': '言語を選択', 'language.title': '旅行言語を選択', 'onboarding.skip': 'スキップ', 'onboarding.next': '次へ', 'onboarding.start': '旅を始める', 'login.kicker': 'お帰りなさい', 'login.continue': 'ゲストとして続行', 'tab.home': 'ホーム', 'tab.explore': '探索', 'tab.trips': '旅', 'tab.profile': 'プロフィール', 'profile.languageTitle': 'アプリ言語', 'profile.collectionTitle': '保存コレクション', 'poi.cat.All': 'すべて', 'poi.family': '家族向け', 'poi.matching': '件のPOI' },
  fr: { ...en, 'language.kicker': 'Choisir la langue', 'language.title': 'Choisissez votre langue de voyage', 'onboarding.skip': 'Passer', 'onboarding.next': 'Suivant', 'onboarding.start': 'Commencer', 'login.kicker': 'Bon retour', 'login.continue': 'Continuer en invité', 'tab.home': 'Accueil', 'tab.explore': 'Explorer', 'tab.trips': 'Voyages', 'tab.profile': 'Profil', 'profile.languageTitle': 'LANGUE DE L’APP', 'profile.collectionTitle': 'Votre collection', 'poi.cat.All': 'Tous', 'poi.family': 'Famille', 'poi.matching': 'POI trouvés' },
  pl: { ...en, 'language.kicker': 'Wybierz język', 'language.title': 'Wybierz język podróży', 'onboarding.skip': 'Pomiń', 'onboarding.next': 'Dalej', 'onboarding.start': 'Rozpocznij', 'login.kicker': 'Witaj ponownie', 'login.continue': 'Kontynuuj jako gość', 'tab.home': 'Start', 'tab.explore': 'Odkrywaj', 'tab.trips': 'Podróże', 'tab.profile': 'Profil', 'profile.languageTitle': 'JĘZYK APLIKACJI', 'profile.collectionTitle': 'Twoja kolekcja', 'poi.cat.All': 'Wszystkie', 'poi.family': 'Rodzina', 'poi.matching': 'pasujących POI' },
  ta: { ...en, 'language.kicker': 'மொழியைத் தேர்ந்தெடுக்கவும்', 'language.title': 'உங்கள் பயண மொழியைத் தேர்ந்தெடுக்கவும்', 'onboarding.skip': 'தவிர்க்கவும்', 'onboarding.next': 'அடுத்து', 'onboarding.start': 'பயணத்தை தொடங்கு', 'login.kicker': 'மீண்டும் வரவேற்கிறோம்', 'login.continue': 'விருந்தினராக தொடரவும்', 'tab.home': 'முகப்பு', 'tab.explore': 'ஆராய்க', 'tab.trips': 'பயணங்கள்', 'tab.profile': 'சுயவிவரம்', 'profile.languageTitle': 'செயலி மொழி', 'profile.collectionTitle': 'உங்கள் சேமிப்பு', 'poi.cat.All': 'அனைத்தும்', 'poi.family': 'குடும்பம்', 'poi.matching': 'பொருந்தும் இடங்கள்' },
  si: { ...en, 'language.kicker': 'භාෂාව තෝරන්න', 'language.title': 'ඔබගේ සංචාරක භාෂාව තෝරන්න', 'onboarding.skip': 'මඟ හරින්න', 'onboarding.next': 'ඊළඟ', 'onboarding.start': 'ගමන ආරම්භ කරන්න', 'login.kicker': 'නැවත සාදරයෙන් පිළිගනිමු', 'login.continue': 'අමුත්තෙකු ලෙස ඉදිරියට', 'tab.home': 'මුල් පිටුව', 'tab.explore': 'ගවේෂණය', 'tab.trips': 'ගමන්', 'tab.profile': 'පැතිකඩ', 'profile.languageTitle': 'යෙදුමේ භාෂාව', 'profile.collectionTitle': 'ඔබගේ සුරැකුම්', 'poi.cat.All': 'සියල්ල', 'poi.family': 'පවුලට සුදුසු', 'poi.matching': 'ගැළපෙන ස්ථාන' },
  de: { ...en, 'language.kicker': 'Sprache wählen', 'language.title': 'Wählen Sie Ihre Reisesprache', 'onboarding.skip': 'Überspringen', 'onboarding.next': 'Weiter', 'onboarding.start': 'Reise starten', 'login.kicker': 'Willkommen zurück', 'login.continue': 'Als Gast fortfahren', 'tab.home': 'Start', 'tab.explore': 'Entdecken', 'tab.trips': 'Reisen', 'tab.profile': 'Profil', 'profile.languageTitle': 'APP-SPRACHE', 'profile.collectionTitle': 'Ihre Sammlung', 'poi.cat.All': 'Alle', 'poi.family': 'Familie', 'poi.matching': 'passende POIs' },
  nl: { ...en, 'language.kicker': 'Kies taal', 'language.title': 'Kies uw reistaal', 'onboarding.skip': 'Overslaan', 'onboarding.next': 'Volgende', 'onboarding.start': 'Start reis', 'login.kicker': 'Welkom terug', 'login.continue': 'Doorgaan als gast', 'tab.home': 'Home', 'tab.explore': 'Ontdek', 'tab.trips': 'Reizen', 'tab.profile': 'Profiel', 'profile.languageTitle': 'APP-TAAL', 'profile.collectionTitle': 'Uw collectie', 'poi.cat.All': 'Alles', 'poi.family': 'Familie', 'poi.matching': 'passende POI’s' },
  it: { ...en, 'language.kicker': 'Scegli la lingua', 'language.title': 'Scegli la lingua del viaggio', 'onboarding.skip': 'Salta', 'onboarding.next': 'Avanti', 'onboarding.start': 'Inizia viaggio', 'login.kicker': 'Bentornato', 'login.continue': 'Continua come ospite', 'tab.home': 'Home', 'tab.explore': 'Esplora', 'tab.trips': 'Viaggi', 'tab.profile': 'Profilo', 'profile.languageTitle': 'LINGUA APP', 'profile.collectionTitle': 'La tua collezione', 'poi.cat.All': 'Tutti', 'poi.family': 'Famiglia', 'poi.matching': 'POI trovati' },
  hi: { ...en, 'language.kicker': 'भाषा चुनें', 'language.title': 'अपनी यात्रा भाषा चुनें', 'onboarding.skip': 'छोड़ें', 'onboarding.next': 'आगे', 'onboarding.start': 'यात्रा शुरू करें', 'login.kicker': 'वापसी पर स्वागत है', 'login.continue': 'अतिथि के रूप में जारी रखें', 'tab.home': 'होम', 'tab.explore': 'देखें', 'tab.trips': 'यात्राएं', 'tab.profile': 'प्रोफ़ाइल', 'profile.languageTitle': 'ऐप भाषा', 'profile.collectionTitle': 'आपका संग्रह', 'poi.cat.All': 'सभी', 'poi.family': 'परिवार', 'poi.matching': 'मिलते POI' },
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
