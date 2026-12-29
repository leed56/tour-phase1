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
  'paywall.headline': 'Ceylon Royal Membership',
  'paywall.subHeadline': 'Elevate your Sri Lanka journey with expanded AI planning, curated luxury hotel matching, and hidden destinations.',
  'paywall.price': 'Monthly Auto-Renewing Plan',
  'paywall.feature.1': 'Unlimited AI Royal Concierge conversations',
  'paywall.feature.2': 'Unlimited smart AI day-by-day itineraries',
  'paywall.feature.3': 'Access to curated secret Sri Lanka destinations',
  'paywall.feature.4': 'Expanded luxury hotel recommendations near every POI',
  'paywall.feature.5': 'Save itineraries offline in My Trips',
  'paywall.feature.6': 'Enhanced regional & seasonal travel intelligence',
  'paywall.feature.7': 'Cross-device Royal access on iOS, Android & Web',
  'paywall.reassurance': 'Monthly auto-renewing subscription. Renews automatically unless cancelled at least 24 hours before the end of the current period in your store account settings.',
  'paywall.subscribe': 'Subscribe to Ceylon Royal',
  'paywall.skip': 'Continue with Free Explorer',
  'paywall.restore': 'Restore Purchases',
};

const localized: Partial<Record<MobileLanguage, Partial<Record<PaywallTranslationKey, string>>>> = {
  ar: {
    'paywall.headline': 'عضوية Ceylon Royal',
    'paywall.subHeadline': 'ارتقِ برحلتك في سريلانكا مع تخطيط ذكي غير محدود وفنادق فاخرة ووجهات مخفية',
    'paywall.price': 'اشتراك شهري يتجدد تلقائياً',
    'paywall.feature.1': 'محادثات غير محدودة مع مساعد Royal AI',
    'paywall.feature.2': 'إنشاء خطط سفر يومية ذكية غير محدودة',
    'paywall.feature.3': 'الوصول إلى وجهات سريلانكا السرية المختارة',
    'paywall.feature.4': 'توصيات فنادق فاخرة موسعة بالقرب من كل معلم',
    'paywall.feature.5': 'حفظ الخطط دون اتصال في رحلاتي',
    'paywall.feature.6': 'معلومات سفر إقليمية وموسمية متقدمة',
    'paywall.feature.7': 'مزامنة عضوية Royal عبر iOS وAndroid والويب',
    'paywall.reassurance': 'اشتراك شهري يتجدد تلقائياً ما لم يتم إلغاؤه قبل 24 ساعة من نهاية الفترة الحالية عبر إعدادات المتجر.',
    'paywall.subscribe': 'اشترك في Ceylon Royal',
    'paywall.skip': 'المتابعة بخطة Free Explorer',
    'paywall.restore': 'استعادة المشتريات',
  },
  fr: {
    'paywall.headline': 'Abonnement Ceylon Royal',
    'paywall.subHeadline': 'Sublimez votre voyage au Sri Lanka avec un Concierge IA illimité, des hôtels d’exception et des lieux secrets.',
    'paywall.price': 'Abonnement mensuel renouvelable',
    'paywall.feature.1': 'Conversations illimitées avec le Concierge IA Royal',
    'paywall.feature.2': 'Création illimitée d’itinéraires IA jour par jour',
    'paywall.feature.3': 'Accès aux lieux secrets vérifiés du Sri Lanka',
    'paywall.feature.4': 'Recommandations étendues d’hôtels de luxe à proximité',
    'paywall.feature.5': 'Itinéraires enregistrés hors ligne dans Mes Voyages',
    'paywall.feature.6': 'Conseils régionaux et saisonniers enrichis',
    'paywall.feature.7': 'Accès Royal synchronisé sur iOS, Android et Web',
    'paywall.reassurance': 'Abonnement mensuel à renouvellement automatique. Renouvelé automatiquement sauf annulation au moins 24 h avant la fin de la période en cours dans les réglages de votre boutique.',
    'paywall.subscribe': 'S’abonner à Ceylon Royal',
    'paywall.skip': 'Continuer avec Free Explorer',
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
