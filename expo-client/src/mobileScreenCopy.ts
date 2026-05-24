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
  zh: {
    map: { title: '斯里兰卡旅程地图', text: '预览科伦坡、锡吉里亚、康提、埃拉和加勒的高端路线。' },
    ai: { title: 'AI旅行礼宾', text: '询问海滩住宿、专车路线、清真友好旅行、野生动物和山区计划。' },
    feed: { title: '奢华旅行动态', text: '游客提示和目的地更新。真实社区动态可稍后连接。', posts: ['加勒古堡日落步行今天很安静。', '埃拉九拱桥上午9点前最佳。', '本托塔海滩天气适合别墅客人。'] },
    itinerary: { title: 'AI奢华行程', text: '预览高端斯里兰卡路线。稍后可连接Gemini生成行程。', smartRoutes: '智能路线建议', samplePreview: '每日预览', matchedPois: '匹配的高端景点', days: '天' },
  },
  ru: {
    map: { title: 'Карта путешествия по Шри-Ланке', text: 'Предпросмотр премиального маршрута: Коломбо, Сигирия, Канди, Элла и Галле.' },
    ai: { title: 'AI-консьерж', text: 'Спросите о пляжах, водителе, халяльных маршрутах, сафари и горных турах.' },
    feed: { title: 'Лента luxury-путешествий', text: 'Советы гостей и обновления направлений. Реальное сообщество можно подключить позже.', posts: ['Прогулка на закате в Галле сегодня спокойная.', 'Мост Nine Arch в Элле лучше до 9 утра.', 'Погода в Бентоте отличная для гостей вилл.'] },
    itinerary: { title: 'AI luxury-маршрут', text: 'Предпросмотр премиального маршрута. Позже подключим Gemini.', smartRoutes: 'Умные маршруты', samplePreview: 'План по дням', matchedPois: 'подходящих премиум POI', days: 'дней' },
  },
  ja: {
    map: { title: 'スリランカ旅行マップ', text: 'コロンボ、シーギリヤ、キャンディ、エッラ、ゴールを高級ルートとしてプレビュー。' },
    ai: { title: 'AIコンシェルジュ', text: 'ビーチ滞在、専用車、ハラール対応、サファリ、丘陵地帯の計画を相談できます。' },
    feed: { title: 'ラグジュアリー旅行フィード', text: 'ゲストのヒントと目的地情報。実際のコミュニティ機能は後で接続できます。', posts: ['ゴール要塞の夕日散歩は今日は落ち着いています。', 'エッラのナインアーチ橋は午前9時前がおすすめです。', 'ベントタの天気はヴィラ滞在に最適です。'] },
    itinerary: { title: 'AIラグジュアリー旅程', text: '高級スリランカルートのプレビュー。後でGeminiに接続できます。', smartRoutes: 'スマートルート提案', samplePreview: '日別プレビュー', matchedPois: '一致したプレミアムPOI', days: '日' },
  },
  fr: {
    map: { title: 'Carte du voyage au Sri Lanka', text: 'Prévisualisez Colombo, Sigiriya, Kandy, Ella et Galle en route premium.' },
    ai: { title: 'Concierge IA', text: 'Demandez plages, chauffeur, routes halal, safari et montagne.' },
    feed: { title: 'Flux voyage premium', text: 'Conseils voyageurs et mises à jour. Le vrai flux communauté viendra plus tard.', posts: ['Galle Fort est calme au coucher du soleil.', 'Ella Nine Arch Bridge est mieux avant 9h.', 'La météo de Bentota est parfaite pour les villas.'] },
    itinerary: { title: 'Itinéraire IA de luxe', text: 'Aperçu d’un circuit premium. Gemini sera connecté plus tard.', smartRoutes: 'Suggestions intelligentes', samplePreview: 'Aperçu jour par jour', matchedPois: 'POI premium trouvés', days: 'jours' },
  },
  pl: {
    map: { title: 'Mapa podróży po Sri Lance', text: 'Podgląd trasy premium przez Kolombo, Sigiriyę, Kandy, Ellę i Galle.' },
    ai: { title: 'AI Concierge', text: 'Zapytaj o plaże, kierowcę, trasy halal, safari i góry.' },
    feed: { title: 'Luksusowy feed podróży', text: 'Wskazówki gości i aktualizacje miejsc. Społeczność można podłączyć później.', posts: ['Spacer o zachodzie w Galle Fort jest dziś spokojny.', 'Nine Arch Bridge w Elli najlepiej odwiedzić przed 9:00.', 'Pogoda w Bentocie jest idealna dla gości willi.'] },
    itinerary: { title: 'AI luksusowy plan podróży', text: 'Podgląd trasy premium. Gemini zostanie podłączony później.', smartRoutes: 'Inteligentne trasy', samplePreview: 'Podgląd dzień po dniu', matchedPois: 'dopasowane POI premium', days: 'dni' },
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
  de: {
    map: { title: 'Sri-Lanka-Reisekarte', text: 'Vorschau einer Premiumroute über Colombo, Sigiriya, Kandy, Ella und Galle.' },
    ai: { title: 'AI Concierge', text: 'Fragen Sie nach Strandaufenthalten, Chauffeur, Halal-Routen, Safari und Hochland.' },
    feed: { title: 'Luxus-Reisefeed', text: 'Gästetipps und Zielgebiets-Updates. Eine echte Community kann später verbunden werden.', posts: ['Der Sonnenuntergangsspaziergang in Galle Fort ist heute ruhig.', 'Die Nine Arch Bridge in Ella ist vor 9 Uhr am besten.', 'Das Wetter in Bentota ist perfekt für Villengäste.'] },
    itinerary: { title: 'AI-Luxusreiseplan', text: 'Vorschau einer Premiumroute. Gemini wird später verbunden.', smartRoutes: 'Smarte Routenvorschläge', samplePreview: 'Tagesvorschau', matchedPois: 'passende Premium-POIs', days: 'Tage' },
  },
  nl: {
    map: { title: 'Sri Lanka reiskaart', text: 'Bekijk een premiumroute via Colombo, Sigiriya, Kandy, Ella en Galle.' },
    ai: { title: 'AI Concierge', text: 'Vraag naar stranden, chauffeur, halal routes, safari en hill country.' },
    feed: { title: 'Luxe reisfeed', text: 'Gastentips en bestemmingsupdates. Echte communityfeed kan later gekoppeld worden.', posts: ['Galle Fort bij zonsondergang is vandaag rustig.', 'Nine Arch Bridge in Ella is het beste vóór 9 uur.', 'Het weer in Bentota is perfect voor villagasten.'] },
    itinerary: { title: 'AI luxe reisplan', text: 'Preview van een premiumroute. Gemini wordt later gekoppeld.', smartRoutes: 'Slimme routesuggesties', samplePreview: 'Dag-tot-dag preview', matchedPois: 'passende premium POI’s', days: 'dagen' },
  },
  it: {
    map: { title: 'Mappa viaggio Sri Lanka', text: 'Anteprima di una rotta premium tra Colombo, Sigiriya, Kandy, Ella e Galle.' },
    ai: { title: 'Concierge AI', text: 'Chiedi spiagge, autista, rotte halal, safari e altopiani.' },
    feed: { title: 'Feed viaggi luxury', text: 'Consigli degli ospiti e aggiornamenti destinazioni. Il feed reale arriverà più avanti.', posts: ['La passeggiata al tramonto a Galle Fort oggi è tranquilla.', 'Nine Arch Bridge a Ella è meglio prima delle 9.', 'Il tempo a Bentota è perfetto per ospiti in villa.'] },
    itinerary: { title: 'Itinerario luxury AI', text: 'Anteprima di una rotta premium. Gemini sarà collegato più avanti.', smartRoutes: 'Suggerimenti intelligenti', samplePreview: 'Anteprima giorno per giorno', matchedPois: 'POI premium abbinati', days: 'giorni' },
  },
  hi: {
    map: { title: 'श्रीलंका यात्रा मानचित्र', text: 'कोलंबो, सिगिरिया, कैंडी, एला और गाले को प्रीमियम रूट के रूप में देखें।' },
    ai: { title: 'AI यात्रा सहायक', text: 'बीच स्टे, ड्राइवर, हलाल रूट, सफारी और हिल-कंट्री प्लान पूछें।' },
    feed: { title: 'लक्ज़री ट्रैवल फ़ीड', text: 'मेहमानों की टिप्स और डेस्टिनेशन अपडेट। असली कम्युनिटी फ़ीड बाद में जोड़ी जा सकती है।', posts: ['गाले फोर्ट सूर्यास्त वॉक आज शांत है।', 'एला Nine Arch Bridge सुबह 9 बजे से पहले बेहतर है।', 'बेंटोटा का मौसम विला मेहमानों के लिए अच्छा है।'] },
    itinerary: { title: 'AI लक्ज़री यात्रा योजना', text: 'प्रीमियम श्रीलंका रूट का प्रीव्यू। Gemini बाद में जोड़ा जाएगा।', smartRoutes: 'स्मार्ट रूट सुझाव', samplePreview: 'दिन-प्रतिदिन प्रीव्यू', matchedPois: 'मिलते प्रीमियम POI', days: 'दिन' },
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
