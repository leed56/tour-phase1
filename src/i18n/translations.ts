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
  | 'toast.removed';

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
};

const dictionaries: Record<AppLanguage, Partial<Dictionary>> = {
  en,
  ar: { ...en, 'language.kicker': 'اختر اللغة', 'language.title': 'اختر لغة السفر', 'toast.languageSelected': 'تم اختيار اللغة', 'home.kicker': 'رفيق السفر الفاخر', 'nav.hotels': 'الفنادق', 'nav.vehicles': 'السيارات', 'nav.map': 'الخريطة' },
  zh: { ...en, 'language.kicker': '选择语言', 'language.title': '选择您的旅行语言', 'toast.languageSelected': '已选择语言', 'home.kicker': '豪华旅行助手', 'nav.hotels': '酒店', 'nav.vehicles': '车辆', 'nav.map': '地图' },
  ru: { ...en, 'language.kicker': 'Выберите язык', 'language.title': 'Выберите язык путешествия', 'toast.languageSelected': 'Язык выбран', 'home.kicker': 'Премиальный помощник путешествий', 'nav.hotels': 'Отели', 'nav.vehicles': 'Авто', 'nav.map': 'Карта' },
  ja: { ...en, 'language.kicker': '言語を選択', 'language.title': '旅行言語を選択', 'toast.languageSelected': '言語が選択されました', 'home.kicker': 'ラグジュアリー旅行コンパニオン', 'nav.hotels': 'ホテル', 'nav.vehicles': '車両', 'nav.map': '地図' },
  fr: { ...en, 'language.kicker': 'Choisir la langue', 'language.title': 'Choisissez votre langue de voyage', 'toast.languageSelected': 'Langue sélectionnée', 'home.kicker': 'Compagnon de voyage de luxe', 'nav.hotels': 'Hôtels', 'nav.vehicles': 'Véhicules', 'nav.map': 'Carte' },
  pl: { ...en, 'language.kicker': 'Wybierz język', 'language.title': 'Wybierz język podróży', 'toast.languageSelected': 'Wybrano język', 'home.kicker': 'Luksusowy asystent podróży', 'nav.hotels': 'Hotele', 'nav.vehicles': 'Pojazdy', 'nav.map': 'Mapa' },
  ta: { ...en, 'language.kicker': 'மொழியைத் தேர்ந்தெடுக்கவும்', 'language.title': 'உங்கள் பயண மொழியைத் தேர்ந்தெடுக்கவும்', 'toast.languageSelected': 'மொழி தேர்ந்தெடுக்கப்பட்டது', 'home.kicker': 'ஆடம்பர பயண துணை', 'nav.hotels': 'ஹோட்டல்கள்', 'nav.vehicles': 'வாகனங்கள்', 'nav.map': 'வரைபடம்' },
  si: { ...en, 'language.kicker': 'භාෂාව තෝරන්න', 'language.title': 'ඔබගේ සංචාරක භාෂාව තෝරන්න', 'toast.languageSelected': 'භාෂාව තෝරා ඇත', 'home.kicker': 'සුඛෝපභෝගී සංචාරක සහායක', 'nav.hotels': 'හෝටල්', 'nav.vehicles': 'වාහන', 'nav.map': 'සිතියම' },
  de: { ...en, 'language.kicker': 'Sprache wählen', 'language.title': 'Wählen Sie Ihre Reisesprache', 'toast.languageSelected': 'Sprache ausgewählt', 'home.kicker': 'Luxus-Reisebegleiter', 'nav.hotels': 'Hotels', 'nav.vehicles': 'Fahrzeuge', 'nav.map': 'Karte' },
  nl: { ...en, 'language.kicker': 'Kies taal', 'language.title': 'Kies uw reistaal', 'toast.languageSelected': 'Taal geselecteerd', 'home.kicker': 'Luxe reisassistent', 'nav.hotels': 'Hotels', 'nav.vehicles': 'Voertuigen', 'nav.map': 'Kaart' },
  it: { ...en, 'language.kicker': 'Scegli la lingua', 'language.title': 'Scegli la lingua del viaggio', 'toast.languageSelected': 'Lingua selezionata', 'home.kicker': 'Compagno di viaggio di lusso', 'nav.hotels': 'Hotel', 'nav.vehicles': 'Veicoli', 'nav.map': 'Mappa' },
  hi: { ...en, 'language.kicker': 'भाषा चुनें', 'language.title': 'अपनी यात्रा भाषा चुनें', 'toast.languageSelected': 'भाषा चुनी गई', 'home.kicker': 'लक्जरी यात्रा साथी', 'nav.hotels': 'होटल', 'nav.vehicles': 'वाहन', 'nav.map': 'नक्शा' },
};

export function createTranslator(language: AppLanguage) {
  const dictionary = dictionaries[language] || en;
  return (key: TranslationKey) => dictionary[key] || en[key] || key;
}
