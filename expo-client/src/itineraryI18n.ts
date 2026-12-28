import type { MobileLanguage } from './mobileI18n';

export type TravelStyleKey = 'Royal Heritage' | 'Coast & Safari' | 'Tea Country' | 'Family Comfort';
export type BudgetLevelKey = 'premium' | 'luxury' | 'ultra-luxury';
export type TravelMonthKey = 'This month' | 'Next month' | 'Flexible';

export type ItineraryTranslationKey =
  | 'itinerary.kicker'
  | 'itinerary.heroText'
  | 'itinerary.chooseStyle'
  | 'itinerary.tripControls'
  | 'itinerary.days'
  | 'itinerary.travelers'
  | 'itinerary.startCity'
  | 'itinerary.budgetLevel'
  | 'itinerary.halalFriendly'
  | 'itinerary.familyFriendly'
  | 'itinerary.generate'
  | 'itinerary.generating'
  | 'itinerary.upgrade'
  | 'itinerary.fallbackBanner'
  | 'itinerary.liveProposal'
  | 'itinerary.fallbackProposal'
  | 'itinerary.dayByDay'
  | 'itinerary.savedBoost'
  | 'itinerary.noSavedBoost'
  | 'itinerary.save'
  | 'itinerary.saved'
  | 'itinerary.retrySave'
  | 'itinerary.requestQuote'
  | 'itinerary.quoteKicker'
  | 'itinerary.quoteTitle'
  | 'itinerary.quoteText'
  | 'itinerary.travelWindow'
  | 'itinerary.monthThis'
  | 'itinerary.monthNext'
  | 'itinerary.monthFlexible'
  | 'itinerary.labelProposal'
  | 'itinerary.labelTravelers'
  | 'itinerary.labelBudget'
  | 'itinerary.labelRoute'
  | 'itinerary.labelStyle'
  | 'itinerary.labelEstimate'
  | 'itinerary.labelHotels'
  | 'itinerary.journeyOverview'
  | 'itinerary.routeLine'
  | 'itinerary.totalLine'
  | 'itinerary.hotelsLine'
  | 'itinerary.morning'
  | 'itinerary.afternoon'
  | 'itinerary.evening'
  | 'itinerary.hotelRec'
  | 'itinerary.chauffeur'
  | 'itinerary.openPoi'
  | 'itinerary.disclaimer'
  | 'itinerary.quotePrepared'
  | 'itinerary.markQuotePrepared'
  | 'itinerary.whatsApp'
  | 'itinerary.email'
  | 'itinerary.styleRoyalHeritage'
  | 'itinerary.styleCoastSafari'
  | 'itinerary.styleTeaCountry'
  | 'itinerary.styleFamilyComfort'
  | 'itinerary.budgetPremium'
  | 'itinerary.budgetLuxury'
  | 'itinerary.budgetUltraLuxury'
  | 'itinerary.metaDays'
  | 'itinerary.metaTravelers';

const en: Record<ItineraryTranslationKey, string> = {
  'itinerary.kicker': 'ROYAL ITINERARY PROPOSAL',
  'itinerary.heroText': 'Generate a private Sri Lanka route with hotels, chauffeur notes, safety tips and quote-ready planning.',
  'itinerary.chooseStyle': 'Choose travel style',
  'itinerary.tripControls': 'Trip controls',
  'itinerary.days': 'Days',
  'itinerary.travelers': 'Travelers',
  'itinerary.startCity': 'Start city',
  'itinerary.budgetLevel': 'Budget level',
  'itinerary.halalFriendly': 'Halal friendly',
  'itinerary.familyFriendly': 'Family friendly',
  'itinerary.generate': 'Generate {days}-day proposal',
  'itinerary.generating': 'Generating with AI...',
  'itinerary.upgrade': 'Upgrade',
  'itinerary.fallbackBanner': 'Curated fallback route shown. Upgrade for unlimited live AI proposals.',
  'itinerary.liveProposal': 'LIVE GEMINI PROPOSAL',
  'itinerary.fallbackProposal': 'CURATED FALLBACK PROPOSAL',
  'itinerary.dayByDay': 'Day-by-day journey',
  'itinerary.savedBoost': '{count} saved places used as preference signals.',
  'itinerary.noSavedBoost': 'No saved places yet. Save POIs/hotels to personalize this route.',
  'itinerary.save': 'Save to My Trips',
  'itinerary.saved': 'Saved to My Trips',
  'itinerary.retrySave': 'Retry save',
  'itinerary.requestQuote': 'Request quote',
  'itinerary.quoteKicker': 'ROYAL QUOTE REQUEST',
  'itinerary.quoteTitle': 'Send this itinerary to the travel desk',
  'itinerary.quoteText': 'A consultant can verify hotels, chauffeur availability, tickets, halal dining and final route timing before confirmation.',
  'itinerary.travelWindow': 'Travel window',
  'itinerary.monthThis': 'This month',
  'itinerary.monthNext': 'Next month',
  'itinerary.monthFlexible': 'Flexible',
  'itinerary.labelProposal': 'Proposal',
  'itinerary.labelTravelers': 'Travelers',
  'itinerary.labelBudget': 'Budget',
  'itinerary.labelRoute': 'Route',
  'itinerary.labelStyle': 'Style',
  'itinerary.labelEstimate': 'Estimate',
  'itinerary.labelHotels': 'Hotels',
  'itinerary.journeyOverview': 'ROYAL JOURNEY OVERVIEW',
  'itinerary.routeLine': 'Route: {route}',
  'itinerary.totalLine': 'Estimated total: {total}',
  'itinerary.hotelsLine': 'Recommended hotels: {hotels}',
  'itinerary.morning': 'MORNING',
  'itinerary.afternoon': 'AFTERNOON',
  'itinerary.evening': 'EVENING',
  'itinerary.hotelRec': 'HOTEL RECOMMENDATION',
  'itinerary.chauffeur': 'CHAUFFEUR NOTE',
  'itinerary.openPoi': 'Open matched POI guide',
  'itinerary.disclaimer': 'Inquiry-ready plan, not a confirmed booking or final price.',
  'itinerary.quotePrepared': 'Quote request prepared',
  'itinerary.markQuotePrepared': 'Mark as request prepared',
  'itinerary.whatsApp': 'WhatsApp',
  'itinerary.email': 'Email',
  'itinerary.styleRoyalHeritage': 'Royal Heritage',
  'itinerary.styleCoastSafari': 'Coast & Safari',
  'itinerary.styleTeaCountry': 'Tea Country',
  'itinerary.styleFamilyComfort': 'Family Comfort',
  'itinerary.budgetPremium': 'Premium',
  'itinerary.budgetLuxury': 'Luxury',
  'itinerary.budgetUltraLuxury': 'Ultra Luxury',
  'itinerary.metaDays': '{count} days',
  'itinerary.metaTravelers': '{count} travelers',
};

const styleKeyMap: Record<TravelStyleKey, ItineraryTranslationKey> = {
  'Royal Heritage': 'itinerary.styleRoyalHeritage',
  'Coast & Safari': 'itinerary.styleCoastSafari',
  'Tea Country': 'itinerary.styleTeaCountry',
  'Family Comfort': 'itinerary.styleFamilyComfort',
};

const budgetKeyMap: Record<BudgetLevelKey, ItineraryTranslationKey> = {
  premium: 'itinerary.budgetPremium',
  luxury: 'itinerary.budgetLuxury',
  'ultra-luxury': 'itinerary.budgetUltraLuxury',
};

const monthKeyMap: Record<TravelMonthKey, ItineraryTranslationKey> = {
  'This month': 'itinerary.monthThis',
  'Next month': 'itinerary.monthNext',
  Flexible: 'itinerary.monthFlexible',
};

function localeBlock(partial: Partial<Record<ItineraryTranslationKey, string>>) {
  return partial;
}

const localized: Partial<Record<MobileLanguage, Partial<Record<ItineraryTranslationKey, string>>>> = {
  ar: localeBlock({
    'itinerary.chooseStyle': 'اختر نمط السفر',
    'itinerary.tripControls': 'تفاصيل الرحلة',
    'itinerary.days': 'عدد الأيام',
    'itinerary.travelers': 'المسافرون',
    'itinerary.startCity': 'نقطة البداية',
    'itinerary.budgetLevel': 'مستوى الميزانية',
    'itinerary.halalFriendly': 'حلال',
    'itinerary.familyFriendly': 'عائلي',
    'itinerary.dayByDay': 'الجدول اليومي',
    'itinerary.generate': 'إنشاء خطة {days} أيام',
    'itinerary.generating': 'جاري التوليد بالذكاء الاصطناعي...',
    'itinerary.save': 'حفظ في رحلاتي',
    'itinerary.requestQuote': 'طلب عرض سعر',
    'itinerary.styleRoyalHeritage': 'تراث ملكي',
    'itinerary.styleCoastSafari': 'الساحل والسفاري',
    'itinerary.styleTeaCountry': 'بلاد الشاي',
    'itinerary.styleFamilyComfort': 'راحة العائلة',
  }),
  fr: localeBlock({
    'itinerary.kicker': 'PROPOSITION D’ITINÉRAIRE ROYAL',
    'itinerary.heroText': 'Générez un circuit privé au Sri Lanka avec hôtels, notes chauffeur, conseils sécurité et planification prête pour devis.',
    'itinerary.chooseStyle': 'Choisir le style de voyage',
    'itinerary.tripControls': 'Paramètres du voyage',
    'itinerary.days': 'Jours',
    'itinerary.travelers': 'Voyageurs',
    'itinerary.startCity': 'Ville de départ',
    'itinerary.budgetLevel': 'Niveau de budget',
    'itinerary.halalFriendly': 'Options halal',
    'itinerary.familyFriendly': 'Adapté aux familles',
    'itinerary.generate': 'Générer une proposition de {days} jours',
    'itinerary.generating': 'Génération par l’IA...',
    'itinerary.upgrade': 'Passer à Royal',
    'itinerary.fallbackBanner': 'Itinéraire sélectionné affiché. Passez à Royal pour des propositions IA illimitées.',
    'itinerary.liveProposal': 'PROPOSITION IA EN DIRECT',
    'itinerary.fallbackProposal': 'PROPOSITION SÉLECTIONNÉE',
    'itinerary.dayByDay': 'Parcours jour par jour',
    'itinerary.savedBoost': '{count} lieu(x) enregistré(s) utilisé(s) comme préférences.',
    'itinerary.noSavedBoost': 'Aucun lieu enregistré. Ajoutez des favoris pour personnaliser ce circuit.',
    'itinerary.save': 'Enregistrer dans Mes voyages',
    'itinerary.saved': 'Enregistré dans Mes voyages',
    'itinerary.retrySave': 'Réessayer l’enregistrement',
    'itinerary.requestQuote': 'Demander un devis',
    'itinerary.quoteKicker': 'DEMANDE DE DEVIS ROYAL',
    'itinerary.quoteTitle': 'Envoyer cet itinéraire à notre équipe',
    'itinerary.quoteText': 'Un conseiller vérifie les hôtels, la disponibilité du chauffeur, les billets, la restauration et les temps de trajet avant confirmation.',
    'itinerary.travelWindow': 'Période de voyage',
    'itinerary.monthThis': 'Ce mois-ci',
    'itinerary.monthNext': 'Le mois prochain',
    'itinerary.monthFlexible': 'Flexible',
    'itinerary.labelProposal': 'Proposition',
    'itinerary.labelTravelers': 'Voyageurs',
    'itinerary.labelBudget': 'Budget',
    'itinerary.labelRoute': 'Itinéraire',
    'itinerary.labelStyle': 'Style',
    'itinerary.labelEstimate': 'Estimation',
    'itinerary.labelHotels': 'Hôtels',
    'itinerary.journeyOverview': 'APERÇU DU VOYAGE ROYAL',
    'itinerary.routeLine': 'Itinéraire : {route}',
    'itinerary.totalLine': 'Estimation totale : {total}',
    'itinerary.hotelsLine': 'Hôtels recommandés : {hotels}',
    'itinerary.morning': 'MATIN',
    'itinerary.afternoon': 'APRÈS-MIDI',
    'itinerary.evening': 'SOIRÉE',
    'itinerary.hotelRec': 'RECOMMANDATION HÔTEL',
    'itinerary.chauffeur': 'NOTE CHAUFFEUR',
    'itinerary.openPoi': 'Ouvrir le guide du lieu',
    'itinerary.disclaimer': 'Programme indicatif pour devis, non confirmé.',
    'itinerary.quotePrepared': 'Demande de devis préparée',
    'itinerary.markQuotePrepared': 'Marquer comme demande prête',
    'itinerary.whatsApp': 'WhatsApp',
    'itinerary.email': 'E-mail',
    'itinerary.styleRoyalHeritage': 'Patrimoine royal',
    'itinerary.styleCoastSafari': 'Côte et safari',
    'itinerary.styleTeaCountry': 'Pays du thé',
    'itinerary.styleFamilyComfort': 'Confort familial',
    'itinerary.budgetPremium': 'Premium',
    'itinerary.budgetLuxury': 'Luxe',
    'itinerary.budgetUltraLuxury': 'Ultra Luxe',
    'itinerary.metaDays': '{count} jours',
    'itinerary.metaTravelers': '{count} voyageurs',
  }),
  zh: localeBlock({
    'itinerary.chooseStyle': '选择旅行风格',
    'itinerary.tripControls': '行程控制',
    'itinerary.days': '天数',
    'itinerary.travelers': '旅客',
    'itinerary.startCity': '出发城市',
    'itinerary.budgetLevel': '预算等级',
    'itinerary.halalFriendly': '清真友好',
    'itinerary.familyFriendly': '家庭友好',
    'itinerary.dayByDay': '每日行程',
    'itinerary.generate': '生成{days}天方案',
    'itinerary.generating': 'AI生成中...',
    'itinerary.save': '保存到我的行程',
    'itinerary.requestQuote': '请求报价',
    'itinerary.styleRoyalHeritage': '皇家遗产',
    'itinerary.styleCoastSafari': '海岸与 safari',
    'itinerary.styleTeaCountry': '茶区',
    'itinerary.styleFamilyComfort': '家庭舒适',
  }),
  de: localeBlock({
    'itinerary.chooseStyle': 'Reisestil wahlen',
    'itinerary.tripControls': 'Reiseeinstellungen',
    'itinerary.days': 'Tage',
    'itinerary.travelers': 'Reisende',
    'itinerary.startCity': 'Startstadt',
    'itinerary.budgetLevel': 'Budget',
    'itinerary.dayByDay': 'Tag fur Tag',
    'itinerary.generate': '{days}-Tage-Vorschlag erstellen',
    'itinerary.save': 'In Meine Reisen speichern',
    'itinerary.requestQuote': 'Angebot anfragen',
  }),
  pl: localeBlock({
    'itinerary.chooseStyle': 'Wybierz styl',
    'itinerary.tripControls': 'Ustawienia wyjazdu',
    'itinerary.days': 'Dni',
    'itinerary.travelers': 'Podrozni',
    'itinerary.startCity': 'Miasto startu',
    'itinerary.budgetLevel': 'Budzet',
    'itinerary.dayByDay': 'Plan dzienny',
    'itinerary.generate': 'Generuj plan na {days} dni',
    'itinerary.save': 'Zapisz w Moje wycieczki',
    'itinerary.requestQuote': 'Popros o wycene',
  }),
  si: localeBlock({
    'itinerary.chooseStyle': 'ගමන් ශෛලිය තෝරන්න',
    'itinerary.tripControls': 'ගමන් පාලන',
    'itinerary.days': 'දින',
    'itinerary.travelers': 'ගමන්කරුවන්',
    'itinerary.startCity': 'ආරම්භක නගරය',
    'itinerary.budgetLevel': 'අයවැය',
    'itinerary.dayByDay': 'දිනපතා ගමන',
    'itinerary.generate': '{days} දින සැලසුම සාදන්න',
    'itinerary.save': 'මගේ ගමන් වලට සුරකින්න',
    'itinerary.requestQuote': 'මිල ගණන් ඉල්ලන්න',
  }),
  ta: localeBlock({
    'itinerary.chooseStyle': 'பயண பாணியை தேர்வு செய்',
    'itinerary.tripControls': 'பயண கட்டுப்பாடுகள்',
    'itinerary.days': 'நாட்கள்',
    'itinerary.travelers': 'பயணிகள்',
    'itinerary.startCity': 'தொடக்க நகரம்',
    'itinerary.budgetLevel': 'பட்ஜெட்',
    'itinerary.dayByDay': 'நாள்தோறும் பயணம்',
    'itinerary.generate': '{days} நாள் திட்டம் உருவாக்கு',
    'itinerary.save': 'என் பயணங்களில் சேமி',
    'itinerary.requestQuote': 'விலை கேள்வி',
  }),
  hi: localeBlock({
    'itinerary.chooseStyle': 'यात्रा शैली चुनें',
    'itinerary.tripControls': 'यात्रा नियंत्रण',
    'itinerary.days': 'दिन',
    'itinerary.travelers': 'यात्री',
    'itinerary.startCity': 'प्रारंभ शहर',
    'itinerary.budgetLevel': 'बजट',
    'itinerary.dayByDay': 'दिन-प्रतिदिन यात्रा',
    'itinerary.generate': '{days}-दिन का प्रस्ताव बनाएं',
    'itinerary.save': 'मेरी यात्राओं में सहेजें',
    'itinerary.requestQuote': 'कोटेशन अनुरोध',
  }),
  ja: localeBlock({
    'itinerary.chooseStyle': '旅行スタイルを選択',
    'itinerary.tripControls': '旅行設定',
    'itinerary.days': '日数',
    'itinerary.travelers': '旅行者',
    'itinerary.startCity': '出発都市',
    'itinerary.budgetLevel': '予算',
    'itinerary.dayByDay': '日別旅程',
    'itinerary.generate': '{days}日間の提案を生成',
    'itinerary.save': 'マイトリップに保存',
    'itinerary.requestQuote': '見積もり依頼',
  }),
  ru: localeBlock({
    'itinerary.chooseStyle': 'Выберите стиль',
    'itinerary.tripControls': 'Параметры поездки',
    'itinerary.days': 'Дни',
    'itinerary.travelers': 'Путешественники',
    'itinerary.startCity': 'Город начала',
    'itinerary.budgetLevel': 'Бюджет',
    'itinerary.dayByDay': 'Маршрут по дням',
    'itinerary.generate': 'Создать план на {days} дней',
    'itinerary.save': 'Сохранить в Мои поездки',
    'itinerary.requestQuote': 'Запросить расчет',
  }),
  ko: localeBlock({
    'itinerary.chooseStyle': '여행 스타일 선택',
    'itinerary.tripControls': '여행 설정',
    'itinerary.days': '일수',
    'itinerary.travelers': '여행자',
    'itinerary.startCity': '출발 도시',
    'itinerary.budgetLevel': '예산',
    'itinerary.dayByDay': '일별 여정',
    'itinerary.generate': '{days}일 제안 생성',
    'itinerary.save': '내 여행에 저장',
    'itinerary.requestQuote': '견적 요청',
  }),
};

export function createItineraryTranslator(language: MobileLanguage) {
  const dictionary = localized[language] || {};
  return (key: ItineraryTranslationKey, vars?: Record<string, string | number>) => {
    const template = dictionary[key] || en[key] || key;
    if (!vars) return template;
    return Object.entries(vars).reduce(
      (text, [name, value]) => text.replace(`{${name}}`, String(value)),
      template,
    );
  };
}

export function travelStyleLabel(t: ReturnType<typeof createItineraryTranslator>, style: TravelStyleKey) {
  return t(styleKeyMap[style]);
}

export function budgetLabel(t: ReturnType<typeof createItineraryTranslator>, level: BudgetLevelKey) {
  return t(budgetKeyMap[level]);
}

export function travelMonthLabel(t: ReturnType<typeof createItineraryTranslator>, month: TravelMonthKey) {
  return t(monthKeyMap[month]);
}

export function travelMonthOptions(): TravelMonthKey[] {
  return ['This month', 'Next month', 'Flexible'];
}

export const travelStyleOptions: TravelStyleKey[] = ['Royal Heritage', 'Coast & Safari', 'Tea Country', 'Family Comfort'];
export const budgetLevelOptions: BudgetLevelKey[] = ['premium', 'luxury', 'ultra-luxury'];
