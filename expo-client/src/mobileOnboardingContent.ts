import { MobileLanguage } from './mobileI18n';

export type MobileOnboardingSlide = {
  icon: 'diamond' | 'car-sport' | 'sparkles';
  title: string;
  text: string;
};

const en: MobileOnboardingSlide[] = [
  {
    icon: 'diamond',
    title: 'Luxury Sri Lanka',
    text: 'Explore handpicked hotels, destinations, vehicles and curated routes.',
  },
  {
    icon: 'car-sport',
    title: 'Private Chauffeur',
    text: 'Plan comfortable family, VIP, business and holiday journeys.',
  },
  {
    icon: 'sparkles',
    title: 'AI Concierge',
    text: 'Ask for premium routes, beach stays, hill country and safari plans.',
  },
];

const slidesByLanguage: Partial<Record<MobileLanguage, MobileOnboardingSlide[]>> = {
  en,
  ar: [
    { icon: 'diamond', title: 'سريلانكا الفاخرة', text: 'اكتشف فنادق مختارة ووجهات ومركبات ومسارات سياحية فاخرة.' },
    { icon: 'car-sport', title: 'سائق خاص', text: 'خطط لرحلات عائلية وVIP وأعمال وعطلات بكل راحة.' },
    { icon: 'sparkles', title: 'مساعد سفر ذكي', text: 'اطلب مسارات فاخرة وشواطئ ومرتفعات وسفاري.' },
  ],
  zh: [
    { icon: 'diamond', title: '奢华斯里兰卡', text: '探索精选酒店、目的地、车辆和定制路线。' },
    { icon: 'car-sport', title: '私人司机', text: '规划舒适的家庭、贵宾、商务和假日旅程。' },
    { icon: 'sparkles', title: 'AI旅行管家', text: '咨询海滩、山地、野生动物和高端路线。' },
  ],
  ru: [
    { icon: 'diamond', title: 'Роскошная Шри-Ланка', text: 'Откройте отели, направления, авто и маршруты премиум-класса.' },
    { icon: 'car-sport', title: 'Личный водитель', text: 'Планируйте семейные, VIP, деловые и праздничные поездки.' },
    { icon: 'sparkles', title: 'AI-консьерж', text: 'Запросите пляжи, горы, сафари и премиальные маршруты.' },
  ],
  ja: [
    { icon: 'diamond', title: 'ラグジュアリーなスリランカ', text: '厳選ホテル、目的地、車両、特別ルートを探索。' },
    { icon: 'car-sport', title: '専用運転手', text: '家族旅行、VIP、ビジネス、休暇を快適に計画。' },
    { icon: 'sparkles', title: 'AIコンシェルジュ', text: 'ビーチ、高原、サファリ、高級ルートを相談。' },
  ],
  fr: [
    { icon: 'diamond', title: 'Sri Lanka de luxe', text: 'Explorez hôtels, destinations, véhicules et routes sélectionnés.' },
    { icon: 'car-sport', title: 'Chauffeur privé', text: 'Planifiez des voyages famille, VIP, affaires et vacances.' },
    { icon: 'sparkles', title: 'Concierge IA', text: 'Demandez plages, montagnes, safari et itinéraires premium.' },
  ],
  pl: [
    { icon: 'diamond', title: 'Luksusowa Sri Lanka', text: 'Odkrywaj wybrane hotele, miejsca, pojazdy i trasy.' },
    { icon: 'car-sport', title: 'Prywatny kierowca', text: 'Planuj wygodne podróże rodzinne, VIP, biznesowe i wakacyjne.' },
    { icon: 'sparkles', title: 'Konsjerż AI', text: 'Zapytaj o plaże, góry, safari i trasy premium.' },
  ],
  ta: [
    { icon: 'diamond', title: 'ஆடம்பர இலங்கை', text: 'தேர்ந்தெடுக்கப்பட்ட ஹோட்டல்கள், இடங்கள், வாகனங்கள் மற்றும் பயண வழிகளை காணுங்கள்.' },
    { icon: 'car-sport', title: 'தனியார் சாரதி', text: 'குடும்பம், VIP, வணிகம் மற்றும் விடுமுறை பயணங்களை வசதியாக திட்டமிடுங்கள்.' },
    { icon: 'sparkles', title: 'AI பயண உதவியாளர்', text: 'கடற்கரை, மலைநாடு, சபாரி மற்றும் பிரீமியம் வழிகளை கேளுங்கள்.' },
  ],
  si: [
    { icon: 'diamond', title: 'සුඛෝපභෝගී ශ්‍රී ලංකාව', text: 'තෝරාගත් හෝටල්, ගමනාන්ත, වාහන සහ සංචාරක මාර්ග ගවේෂණය කරන්න.' },
    { icon: 'car-sport', title: 'පුද්ගලික රියදුරු', text: 'පවුල්, VIP, ව්‍යාපාරික සහ නිවාඩු ගමන් පහසුවෙන් සැලසුම් කරන්න.' },
    { icon: 'sparkles', title: 'AI සංචාරක සහායක', text: 'කඳුකර, වෙරළ, සෆාරි සහ සුඛෝපභෝගී මාර්ග ඉල්ලන්න.' },
  ],
  de: [
    { icon: 'diamond', title: 'Luxus Sri Lanka', text: 'Entdecken Sie ausgewählte Hotels, Ziele, Fahrzeuge und Routen.' },
    { icon: 'car-sport', title: 'Privater Chauffeur', text: 'Planen Sie Familien-, VIP-, Geschäfts- und Urlaubsreisen.' },
    { icon: 'sparkles', title: 'KI-Concierge', text: 'Fragen Sie nach Stränden, Bergen, Safari und Premiumrouten.' },
  ],
  nl: [
    { icon: 'diamond', title: 'Luxe Sri Lanka', text: 'Ontdek geselecteerde hotels, bestemmingen, voertuigen en routes.' },
    { icon: 'car-sport', title: 'Privéchauffeur', text: 'Plan comfortabele familie-, VIP-, zaken- en vakantiereizen.' },
    { icon: 'sparkles', title: 'AI-conciërge', text: 'Vraag naar stranden, bergen, safari en premium routes.' },
  ],
  it: [
    { icon: 'diamond', title: 'Sri Lanka di lusso', text: 'Scopri hotel, destinazioni, veicoli e itinerari selezionati.' },
    { icon: 'car-sport', title: 'Autista privato', text: 'Pianifica viaggi famiglia, VIP, business e vacanze comode.' },
    { icon: 'sparkles', title: 'Concierge AI', text: 'Chiedi spiagge, colline, safari e percorsi premium.' },
  ],
  hi: [
    { icon: 'diamond', title: 'लक्जरी श्रीलंका', text: 'चुने हुए होटल, स्थान, वाहन और यात्रा मार्ग देखें।' },
    { icon: 'car-sport', title: 'निजी चालक', text: 'परिवार, VIP, बिजनेस और छुट्टी यात्राएं आराम से योजना बनाएं।' },
    { icon: 'sparkles', title: 'AI कंसीयर्ज', text: 'बीच, पहाड़, सफारी और प्रीमियम रूट पूछें।' },
  ],
};

export function getMobileOnboardingSlides(language: MobileLanguage): MobileOnboardingSlide[] {
  return slidesByLanguage[language] ?? en;
}
