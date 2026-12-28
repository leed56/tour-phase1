import type { MobileLanguage } from './mobileI18n';

export type AntiscamTranslationKey =
  | 'antiscam.travelIntelligence'
  | 'antiscam.title'
  | 'antiscam.subtitle'
  | 'antiscam.tukTuk.title'
  | 'antiscam.tukTuk.desc'
  | 'antiscam.kilometers'
  | 'antiscam.fairPrice'
  | 'antiscam.converter.title'
  | 'antiscam.converter.desc'
  | 'antiscam.convertedValue'
  | 'antiscam.traps.title'
  | 'antiscam.trap.spice.title'
  | 'antiscam.trap.spice.desc'
  | 'antiscam.trap.gem.title'
  | 'antiscam.trap.gem.desc'
  | 'antiscam.trap.train.title'
  | 'antiscam.trap.train.desc'
  | 'antiscam.trap.temple.title'
  | 'antiscam.trap.temple.desc'
  | 'antiscam.trap.elephant.title'
  | 'antiscam.trap.elephant.desc'
  | 'antiscam.trap.stranger.title'
  | 'antiscam.trap.stranger.desc'
  | 'antiscam.safety.title'
  | 'antiscam.safety.text';

const en: Record<AntiscamTranslationKey, string> = {
  'antiscam.travelIntelligence': 'Travel Intelligence',
  'antiscam.title': 'Anti-Scam Guide',
  'antiscam.subtitle': 'Exclusive Royal Member protection',
  'antiscam.tukTuk.title': 'Tuk-Tuk Fare Calculator',
  'antiscam.tukTuk.desc': 'Enter estimated distance (km) to get the fair local rate. Show your driver this screen — do not pay more than this.',
  'antiscam.kilometers': 'Kilometers',
  'antiscam.fairPrice': 'FAIR PRICE ESTIMATE',
  'antiscam.converter.title': 'LKR Currency Converter',
  'antiscam.converter.desc': 'Convert Sri Lankan Rupees to your home currency before paying, so you always know the real value.',
  'antiscam.convertedValue': 'CONVERTED VALUE',
  'antiscam.traps.title': 'Common Tourist Traps',
  'antiscam.trap.spice.title': "The 'Spice Garden' Tour",
  'antiscam.trap.spice.desc': "Tuk-tuk drivers offer a 'free' tour to a spice or herbal garden. Products are often 10x the street price and the driver earns a large commission. Politely decline.",
  'antiscam.trap.gem.title': 'Fake Gem Shops',
  'antiscam.trap.gem.desc': 'Beware of massive discounts on sapphires or gems from unauthorized dealers near tourist hubs. Always demand a certified gemological certificate before purchasing.',
  'antiscam.trap.train.title': "The 'Train is Full' Scam",
  'antiscam.trap.train.desc': 'Scammers near Kandy train station claim the Ella train is cancelled or full, pushing you into expensive private taxis. Always verify at the official ticket counter.',
  'antiscam.trap.temple.title': "The 'Closed Temple' Redirect",
  'antiscam.trap.temple.desc': "A stranger tells you a famous temple or sight is closed today, then offers to take you to an 'equally good' alternative — which is usually a shop. Always verify closures online.",
  'antiscam.trap.elephant.title': 'Elephant Photo Overcharges',
  'antiscam.trap.elephant.desc': 'At popular elephant sites, unofficial handlers charge inflated fees for photos. Only pay at the official ticket booth and agree on price before taking any photos.',
  'antiscam.trap.stranger.title': 'The Friendly Stranger Invite',
  'antiscam.trap.stranger.desc': "A friendly local invites you to 'tea at their uncle's shop'. You'll be expected to buy expensive goods out of social pressure. It's a practised routine — politely decline.",
  'antiscam.safety.title': 'Royal Member Safety Tip',
  'antiscam.safety.text': 'When in doubt, call your hotel concierge or use the in-app AI Travel Concierge for real-time advice from verified local knowledge.',
};

const localized: Partial<Record<MobileLanguage, Partial<Record<AntiscamTranslationKey, string>>>> = {
  ar: {
    'antiscam.travelIntelligence': 'ذكاء السفر',
    'antiscam.title': 'دليل مكافحة الاحتيال',
    'antiscam.subtitle': 'حماية حصرية لأعضاء Royal',
    'antiscam.tukTuk.title': 'حاسبة أجرة التوك توك',
    'antiscam.tukTuk.desc': 'أدخل المسافة التقديرية (كم) للحصول على السعر المحلي العادل. اعرض هذه الشاشة على السائق — لا تدفع أكثر.',
    'antiscam.kilometers': 'كيلومترات',
    'antiscam.fairPrice': 'تقدير السعر العادل',
    'antiscam.converter.title': 'محول العملة LKR',
    'antiscam.converter.desc': 'حوّل الروبية السريلانكية إلى عملتك قبل الدفع لتعرف القيمة الحقيقية.',
    'antiscam.convertedValue': 'القيمة المحولة',
    'antiscam.traps.title': 'فخاخ سياحية شائعة',
    'antiscam.trap.spice.title': 'جولة "حديقة التوابل"',
    'antiscam.trap.spice.desc': 'سائقو التوك توك يعرضون جولة "مجانية" لحديقة توابل. الأسعار غالباً أعلى 10 مرات. ارفض بأدب.',
    'antiscam.trap.gem.title': 'محلات أحجار كريمة مزيفة',
    'antiscam.trap.gem.desc': 'احذر من خصومات ضخمة على الياقوت من تجار غير مرخصين. اطلب شهادة gemological معتمدة.',
    'antiscam.trap.train.title': 'احتيال "القطار ممتلئ"',
    'antiscam.trap.train.desc': 'محتالون قرب محطة كاندي يزعمون إلغاء قطار Ella. تحقق دائماً من شباك التذاكر الرسمي.',
    'antiscam.trap.temple.title': 'إعادة توجيه "المعبد مغلق"',
    'antiscam.trap.temple.desc': 'غريب يخبرك أن معبداً مشهوراً مغلقاً ويأخذك لمتجر. تحقق من الإغلاق عبر الإنترنت.',
    'antiscam.trap.elephant.title': 'رسوم صور الفيلة المبالغ فيها',
    'antiscam.trap.elephant.desc': 'في مواقع الفيلة، يفرض مساعدون غير رسميون رسوماً مرتفعة. ادفع فقط عند شباك التذاكر الرسمي.',
    'antiscam.trap.stranger.title': 'دعوة الغريب الودود',
    'antiscam.trap.stranger.desc': 'محلي ودود يدعوك لشاي في متجر عمّه. ستُ pressured لشراء بضائع باهظة. ارفض بأدب.',
    'antiscam.safety.title': 'نصيحة أمان Royal',
    'antiscam.safety.text': 'عند الشك، اتصل بكونسierge الفندق أو استخدم AI Concierge في التطبيق للنصائح الموثوقة.',
  },
  fr: {
    'antiscam.travelIntelligence': 'Conseils de voyage',
    'antiscam.title': 'Guide anti-arnaque',
    'antiscam.subtitle': 'Protection exclusive membre Royal',
    'antiscam.tukTuk.title': 'Calculateur de tarif Tuk-Tuk',
    'antiscam.tukTuk.desc': 'Entrez la distance estimée (km) pour obtenir le tarif local juste. Montrez cet écran au chauffeur — ne payez pas davantage.',
    'antiscam.kilometers': 'Kilomètres',
    'antiscam.fairPrice': 'ESTIMATION DU TARIF JUSTE',
    'antiscam.converter.title': 'Convertisseur de devise LKR',
    'antiscam.converter.desc': 'Convertissez les roupies sri-lankaises dans votre devise avant de payer afin de connaître la vraie valeur.',
    'antiscam.convertedValue': 'VALEUR CONVERTIE',
    'antiscam.traps.title': 'Pièges touristiques courants',
    'antiscam.trap.spice.title': 'La visite « Jardin d’épices »',
    'antiscam.trap.spice.desc': 'Des chauffeurs de tuk-tuk proposent une visite « gratuite » d’un jardin d’épices. Les produits sont souvent 10× plus chers et le chauffeur touche une commission. Refusez poliment.',
    'antiscam.trap.gem.title': 'Fausses boutiques de pierres précieuses',
    'antiscam.trap.gem.desc': 'Méfiez-vous des remises énormes sur les saphirs chez des vendeurs non agréés. Exigez toujours un certificat gemmologique officiel avant d’acheter.',
    'antiscam.trap.train.title': 'L’arnaque du « Train complet »',
    'antiscam.trap.train.desc': 'Près de la gare de Kandy, des rabatteurs prétendent que le train pour Ella est annulé ou complet pour vendre des taxis coûteux. Vérifiez toujours au guichet officiel.',
    'antiscam.trap.temple.title': 'Le détournement « Temple fermé »',
    'antiscam.trap.temple.desc': 'Un inconnu vous dit qu’un temple célèbre est fermé aujourd’hui puis vous propose une alternative — souvent une boutique. Vérifiez toujours en ligne.',
    'antiscam.trap.elephant.title': 'Surtaxes pour photos d’éléphants',
    'antiscam.trap.elephant.desc': 'Sur les sites d’éléphants, des intermédiaires non officiels demandent des frais exagérés. Payez uniquement au guichet officiel et convenez du prix avant toute photo.',
    'antiscam.trap.stranger.title': 'L’invitation de l’inconnu trop aimable',
    'antiscam.trap.stranger.desc': 'Un inconnu vous invite « prendre le thé chez son oncle » pour vous inciter à acheter des articles coûteux par pression sociale. Refusez poliment.',
    'antiscam.safety.title': 'Conseil sécurité membre Royal',
    'antiscam.safety.text': 'En cas de doute, contactez le concierge de votre hôtel ou utilisez le Concierge IA de l’application pour un avis local fiable en temps réel.',
  },
  zh: {
    'antiscam.title': '防骗指南',
    'antiscam.subtitle': 'Royal会员专属保护',
    'antiscam.tukTuk.desc': '输入估计距离（公里）获取合理当地价格。向司机展示此屏幕。',
    'antiscam.traps.title': '常见旅游陷阱',
    'antiscam.trap.spice.desc': '突突车司机提供"免费"香料园 tour，商品价格常为市价10倍。礼貌拒绝。',
    'antiscam.trap.train.desc': '康提站附近有人谎称 Ella 火车满员，推销高价出租车。请到官方售票处核实。',
    'antiscam.safety.text': '如有疑问，请联系酒店礼宾或使用应用内 AI Concierge。',
  },
  de: {
    'antiscam.title': 'Betrugsschutz-Guide',
    'antiscam.traps.title': 'Haufige Touristenfallen',
    'antiscam.trap.spice.desc': 'Tuk-tuk-Fahrer bieten "kostenlose" Gewurzgarten-Touren an. Preise oft 10x hoher. Hoflich ablehnen.',
    'antiscam.safety.text': 'Im Zweifel Hotel-Concierge oder AI Concierge in der App nutzen.',
  },
  si: {
    'antiscam.title': 'වංචා විරෝධී මගපෙන්වීම',
    'antiscam.traps.title': 'සාමාන්‍ය සංචාරක උගිල්ලන්',
    'antiscam.trap.spice.desc': 'Tuk-tuk රියකරුවන් "නොමිලේ" spice garden tour දෙයි. මිල බොහෝ විට 10x වැඩිය. ආචාරශීලීව ප්‍රතික්ෂේප කරන්න.',
    'antiscam.safety.text': 'සැකයි නම් hotel concierge හෝ in-app AI Concierge භාවිතා කරන්න.',
  },
  ta: {
    'antiscam.title': 'மோசடி தடுப்பு வழிகாட்டி',
    'antiscam.traps.title': 'பொதுவான சுற்றுலா கண்ணிகள்',
    'antiscam.trap.spice.desc': 'Tuk-tuk ஓட்டுநர்கள் "இலவச" spice garden tour வழங்குகிறார்கள். விலை பெ often 10x. ம politely மறுக்கவும்.',
    'antiscam.safety.text': 'சந்தேகம் இருந்தால் hotel concierge அல்லது AI Concierge பயன்படுத்தவும்.',
  },
  hi: {
    'antiscam.title': 'धोखाधड़ी रोकथाम गाइड',
    'antiscam.traps.title': 'आम पर्यटक जाल',
    'antiscam.trap.spice.desc': 'Tuk-tuk चालक "मुफ्त" मसाला garden tour देते हैं। कीमत अक्सर 10 गुना। विनम्रता से मना करें।',
    'antiscam.safety.text': 'संदेह हो तो hotel concierge या in-app AI Concierge उपयोग करें।',
  },
  ja: {
    'antiscam.title': '詐欺防止ガイド',
    'antiscam.traps.title': 'よくある観光トラップ',
    'antiscam.trap.spice.desc': 'トゥクトゥクが"無料"スパイス園ツアーを勧めます。価格は10倍のことも。丁寧に断ってください。',
    'antiscam.safety.text': '迷ったらホテルコンシェルジュまたはアプリ内AIコンシェルジュをご利用ください。',
  },
  ru: {
    'antiscam.title': 'Гид по защите от мошенничества',
    'antiscam.traps.title': 'Распространенные ловушки',
    'antiscam.trap.spice.desc': 'Водители тuk-tuk предлагают "бесплатный" тур на spice garden. Цены часто в 10 раз выше. Вежливо откажитесь.',
    'antiscam.safety.text': 'При сомнениях обратитесь к консьержу отеля или AI Concierge в приложении.',
  },
  ko: {
    'antiscam.title': '사기 방지 가이드',
    'antiscam.traps.title': '흔한 관광 함정',
    'antiscam.trap.spice.desc': '툭툭 기사가 "무료" 향신료 정원 투어를 제안합니다. 가격이 10배인 경우가 많습니다. 정중히 거절하세요.',
    'antiscam.safety.text': '의심되면 호텔 컨시어지 또는 앱 내 AI 컨시어지를 이용하세요.',
  },
  pl: {
    'antiscam.title': 'Przewodnik anty-oszustwa',
    'antiscam.traps.title': 'Typowe pulapki turystyczne',
    'antiscam.trap.spice.desc': 'Kierowcy tuk-tuk oferuja "darmowe" wycieczki do ogrodow przypraw. Ceny czesto 10x wyzsze. Grzecznie odmow.',
    'antiscam.safety.text': 'W razie watpliwosci skontaktuj sie z concierge hotelu lub AI Concierge w aplikacji.',
  },
};

export function createAntiscamTranslator(language: MobileLanguage) {
  const dictionary = localized[language] || {};
  return (key: AntiscamTranslationKey) => dictionary[key] || en[key] || key;
}
