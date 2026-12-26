import type { MobileLanguage } from './mobileI18n';
import type { RegionalTourKey } from './regionalToursData';

type ExtraCopy = {
  continueWithGoogle: string;
  signingInGoogle: string;
  chooseRegion: string;
  foodAny: string;
  foodHalal: string;
  foodVegetarian: string;
  foodSeafood: string;
  regions: Record<'all' | RegionalTourKey, string>;
};

const EXTRA_COPY: Record<string, ExtraCopy> = {
  en: {
    continueWithGoogle: 'Continue with Google',
    signingInGoogle: 'Signing in with Google...',
    chooseRegion: 'Choose Sri Lanka Region',
    foodAny: 'Any Food',
    foodHalal: 'Halal',
    foodVegetarian: 'Vegetarian',
    foodSeafood: 'Seafood',
    regions: {
      all: 'All Regions',
      southern: 'Southern',
      eastern: 'Eastern',
      northern: 'Northern',
      cultural: 'Cultural',
      'hill-country': 'Hill Country',
      wildlife: 'Wildlife',
    },
  },
  ar: {
    continueWithGoogle: 'المتابعة باستخدام Google',
    signingInGoogle: 'جارٍ تسجيل الدخول عبر Google...',
    chooseRegion: 'اختر منطقة سريلانكا',
    foodAny: 'أي طعام',
    foodHalal: 'حلال',
    foodVegetarian: 'نباتي',
    foodSeafood: 'مأكولات بحرية',
    regions: {
      all: 'كل المناطق',
      southern: 'الجنوب',
      eastern: 'الشرق',
      northern: 'الشمال',
      cultural: 'الثقافية',
      'hill-country': 'المرتفعات',
      wildlife: 'السفاري',
    },
  },
  fr: {
    continueWithGoogle: 'Continuer avec Google',
    signingInGoogle: 'Connexion avec Google...',
    chooseRegion: 'Choisir une région du Sri Lanka',
    foodAny: 'Tous les plats',
    foodHalal: 'Halal',
    foodVegetarian: 'Végétarien',
    foodSeafood: 'Fruits de mer',
    regions: {
      all: 'Toutes les régions',
      southern: 'Sud',
      eastern: 'Est',
      northern: 'Nord',
      cultural: 'Culturel',
      'hill-country': 'Hautes terres',
      wildlife: 'Safari',
    },
  },
  zh: {
    continueWithGoogle: '使用 Google 继续',
    signingInGoogle: '正在使用 Google 登录...',
    chooseRegion: '选择斯里兰卡地区',
    foodAny: '不限餐饮',
    foodHalal: '清真',
    foodVegetarian: '素食',
    foodSeafood: '海鲜',
    regions: {
      all: '全部地区',
      southern: '南部海岸',
      eastern: '东部海岸',
      northern: '北部',
      cultural: '文化三角',
      'hill-country': '中部高地',
      wildlife: '野生动物',
    },
  },
  de: {
    continueWithGoogle: 'Mit Google fortfahren',
    signingInGoogle: 'Anmeldung über Google...',
    chooseRegion: 'Region in Sri Lanka wählen',
    foodAny: 'Alle Küchen',
    foodHalal: 'Halal',
    foodVegetarian: 'Vegetarisch',
    foodSeafood: 'Meeresfrüchte',
    regions: {
      all: 'Alle Regionen',
      southern: 'Süden',
      eastern: 'Osten',
      northern: 'Norden',
      cultural: 'Kultur',
      'hill-country': 'Hochland',
      wildlife: 'Safari',
    },
  },
  pl: {
    continueWithGoogle: 'Kontynuuj z Google',
    signingInGoogle: 'Logowanie przez Google...',
    chooseRegion: 'Wybierz region Sri Lanki',
    foodAny: 'Dowolna kuchnia',
    foodHalal: 'Halal',
    foodVegetarian: 'Wegetariańska',
    foodSeafood: 'Owoce morza',
    regions: {
      all: 'Wszystkie regiony',
      southern: 'Południe',
      eastern: 'Wschód',
      northern: 'Północ',
      cultural: 'Kultura',
      'hill-country': 'Wyżyny',
      wildlife: 'Safari',
    },
  },
  si: {
    continueWithGoogle: 'Google සමඟ ඉදිරියට යන්න',
    signingInGoogle: 'Google සමඟ පිවිසෙමින්...',
    chooseRegion: 'ශ්‍රී ලංකා කලාපය තෝරන්න',
    foodAny: 'ඕනෑම ආහාර',
    foodHalal: 'හලාල්',
    foodVegetarian: 'නිර්මාංශ',
    foodSeafood: 'මුහුදු ආහාර',
    regions: {
      all: 'සියලුම කලාප',
      southern: 'දකුණ',
      eastern: 'නැගෙනහිර',
      northern: 'උතුර',
      cultural: 'සංස්කෘතික',
      'hill-country': 'උඩරට',
      wildlife: 'වනජීවී',
    },
  },
  ta: {
    continueWithGoogle: 'Google உடன் தொடரவும்',
    signingInGoogle: 'Google மூலம் உள்நுழைகிறது...',
    chooseRegion: 'இலங்கை பிராந்தியத்தைத் தேர்ந்தெடுக்கவும்',
    foodAny: 'எந்த உணவும்',
    foodHalal: 'ஹலால்',
    foodVegetarian: 'சைவம்',
    foodSeafood: 'கடல் உணவு',
    regions: {
      all: 'அனைத்து பகுதிகள்',
      southern: 'தெற்கு',
      eastern: 'கிழக்கு',
      northern: 'வடக்கு',
      cultural: 'கலாச்சாரம்',
      'hill-country': 'மலைநாடு',
      wildlife: 'வனவிலங்கு',
    },
  },
  hi: {
    continueWithGoogle: 'Google से जारी रखें',
    signingInGoogle: 'Google से साइन इन हो रहा है...',
    chooseRegion: 'श्रीलंका क्षेत्र चुनें',
    foodAny: 'कोई भी भोजन',
    foodHalal: 'हलाल',
    foodVegetarian: 'शाकाहारी',
    foodSeafood: 'सीफ़ूड',
    regions: {
      all: 'सभी क्षेत्र',
      southern: 'दक्षिणी',
      eastern: 'पूर्वी',
      northern: 'उत्तरी',
      cultural: 'सांस्कृतिक',
      'hill-country': 'पहाड़ी क्षेत्र',
      wildlife: 'वन्यजीव',
    },
  },
  ja: {
    continueWithGoogle: 'Google で続行',
    signingInGoogle: 'Google でログイン中...',
    chooseRegion: 'スリランカのエリアを選択',
    foodAny: '指定なし',
    foodHalal: 'ハラール',
    foodVegetarian: 'ベジタリアン',
    foodSeafood: 'シーフード',
    regions: {
      all: '全エリア',
      southern: '南部',
      eastern: '東部',
      northern: '北部',
      cultural: '文化三角地帯',
      'hill-country': '高地',
      wildlife: 'サファリ',
    },
  },
  ru: {
    continueWithGoogle: 'Продолжить через Google',
    signingInGoogle: 'Вход через Google...',
    chooseRegion: 'Выберите регион Шри-Ланки',
    foodAny: 'Любая кухня',
    foodHalal: 'Халяль',
    foodVegetarian: 'Вегетарианская',
    foodSeafood: 'Морепродукты',
    regions: {
      all: 'Все регионы',
      southern: 'Юг',
      eastern: 'Восток',
      northern: 'Север',
      cultural: 'Культура',
      'hill-country': 'Горы',
      wildlife: 'Сафари',
    },
  },
  ko: {
    continueWithGoogle: 'Google로 계속하기',
    signingInGoogle: 'Google 로그인 중...',
    chooseRegion: '스리랑카 지역 선택',
    foodAny: '모든 음식',
    foodHalal: '할랄',
    foodVegetarian: '채식',
    foodSeafood: '해산물',
    regions: {
      all: '전체 지역',
      southern: '남부',
      eastern: '동부',
      northern: '북부',
      cultural: '문화 삼각지대',
      'hill-country': '고원 지대',
      wildlife: '사파리',
    },
  },
};

export function getExtraCopy(language: MobileLanguage): ExtraCopy {
  return EXTRA_COPY[language] || EXTRA_COPY.en;
}

export function getLocalizedRegionOptions(language: MobileLanguage): { id: 'all' | RegionalTourKey; key: 'all' | RegionalTourKey; label: string }[] {
  const r = getExtraCopy(language).regions;
  return [
    { id: 'all', key: 'all', label: r.all },
    { id: 'southern', key: 'southern', label: r.southern },
    { id: 'eastern', key: 'eastern', label: r.eastern },
    { id: 'northern', key: 'northern', label: r.northern },
    { id: 'cultural', key: 'cultural', label: r.cultural },
    { id: 'hill-country', key: 'hill-country', label: r['hill-country'] },
    { id: 'wildlife', key: 'wildlife', label: r.wildlife },
  ];
}
