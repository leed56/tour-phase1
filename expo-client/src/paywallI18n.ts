import type { MobileLanguage } from './mobileI18n';

export type PaywallTranslationKey =
  | 'paywall.headline'
  | 'paywall.subHeadline'
  | 'paywall.price'
  | 'paywall.feature.1'
  | 'paywall.feature.2'
  | 'paywall.feature.3'
  | 'paywall.feature.4'
  | 'paywall.feature.5'
  | 'paywall.feature.6'
  | 'paywall.feature.7'
  | 'paywall.reassurance'
  | 'paywall.subscribe'
  | 'paywall.skip'
  | 'paywall.restore';

const en: Record<PaywallTranslationKey, string> = {
  'paywall.headline': 'Unlock AI & Secret POIs',
  'paywall.subHeadline': 'Discover Sri Lanka with unlimited concierge, itineraries, and hidden gems',
  'paywall.price': 'USD 1.99 / 30 Days',
  'paywall.feature.1': 'Unlimited AI Royal Concierge',
  'paywall.feature.2': 'Smart AI itinerary generation',
  'paywall.feature.3': 'Unlock secret POI locations',
  'paywall.feature.4': 'Premium hotel AI matching',
  'paywall.feature.5': 'Offline saved itineraries',
  'paywall.feature.6': 'Ad-free discovery experience',
  'paywall.feature.7': 'Deeper crowd feed & travel intel',
  'paywall.reassurance': 'One-time payment · No auto-renewal',
  'paywall.subscribe': 'Start Royal Experience',
  'paywall.skip': 'Continue with Free plan',
  'paywall.restore': 'Restore purchases',
};

const localized: Partial<Record<MobileLanguage, Partial<Record<PaywallTranslationKey, string>>>> = {
  ar: {
    'paywall.headline': 'افتح الذكاء الاصطناعي والأماكن السرية',
    'paywall.subHeadline': 'اكتشف سريلانكا مع مساعد غير محدود، خطط سفر، ووجهات مخفية',
    'paywall.price': 'USD 1.99 / 30 يوماً',
    'paywall.feature.1': 'مساعد Royal AI غير محدود',
    'paywall.feature.2': 'إنشاء خطط سفر ذكية',
    'paywall.feature.3': 'فتح مواقع POI السرية',
    'paywall.feature.4': 'مطابقة فنادق فاخرة بالذكاء الاصطناعي',
    'paywall.feature.5': 'خطط محفوظة دون اتصال',
    'paywall.feature.6': 'تجربة استكشاف بدون إعلانات',
    'paywall.feature.7': 'تغذية مجتمعية وتحديثات سفر أعمق',
    'paywall.reassurance': 'دفعة واحدة · بدون تجديد تلقائي',
    'paywall.subscribe': 'ابدأ تجربة Royal',
    'paywall.skip': 'المتابعة بالخطة المجانية',
    'paywall.restore': 'استعادة المشتريات',
  },
  fr: {
    'paywall.headline': 'Débloquer l’IA et les lieux secrets',
    'paywall.subHeadline': 'Découvrez le Sri Lanka avec concierge illimité, itinéraires intelligents et perles cachées',
    'paywall.price': '1,99 USD / 30 jours',
    'paywall.feature.1': 'Concierge IA Royal illimité',
    'paywall.feature.2': 'Création d’itinéraires IA sur mesure',
    'paywall.feature.3': 'Accès aux lieux secrets vérifiés',
    'paywall.feature.4': 'Sélection d’hôtels de luxe par IA',
    'paywall.feature.5': 'Itinéraires enregistrés hors ligne',
    'paywall.feature.6': 'Découverte sans publicité',
    'paywall.feature.7': 'Fil communauté et conseils avancés',
    'paywall.reassurance': 'Paiement unique · Sans renouvellement automatique',
    'paywall.subscribe': 'Démarrer l’expérience Royal',
    'paywall.skip': 'Continuer avec le forfait gratuit',
    'paywall.restore': 'Restaurer les achats',
  },
  de: {
    'paywall.headline': 'KI und geheime POIs freischalten',
    'paywall.subHeadline': 'Sri Lanka mit unbegrenztem Concierge, Routen und Geheimtipps entdecken',
    'paywall.subscribe': 'Royal Experience starten',
    'paywall.skip': 'Mit Gratisplan fortfahren',
  },
  zh: {
    'paywall.headline': '解锁 AI 与秘密景点',
    'paywall.subHeadline': '无限礼宾、智能行程与隐藏目的地，探索斯里兰卡',
    'paywall.subscribe': '开启 Royal 体验',
    'paywall.skip': '继续使用免费方案',
  },
  ru: {
    'paywall.headline': 'Откройте ИИ и секретные POI',
    'paywall.subHeadline': 'Шри-Ланка с безлимитным консьержем, маршрутами и скрытыми местами',
    'paywall.subscribe': 'Начать Royal Experience',
    'paywall.skip': 'Продолжить с бесплатным планом',
  },
  ja: {
    'paywall.headline': 'AIと秘密POIを解放',
    'paywall.subHeadline': '無制限コンシェルジュ、旅程、隠れた名所でスリランカを発見',
    'paywall.subscribe': 'Royal体験を始める',
    'paywall.skip': '無料プランで続ける',
  },
  ko: {
    'paywall.headline': 'AI 및 비밀 POI 잠금 해제',
    'paywall.subHeadline': '무제한 컨시어지, 일정, 숨은 명소로 스리랑카 탐험',
    'paywall.subscribe': 'Royal 체험 시작',
    'paywall.skip': '무료 플랜으로 계속',
  },
  hi: {
    'paywall.headline': 'AI और गुप्त POI अनलॉक करें',
    'paywall.subscribe': 'Royal अनुभव शुरू करें',
    'paywall.skip': 'मुफ्त योजना जारी रखें',
  },
  pl: {
    'paywall.headline': 'Odblokuj AI i sekretne POI',
    'paywall.subscribe': 'Rozpocznij Royal Experience',
    'paywall.skip': 'Kontynuuj z planem darmowym',
  },
  si: {
    'paywall.subscribe': 'Royal Experience ආරම්භ කරන්න',
    'paywall.skip': 'නොමිලේ සැලසුම සමඟ ඉදිරියට',
  },
  ta: {
    'paywall.subscribe': 'Royal அனுபவத்தை தொடங்குங்கள்',
    'paywall.skip': 'இலவச திட்டத்துடன் தொடரவும்',
  },
};

export type PaywallTranslator = ReturnType<typeof createPaywallTranslator>;

export function createPaywallTranslator(language: MobileLanguage) {
  const dictionary = localized[language] || {};
  return (key: PaywallTranslationKey) => dictionary[key] || en[key] || key;
}

export function paywallFeatures(t: PaywallTranslator) {
  return [
    t('paywall.feature.1'),
    t('paywall.feature.2'),
    t('paywall.feature.3'),
    t('paywall.feature.4'),
    t('paywall.feature.5'),
    t('paywall.feature.6'),
    t('paywall.feature.7'),
  ];
}
