import { AppLanguage } from '../types';

export type TranslationKey =
  | 'language.kicker'
  | 'language.title'
  | 'language.subtitle'
  | 'toast.languageSelected'
  | 'home.kicker'
  | 'home.title'
  | 'nav.destinations'
  | 'nav.hotels'
  | 'nav.packages'
  | 'nav.vehicles'
  | 'nav.aiChat'
  | 'nav.itinerary'
  | 'nav.map'
  | 'nav.crowdFeed'
  | 'list.destinations'
  | 'list.hotels'
  | 'list.packages'
  | 'detail.book'
  | 'toast.saved'
  | 'toast.removed'
  | 'onboarding.skip'
  | 'onboarding.next'
  | 'onboarding.start'
  | 'auth.welcomeBack'
  | 'auth.createJourney'
  | 'auth.login'
  | 'auth.signup'
  | 'auth.fullName'
  | 'auth.fullNamePlaceholder'
  | 'auth.email'
  | 'auth.password'
  | 'auth.beginJourney'
  | 'auth.createAccount'
  | 'auth.loginSuccess'
  | 'auth.signupSuccess'
  | 'profile.kicker'
  | 'profile.title'
  | 'profile.subtitle'
  | 'profile.places'
  | 'profile.hotels'
  | 'profile.trips'
  | 'profile.savedCollection'
  | 'profile.emptySaved'
  | 'profile.languageTitle'
  | 'profile.languageSubtitle';

type Dictionary = Record<TranslationKey, string>;

const en: Dictionary = {
  'language.kicker': 'Select Language',
  'language.title': 'Choose your travel language',
  'language.subtitle': 'Your choice will be saved and used for the next steps. Full app translations will be connected progressively.',
  'toast.languageSelected': 'Language selected',
  'home.kicker': 'Luxury Travel Companion',
  'home.title': 'Plan your royal Sri Lanka journey',
  'nav.destinations': 'Destinations',
  'nav.hotels': 'Hotels',
  'nav.packages': 'Packages',
  'nav.vehicles': 'Vehicles',
  'nav.aiChat': 'AI Chat',
  'nav.itinerary': 'Itinerary',
  'nav.map': 'Map',
  'nav.crowdFeed': 'Crowd Feed',
  'list.destinations': 'Destinations',
  'list.hotels': 'Hotels',
  'list.packages': 'Packages',
  'detail.book': 'Book / Customize',
  'toast.saved': 'Saved to your luxury collection',
  'toast.removed': 'Removed from your luxury collection',
  'onboarding.skip': 'Skip',
  'onboarding.next': 'Next',
  'onboarding.start': 'Start Journey',
  'auth.welcomeBack': 'Welcome back',
  'auth.createJourney': 'Create your journey',
  'auth.login': 'Login',
  'auth.signup': 'Signup',
  'auth.fullName': 'Full Name',
  'auth.fullNamePlaceholder': 'Your name',
  'auth.email': 'Email',
  'auth.password': 'Password',
  'auth.beginJourney': 'Begin Journey',
  'auth.createAccount': 'Create Account',
  'auth.loginSuccess': 'Login success',
  'auth.signupSuccess': 'Signup success',
  'profile.kicker': 'Royal Traveller',
  'profile.title': 'Guest Profile',
  'profile.subtitle': 'Your saved luxury destinations, hotels, and private journeys appear here.',
  'profile.places': 'Places',
  'profile.hotels': 'Hotels',
  'profile.trips': 'Trips',
  'profile.savedCollection': 'Saved Collection',
  'profile.emptySaved': 'Tap the heart icon on destinations, hotels, or packages to build your private travel collection.',
  'profile.languageTitle': 'App Language',
  'profile.languageSubtitle': 'Change your preferred language anytime.',
};

const dictionaries: Record<AppLanguage, Partial<Dictionary>> = {
  en,
  ar: { ...en, 'language.kicker': 'اختر اللغة', 'language.title': 'اختر لغة السفر', 'toast.languageSelected': 'تم اختيار اللغة', 'home.kicker': 'رفيق السفر الفاخر', 'nav.hotels': 'الفنادق', 'nav.vehicles': 'السيارات', 'nav.map': 'الخريطة', 'onboarding.skip': 'تخطي', 'onboarding.next': 'التالي', 'onboarding.start': 'ابدأ الرحلة', 'auth.login': 'تسجيل الدخول', 'auth.signup': 'إنشاء حساب', 'auth.email': 'البريد الإلكتروني', 'auth.password': 'كلمة المرور', 'profile.title': 'ملف الضيف', 'profile.languageTitle': 'لغة التطبيق' },
  zh: { ...en, 'language.kicker': '选择语言', 'language.title': '选择您的旅行语言', 'toast.languageSelected': '已选择语言', 'home.kicker': '豪华旅行助手', 'nav.hotels': '酒店', 'nav.vehicles': '车辆', 'nav.map': '地图', 'onboarding.skip': '跳过', 'onboarding.next': '下一步', 'onboarding.start': '开始旅程', 'auth.login': '登录', 'auth.signup': '注册', 'auth.email': '电子邮箱', 'auth.password': '密码', 'profile.title': '旅客资料', 'profile.languageTitle': '应用语言' },
  ru: { ...en, 'language.kicker': 'Выберите язык', 'language.title': 'Выберите язык путешествия', 'toast.languageSelected': 'Язык выбран', 'home.kicker': 'Премиальный помощник путешествий', 'nav.hotels': 'Отели', 'nav.vehicles': 'Авто', 'nav.map': 'Карта', 'onboarding.skip': 'Пропустить', 'onboarding.next': 'Далее', 'onboarding.start': 'Начать', 'auth.login': 'Войти', 'auth.signup': 'Регистрация', 'auth.email': 'Email', 'auth.password': 'Пароль', 'profile.title': 'Профиль гостя', 'profile.languageTitle': 'Язык приложения' },
  ja: { ...en, 'language.kicker': '言語を選択', 'language.title': '旅行言語を選択', 'toast.languageSelected': '言語が選択されました', 'home.kicker': 'ラグジュアリー旅行コンパニオン', 'nav.hotels': 'ホテル', 'nav.vehicles': '車両', 'nav.map': '地図', 'onboarding.skip': 'スキップ', 'onboarding.next': '次へ', 'onboarding.start': '旅を始める', 'auth.login': 'ログイン', 'auth.signup': '登録', 'auth.email': 'メール', 'auth.password': 'パスワード', 'profile.title': 'ゲストプロフィール', 'profile.languageTitle': 'アプリ言語' },
  fr: { ...en, 'language.kicker': 'Choisir la langue', 'language.title': 'Choisissez votre langue de voyage', 'toast.languageSelected': 'Langue sélectionnée', 'home.kicker': 'Compagnon de voyage de luxe', 'nav.hotels': 'Hôtels', 'nav.vehicles': 'Véhicules', 'nav.map': 'Carte', 'onboarding.skip': 'Passer', 'onboarding.next': 'Suivant', 'onboarding.start': 'Commencer', 'auth.login': 'Connexion', 'auth.signup': 'Inscription', 'auth.email': 'E-mail', 'auth.password': 'Mot de passe', 'profile.title': 'Profil invité', 'profile.languageTitle': 'Langue de l’application' },
  pl: { ...en, 'language.kicker': 'Wybierz język', 'language.title': 'Wybierz język podróży', 'toast.languageSelected': 'Wybrano język', 'home.kicker': 'Luksusowy asystent podróży', 'nav.hotels': 'Hotele', 'nav.vehicles': 'Pojazdy', 'nav.map': 'Mapa', 'onboarding.skip': 'Pomiń', 'onboarding.next': 'Dalej', 'onboarding.start': 'Rozpocznij', 'auth.login': 'Logowanie', 'auth.signup': 'Rejestracja', 'auth.email': 'Email', 'auth.password': 'Hasło', 'profile.title': 'Profil gościa', 'profile.languageTitle': 'Język aplikacji' },
  ta: { ...en, 'language.kicker': 'மொழியைத் தேர்ந்தெடுக்கவும்', 'language.title': 'உங்கள் பயண மொழியைத் தேர்ந்தெடுக்கவும்', 'toast.languageSelected': 'மொழி தேர்ந்தெடுக்கப்பட்டது', 'home.kicker': 'ஆடம்பர பயண துணை', 'nav.hotels': 'ஹோட்டல்கள்', 'nav.vehicles': 'வாகனங்கள்', 'nav.map': 'வரைபடம்', 'onboarding.skip': 'தவிர்க்கவும்', 'onboarding.next': 'அடுத்து', 'onboarding.start': 'பயணத்தை தொடங்கு', 'auth.login': 'உள்நுழை', 'auth.signup': 'பதிவு செய்', 'auth.email': 'மின்னஞ்சல்', 'auth.password': 'கடவுச்சொல்', 'profile.title': 'விருந்தினர் சுயவிவரம்', 'profile.languageTitle': 'செயலி மொழி' },
  si: { ...en, 'language.kicker': 'භාෂාව තෝරන්න', 'language.title': 'ඔබගේ සංචාරක භාෂාව තෝරන්න', 'toast.languageSelected': 'භාෂාව තෝරා ඇත', 'home.kicker': 'සුඛෝපභෝගී සංචාරක සහායක', 'nav.hotels': 'හෝටල්', 'nav.vehicles': 'වාහන', 'nav.map': 'සිතියම', 'onboarding.skip': 'මඟ හරින්න', 'onboarding.next': 'ඊළඟ', 'onboarding.start': 'ගමන ආරම්භ කරන්න', 'auth.login': 'ඇතුල් වන්න', 'auth.signup': 'ලියාපදිංචි වන්න', 'auth.email': 'ඊමේල්', 'auth.password': 'මුරපදය', 'profile.title': 'අමුත්තාගේ පැතිකඩ', 'profile.languageTitle': 'යෙදුමේ භාෂාව' },
  de: { ...en, 'language.kicker': 'Sprache wählen', 'language.title': 'Wählen Sie Ihre Reisesprache', 'toast.languageSelected': 'Sprache ausgewählt', 'home.kicker': 'Luxus-Reisebegleiter', 'nav.hotels': 'Hotels', 'nav.vehicles': 'Fahrzeuge', 'nav.map': 'Karte', 'onboarding.skip': 'Überspringen', 'onboarding.next': 'Weiter', 'onboarding.start': 'Reise starten', 'auth.login': 'Anmelden', 'auth.signup': 'Registrieren', 'auth.email': 'E-Mail', 'auth.password': 'Passwort', 'profile.title': 'Gastprofil', 'profile.languageTitle': 'App-Sprache' },
  nl: { ...en, 'language.kicker': 'Kies taal', 'language.title': 'Kies uw reistaal', 'toast.languageSelected': 'Taal geselecteerd', 'home.kicker': 'Luxe reisassistent', 'nav.hotels': 'Hotels', 'nav.vehicles': 'Voertuigen', 'nav.map': 'Kaart', 'onboarding.skip': 'Overslaan', 'onboarding.next': 'Volgende', 'onboarding.start': 'Start reis', 'auth.login': 'Inloggen', 'auth.signup': 'Registreren', 'auth.email': 'E-mail', 'auth.password': 'Wachtwoord', 'profile.title': 'Gastprofiel', 'profile.languageTitle': 'App-taal' },
  it: { ...en, 'language.kicker': 'Scegli la lingua', 'language.title': 'Scegli la lingua del viaggio', 'toast.languageSelected': 'Lingua selezionata', 'home.kicker': 'Compagno di viaggio di lusso', 'nav.hotels': 'Hotel', 'nav.vehicles': 'Veicoli', 'nav.map': 'Mappa', 'onboarding.skip': 'Salta', 'onboarding.next': 'Avanti', 'onboarding.start': 'Inizia viaggio', 'auth.login': 'Accedi', 'auth.signup': 'Registrati', 'auth.email': 'Email', 'auth.password': 'Password', 'profile.title': 'Profilo ospite', 'profile.languageTitle': 'Lingua app' },
  hi: { ...en, 'language.kicker': 'भाषा चुनें', 'language.title': 'अपनी यात्रा भाषा चुनें', 'toast.languageSelected': 'भाषा चुनी गई', 'home.kicker': 'लक्जरी यात्रा साथी', 'nav.hotels': 'होटल', 'nav.vehicles': 'वाहन', 'nav.map': 'नक्शा', 'onboarding.skip': 'छोड़ें', 'onboarding.next': 'आगे', 'onboarding.start': 'यात्रा शुरू करें', 'auth.login': 'लॉगिन', 'auth.signup': 'साइनअप', 'auth.email': 'ईमेल', 'auth.password': 'पासवर्ड', 'profile.title': 'अतिथि प्रोफ़ाइल', 'profile.languageTitle': 'ऐप भाषा' },
};

export function createTranslator(language: AppLanguage) {
  const dictionary = dictionaries[language] || en;
  return (key: TranslationKey) => dictionary[key] || en[key] || key;
}
