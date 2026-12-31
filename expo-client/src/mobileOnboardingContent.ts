import { MobileLanguage } from './mobileI18n';

export type MobileSafetyAlert = {
  icon: string;
  title: string;
  text: string;
};

export type MobileSafetyContent = {
  badge: string;
  title: string;
  text: string;
  crowdTitle: string;
  crowdText: string;
  button: string;
  alerts: MobileSafetyAlert[];
};

export type MobileExperienceCard = {
  icon: string;
  title: string;
  text: string;
};

export type MobileFeatureChip = {
  icon: string;
  label: string;
};

export type MobileOnboardingSlide = {
  title: string;
  text: string;
  experienceCards?: MobileExperienceCard[];
  features?: MobileFeatureChip[];
};

export type MobileLoginContent = {
  kicker: string;
  title: string;
  text: string;
  demo: string;
  continue: string;
  firebase: string;
  signIn: string;
  createAccount: string;
  preview: string;
  previewStatus: string;
  connectingStatus: string;
  validation: string;
  failed: string;
  emailPlaceholder?: string;
  passwordPlaceholder?: string;
};

type IntroContent = {
  safety: MobileSafetyContent;
  slides: MobileOnboardingSlide[];
  login: MobileLoginContent;
};

const icons = {
  weather: 'weather-lightning-rainy',
  landslide: 'landslide',
  flood: 'waves',
  crowd: 'account-group-outline',
  hotel: 'office-building',
  car: 'car',
  package: 'gift-outline',
  smartPlan: 'calendar-month',
  realTime: 'star-four-points-outline',
  deals: 'sale-outline',
};

const makeContent = (
  safety: Omit<MobileSafetyContent, 'alerts'>,
  alerts: Omit<MobileSafetyAlert, 'icon'>[],
  slides: [MobileOnboardingSlide, MobileOnboardingSlide, MobileOnboardingSlide, MobileOnboardingSlide],
  login: MobileLoginContent,
): IntroContent => ({
  safety: {
    ...safety,
    alerts: [
      { icon: icons.weather, ...alerts[0] },
      { icon: icons.landslide, ...alerts[1] },
      { icon: icons.flood, ...alerts[2] },
      { icon: icons.crowd, ...alerts[3] },
    ],
  },
  slides: [
    slides[0],
    slides[1],
    {
      ...slides[2],
      experienceCards: slides[2].experienceCards || [
        { icon: icons.hotel, title: 'Premium Stays', text: 'Verified hotels & unique stays' },
        { icon: icons.car, title: 'Private Vehicles', text: 'Reliable cars with professional drivers' },
        { icon: icons.package, title: 'Curated Packages', text: 'Best experiences crafted for you' },
      ],
    },
    {
      ...slides[3],
      features: slides[3].features || [
        { icon: icons.smartPlan, label: 'Smart Plan' },
        { icon: icons.realTime, label: 'Curated Suggestions' },
        { icon: icons.deals, label: 'Best Deals' },
      ],
    },
  ],
  login,
});

const enLogin: MobileLoginContent = {
  kicker: 'Welcome back',
  title: 'Your royal travel companion',
  text: 'Preview as guest now. Later we can connect Firebase login, saved trips and booking history.',
  demo: 'Demo access',
  continue: 'Continue as guest',
  firebase: 'Firebase Auth',
  signIn: 'Sign in',
  createAccount: 'Create account',
  preview: 'Continue as guest preview',
  previewStatus: 'Continuing in preview mode...',
  connectingStatus: 'Connecting...',
  validation: 'Enter an email and password with at least 6 characters.',
  failed: 'Login failed.',
};

const content: Record<MobileLanguage, IntroContent> = {
  en: makeContent(
    {
      badge: 'Traveller Safety',
      title: 'Before you set out',
      text: 'Check local conditions and official travel advice before you leave.',
      crowdTitle: 'CrowdFeed keeps the island visible',
      crowdText: 'Travelers can share road crowding, weather changes and place conditions so everyone plans smarter.',
      button: 'Continue safely',
    },
    [
      { title: 'Weather', text: 'Check heavy rain, storms and route changes before leaving.' },
      { title: 'Landslide zones', text: 'Hill-country warnings help you choose safer roads and times.' },
      { title: 'Flooding', text: 'Avoid flooded streets, river crossings and delayed routes.' },
      { title: 'Traveler reports', text: 'CrowdFeed highlights busy places, delays and local tips.' },
    ],
    [
      { title: 'Welcome to Sri Lanka', text: 'Find quiet coves, ancient cities and misty tea country with Ceylon Royal.' },
      { title: 'Find your next stop', text: 'Explore by region and save the places you want to visit.' },
      {
        title: 'Make the journey yours',
        text: 'Browse stays, request a private driver and compare regional tours.',
        experienceCards: [
          { icon: icons.hotel, title: 'Premium Stays', text: 'Verified hotels & unique stays' },
          { icon: icons.car, title: 'Private Vehicles', text: 'Reliable cars with professional drivers' },
          { icon: icons.package, title: 'Curated Packages', text: 'Best experiences crafted for you' },
        ],
      },
      {
        title: 'Plan day by day',
        text: 'Tell the concierge what you love and shape a route around your time and interests.',
        features: [
          { icon: icons.smartPlan, label: 'Smart Plan' },
          { icon: icons.realTime, label: 'Curated Suggestions' },
          { icon: icons.deals, label: 'Best Deals' },
        ],
      },
    ],
    enLogin,
  ),
  fr: makeContent(
    {
      badge: 'Securite voyageur',
      title: 'Avant de partir',
      text: 'Consultez les conditions locales et les avis officiels avant de prendre la route.',
      crowdTitle: 'Notes voyageurs CrowdFeed',
      crowdText: 'Les voyageurs partagent leurs retours recents sur les lieux et les routes pour mieux planifier.',
      button: 'Continuer en securite',
    },
    [
      { title: 'Meteo locale', text: 'Verifiez les previsions officielles avant un trajet en montagne ou sur la cote.' },
      { title: 'Zones de glissement', text: 'Suivez les avis officiels en region montagneuse lors de fortes pluies.' },
      { title: 'Inondations', text: 'Renseignez-vous localement avant de traverser des routes basses.' },
      { title: 'Retours voyageurs', text: 'CrowdFeed partage des notes publiees par des voyageurs sur les lieux visites.' },
    ],
    [
      { title: 'Bienvenue chez Ceylon Royal Travels', text: 'Explorez la beaute du Sri Lanka avec un service premium.' },
      { title: 'Decouvrez des lieux incroyables', text: 'POI, attractions et tresors caches selectionnes avec soin.' },
      {
        title: 'Sejour, trajet et experience',
        text: 'Hotels verifies, vehicules prives et forfaits premium au meme endroit.',
        experienceCards: [
          { icon: icons.hotel, title: 'Sejours premium', text: 'Hotels verifies et sejours uniques' },
          { icon: icons.car, title: 'Vehicules prives', text: 'Voitures fiables avec chauffeurs pro' },
          { icon: icons.package, title: 'Forfaits choisis', text: 'Experiences creees pour vous' },
        ],
      },
      {
        title: 'Itineraires alimentes par IA',
        text: 'Planifiez plus intelligemment avec des recommandations IA.',
        features: [
          { icon: icons.smartPlan, label: 'Plan malin' },
          { icon: icons.realTime, label: 'Suggestions locales' },
          { icon: icons.deals, label: 'Meilleures offres' },
        ],
      },
    ],
    {
      ...enLogin,
      kicker: 'Bon retour',
      title: 'Votre compagnon de voyage royal',
      text: 'Continuez en invite maintenant. La connexion Firebase et les voyages sauvegardes arrivent ensuite.',
      demo: 'Acces demo',
      continue: 'Continuer en invite',
      signIn: 'Connexion',
      createAccount: 'Creer un compte',
      preview: 'Continuer en apercu invite',
      previewStatus: 'Ouverture du mode invite...',
      connectingStatus: 'Connexion...',
      validation: 'Entrez un email et un mot de passe de 6 caracteres minimum.',
      failed: 'Connexion echouee.',
    },
  ),
  de: makeContent(
    {
      badge: 'Reisesicherheit',
      title: 'Sicher durch Sri Lanka reisen',
      text: 'Die App zeigt Wetter, Fluten, Erdrutsche und volle Orte vor Ihrer Fahrt.',
      crowdTitle: 'CrowdFeed macht die Insel sichtbar',
      crowdText: 'Reisende teilen Verkehr, Wetter und lokale Hinweise fuer bessere Planung.',
      button: 'Sicher weiter',
    },
    [
      { title: 'Wetterwarnungen', text: 'Pruefen Sie Starkregen, Gewitter und Routenwechsel.' },
      { title: 'Erdrutschzonen', text: 'Warnungen im Hochland helfen bei sicheren Strassen.' },
      { title: 'Flutmeldungen', text: 'Meiden Sie ueberflutete Strassen und verzoegerte Routen.' },
      { title: 'Live CrowdFeed', text: 'Sehen Sie volle Orte, Wartezeiten und lokale Tipps.' },
    ],
    [
      { title: 'Willkommen bei Ceylon Royal Travels', text: 'Entdecken Sie Sri Lanka mit Premium-Betreuung.' },
      { title: 'Entdecken Sie besondere Orte', text: 'Handverlesene POIs, Attraktionen und verborgene Highlights.' },
      {
        title: 'Aufenthalt, Fahrt und Erlebnis',
        text: 'Gepruefte Hotels, private Fahrzeuge und kuratierte Pakete.',
        experienceCards: [
          { icon: icons.hotel, title: 'Premium-Hotels', text: 'Gepruefte Hotels und besondere Aufenthalte' },
          { icon: icons.car, title: 'Private Fahrzeuge', text: 'Zuverlaessige Autos mit Fahrern' },
          { icon: icons.package, title: 'Kuratierte Pakete', text: 'Erlebnisse passend fuer Sie' },
        ],
      },
      {
        title: 'KI-gestuetzte Reiserouten',
        text: 'Planen Sie smarter mit KI-Empfehlungen.',
        features: [
          { icon: icons.smartPlan, label: 'Smart Plan' },
          { icon: icons.realTime, label: 'Kuratierte Tipps' },
          { icon: icons.deals, label: 'Beste Deals' },
        ],
      },
    ],
    {
      ...enLogin,
      kicker: 'Willkommen zurueck',
      title: 'Ihr koeniglicher Reisebegleiter',
      text: 'Jetzt als Gast testen. Firebase Login und gespeicherte Reisen verbinden wir spaeter.',
      demo: 'Demo-Zugang',
      continue: 'Als Gast weiter',
      signIn: 'Anmelden',
      createAccount: 'Konto erstellen',
      preview: 'Als Gastvorschau weiter',
      previewStatus: 'Gastmodus wird geoeffnet...',
      connectingStatus: 'Verbinden...',
      validation: 'Email und Passwort mit mindestens 6 Zeichen eingeben.',
      failed: 'Login fehlgeschlagen.',
    },
  ),
  ru: makeContent(
    {
      badge: 'Безопасность',
      title: 'Путешествуйте по Шри-Ланке увереннее',
      text: 'Приложение показывает погоду, паводки, оползни и людные места до поездки.',
      crowdTitle: 'CrowdFeed показывает ситуацию',
      crowdText: 'Путешественники делятся дорогами, погодой и советами в реальном времени.',
      button: 'Продолжить безопасно',
    },
    [
      { title: 'Погода', text: 'Проверяйте ливни, грозы и изменения маршрута.' },
      { title: 'Оползни', text: 'Предупреждения в горах помогают выбрать безопасную дорогу.' },
      { title: 'Паводки', text: 'Избегайте затопленных улиц и задержек.' },
      { title: 'CrowdFeed', text: 'Видите очереди, толпы, задержки и местные советы.' },
    ],
    [
      { title: 'Добро пожаловать в Ceylon Royal Travels', text: 'Откройте красоту Шри-Ланки с премиальным уходом.' },
      { title: 'Откройте удивительные места', text: 'Избранные POI, достопримечательности и скрытые жемчужины.' },
      {
        title: 'Жилье, транспорт и опыт',
        text: 'Проверенные отели, частные машины и премиальные пакеты.',
        experienceCards: [
          { icon: icons.hotel, title: 'Премиум отели', text: 'Проверенные и уникальные варианты' },
          { icon: icons.car, title: 'Частные авто', text: 'Надежные машины с водителями' },
          { icon: icons.package, title: 'Тур пакеты', text: 'Лучшие впечатления для вас' },
        ],
      },
      {
        title: 'AI маршруты',
        text: 'Планируйте умнее с рекомендациями AI.',
        features: [
          { icon: icons.smartPlan, label: 'Умный план' },
          { icon: icons.realTime, label: 'Подобранные советы' },
          { icon: icons.deals, label: 'Лучшие цены' },
        ],
      },
    ],
    {
      ...enLogin,
      kicker: 'С возвращением',
      title: 'Ваш королевский спутник',
      text: 'Продолжите как гость. Позже подключим Firebase login и сохраненные поездки.',
      demo: 'Демо доступ',
      continue: 'Продолжить как гость',
      signIn: 'Войти',
      createAccount: 'Создать аккаунт',
      preview: 'Гостевой просмотр',
      previewStatus: 'Открываем гостевой режим...',
      connectingStatus: 'Подключение...',
      validation: 'Введите email и пароль минимум 6 символов.',
      failed: 'Ошибка входа.',
    },
  ),
  ar: makeContent(
    {
      badge: 'سلامة المسافر',
      title: 'سافر في سريلانكا بثقة',
      text: 'يساعدك التطبيق على معرفة الطقس والفيضانات والانهيارات والأماكن المزدحمة قبل الرحلة.',
      crowdTitle: 'CrowdFeed يوضح حالة الطريق',
      crowdText: 'يشارك المسافرون الازدحام والطقس والنصائح المحلية لتخطيط أفضل.',
      button: 'المتابعة بأمان',
    },
    [
      { title: 'تنبيهات الطقس', text: 'تحقق من الأمطار والعواصف وتغييرات الطريق.' },
      { title: 'مناطق الانهيار', text: 'تنبيهات الجبال تساعدك في اختيار طرق آمنة.' },
      { title: 'تحديثات الفيضانات', text: 'تجنب الطرق المغمورة والتأخيرات.' },
      { title: 'CrowdFeed مباشر', text: 'اعرف الأماكن المزدحمة والنصائح المحلية.' },
    ],
    [
      { title: 'مرحباً بك في Ceylon Royal Travels', text: 'اكتشف جمال سريلانكا برعاية فاخرة.' },
      { title: 'اكتشف أماكن مذهلة', text: 'نقاط اهتمام ومعالم وجواهر مخفية مختارة.' },
      {
        title: 'إقامة وركوب وتجربة',
        text: 'فنادق موثوقة وسيارات خاصة وباقات فاخرة في تطبيق واحد.',
        experienceCards: [
          { icon: icons.hotel, title: 'إقامات فاخرة', text: 'فنادق موثوقة وإقامات مميزة' },
          { icon: icons.car, title: 'سيارات خاصة', text: 'سيارات موثوقة مع سائقين' },
          { icon: icons.package, title: 'باقات مختارة', text: 'أفضل التجارب لك' },
        ],
      },
      {
        title: 'مسارات مدعومة بالذكاء الاصطناعي',
        text: 'خطط بذكاء وسافر أفضل مع توصيات AI.',
        features: [
          { icon: icons.smartPlan, label: 'خطة ذكية' },
          { icon: icons.realTime, label: 'اقتراحات مختارة' },
          { icon: icons.deals, label: 'أفضل عروض' },
        ],
      },
    ],
    {
      ...enLogin,
      kicker: 'مرحباً بعودتك',
      title: 'رفيق سفرك الملكي',
      text: 'تابع كضيف الآن. لاحقاً نربط تسجيل Firebase والرحلات المحفوظة.',
      demo: 'وضع تجريبي',
      continue: 'المتابعة كضيف',
      signIn: 'تسجيل الدخول',
      createAccount: 'إنشاء حساب',
      preview: 'المتابعة كضيف',
      previewStatus: 'جار فتح وضع الضيف...',
      connectingStatus: 'جار الاتصال...',
      validation: 'أدخل البريد وكلمة مرور من 6 أحرف على الأقل.',
      failed: 'فشل تسجيل الدخول.',
    },
  ),
  ja: makeContent(
    {
      badge: '旅行の安全',
      title: '安心してスリランカを旅する',
      text: '天気、洪水、土砂災害、混雑を出発前に確認できます。',
      crowdTitle: 'CrowdFeedで現地状況を確認',
      crowdText: '旅行者が混雑、天気、道路情報、現地のヒントを共有します。',
      button: '安全に続ける',
    },
    [
      { title: '天気アラート', text: '大雨、嵐、ルート変更を確認します。' },
      { title: '土砂災害エリア', text: '山岳地帯の警告で安全な道を選べます。' },
      { title: '洪水情報', text: '浸水した道や遅延を避けられます。' },
      { title: 'CrowdFeed', text: '混雑、待ち時間、現地のヒントを確認。' },
    ],
    [
      { title: 'Ceylon Royal Travelsへようこそ', text: 'プレミアムなケアでスリランカの美しさを探索。' },
      { title: '素晴らしい場所を発見', text: '厳選されたPOI、名所、隠れた名所。' },
      {
        title: '泊まる、移動する、体験する',
        text: '認証済み宿泊、専用車、厳選パッケージ。',
        experienceCards: [
          { icon: icons.hotel, title: 'プレミアム滞在', text: '認証済みホテルと特別な滞在' },
          { icon: icons.car, title: '専用車', text: 'プロドライバー付きの安心車両' },
          { icon: icons.package, title: '厳選パッケージ', text: 'あなた向けの体験' },
        ],
      },
      {
        title: 'AI旅行プラン',
        text: 'AIのおすすめで賢く旅を計画。',
        features: [
          { icon: icons.smartPlan, label: 'スマートプラン' },
          { icon: icons.realTime, label: '厳選された提案' },
          { icon: icons.deals, label: 'お得情報' },
        ],
      },
    ],
    {
      ...enLogin,
      kicker: 'お帰りなさい',
      title: '王室の旅のパートナー',
      text: '今はゲストでプレビュー。後でFirebaseログインと保存旅程を接続します。',
      demo: 'デモアクセス',
      continue: 'ゲストとして続行',
      signIn: 'ログイン',
      createAccount: 'アカウント作成',
      preview: 'ゲストプレビューで続行',
      previewStatus: 'ゲストモードを開始中...',
      connectingStatus: '接続中...',
      validation: 'メールと6文字以上のパスワードを入力してください。',
      failed: 'ログインに失敗しました。',
    },
  ),
  zh: makeContent(
    {
      badge: '旅行安全',
      title: '安心畅游斯里兰卡',
      text: '出发前了解天气、洪水、滑坡和拥挤地点。',
      crowdTitle: 'CrowdFeed让岛上情况更清楚',
      crowdText: '旅客分享道路、人流、天气和当地建议，帮助你更好规划。',
      button: '安全继续',
    },
    [
      { title: '天气提醒', text: '查看大雨、风暴和路线变化。' },
      { title: '滑坡区域', text: '山区提醒帮助选择更安全道路。' },
      { title: '洪水更新', text: '避开积水道路和延误路线。' },
      { title: '实时CrowdFeed', text: '查看拥挤地点、等待和本地建议。' },
    ],
    [
      { title: '欢迎来到Ceylon Royal Travels', text: '以高级服务探索斯里兰卡之美。' },
      { title: '发现精彩地点', text: '精选POI、景点和隐藏宝地。' },
      {
        title: '住宿、出行与体验',
        text: '认证住宿、私人车辆和精选套餐都在一个应用中。',
        experienceCards: [
          { icon: icons.hotel, title: '高级住宿', text: '认证酒店与独特住宿' },
          { icon: icons.car, title: '私人车辆', text: '专业司机和可靠车辆' },
          { icon: icons.package, title: '精选套餐', text: '为你打造的最佳体验' },
        ],
      },
      {
        title: 'AI智能行程',
        text: '用AI推荐更聪明地旅行。',
        features: [
          { icon: icons.smartPlan, label: '智能计划' },
          { icon: icons.realTime, label: '精选建议' },
          { icon: icons.deals, label: '优惠' },
        ],
      },
    ],
    {
      ...enLogin,
      kicker: '欢迎回来',
      title: '你的皇家旅行伙伴',
      text: '现在可作为访客预览。之后可连接Firebase登录和保存行程。',
      demo: '演示访问',
      continue: '以访客继续',
      signIn: '登录',
      createAccount: '创建账户',
      preview: '访客预览继续',
      previewStatus: '正在进入访客模式...',
      connectingStatus: '连接中...',
      validation: '请输入邮箱和至少6位密码。',
      failed: '登录失败。',
    },
  ),
  ko: makeContent(
    {
      badge: '여행 안전',
      title: '스리랑카를 더 안전하게 여행하세요',
      text: '날씨, 홍수, 산사태, 붐비는 장소를 출발 전에 확인합니다.',
      crowdTitle: 'CrowdFeed로 현장을 확인',
      crowdText: '여행자가 도로 혼잡, 날씨 변화, 현지 팁을 공유합니다.',
      button: '안전하게 계속',
    },
    [
      { title: '날씨 알림', text: '폭우, 폭풍, 경로 변경을 확인하세요.' },
      { title: '산사태 지역', text: '고지대 경고로 더 안전한 길을 선택하세요.' },
      { title: '홍수 정보', text: '침수 도로와 지연 구간을 피하세요.' },
      { title: '실시간 CrowdFeed', text: '혼잡, 대기, 현지 팁을 확인하세요.' },
    ],
    [
      { title: 'Ceylon Royal Travels에 오신 것을 환영합니다', text: '프리미엄 케어로 스리랑카의 아름다움을 탐험하세요.' },
      { title: '놀라운 장소 발견', text: '엄선된 POI, 명소, 숨은 보석.' },
      {
        title: '숙박, 차량, 경험',
        text: '검증된 숙소, 전용 차량, 큐레이션 패키지를 한곳에서.',
        experienceCards: [
          { icon: icons.hotel, title: '프리미엄 숙소', text: '검증된 호텔과 특별한 숙박' },
          { icon: icons.car, title: '전용 차량', text: '전문 기사와 믿을 수 있는 차량' },
          { icon: icons.package, title: '큐레이션 패키지', text: '당신을 위한 최고의 경험' },
        ],
      },
      {
        title: 'AI 여행 일정',
        text: 'AI 추천으로 더 스마트하게 여행하세요.',
        features: [
          { icon: icons.smartPlan, label: '스마트 플랜' },
          { icon: icons.realTime, label: '엄선된 추천' },
          { icon: icons.deals, label: '최고 혜택' },
        ],
      },
    ],
    {
      ...enLogin,
      kicker: '다시 오신 것을 환영합니다',
      title: '당신의 로열 여행 동반자',
      text: '지금은 게스트로 미리보기. 이후 Firebase 로그인과 저장 여행을 연결합니다.',
      demo: '데모 액세스',
      continue: '게스트로 계속',
      signIn: '로그인',
      createAccount: '계정 만들기',
      preview: '게스트 미리보기 계속',
      previewStatus: '게스트 모드로 이동 중...',
      connectingStatus: '연결 중...',
      validation: '이메일과 6자 이상의 비밀번호를 입력하세요.',
      failed: '로그인 실패.',
    },
  ),
  it: makeContent(
    {
      badge: 'Sicurezza viaggio',
      title: 'Viaggia in Sri Lanka con fiducia',
      text: 'L app segnala meteo, alluvioni, frane e luoghi affollati prima del viaggio.',
      crowdTitle: 'CrowdFeed rende visibile l isola',
      crowdText: 'I viaggiatori condividono folla, meteo, strade e consigli locali.',
      button: 'Continua sicuro',
    },
    [
      { title: 'Avvisi meteo', text: 'Controlla piogge, tempeste e cambi di percorso.' },
      { title: 'Zone frane', text: 'Gli avvisi in collina aiutano a scegliere strade sicure.' },
      { title: 'Alluvioni', text: 'Evita strade allagate, guadi e ritardi.' },
      { title: 'CrowdFeed live', text: 'Vedi luoghi affollati, ritardi e consigli locali.' },
    ],
    [
      { title: 'Benvenuto in Ceylon Royal Travels', text: 'Esplora la bellezza dello Sri Lanka con cura premium.' },
      { title: 'Scopri luoghi incredibili', text: 'POI, attrazioni e gemme nascoste selezionate.' },
      {
        title: 'Soggiorna, viaggia e vivi',
        text: 'Hotel verificati, auto private e pacchetti premium.',
        experienceCards: [
          { icon: icons.hotel, title: 'Soggiorni premium', text: 'Hotel verificati e soggiorni unici' },
          { icon: icons.car, title: 'Veicoli privati', text: 'Auto affidabili con autisti pro' },
          { icon: icons.package, title: 'Pacchetti curati', text: 'Esperienze migliori per te' },
        ],
      },
      {
        title: 'Itinerari con AI',
        text: 'Pianifica meglio con raccomandazioni AI.',
        features: [
          { icon: icons.smartPlan, label: 'Piano smart' },
          { icon: icons.realTime, label: 'Suggerimenti curati' },
          { icon: icons.deals, label: 'Migliori offerte' },
        ],
      },
    ],
    {
      ...enLogin,
      kicker: 'Bentornato',
      title: 'Il tuo compagno di viaggio reale',
      text: 'Continua come ospite. Poi collegheremo Firebase login e viaggi salvati.',
      demo: 'Accesso demo',
      continue: 'Continua come ospite',
      signIn: 'Accedi',
      createAccount: 'Crea account',
      preview: 'Continua anteprima ospite',
      previewStatus: 'Apertura modalita ospite...',
      connectingStatus: 'Connessione...',
      validation: 'Inserisci email e password di almeno 6 caratteri.',
      failed: 'Login fallito.',
    },
  ),
  pl: makeContent(
    {
      badge: 'Bezpieczenstwo',
      title: 'Podrozuj po Sri Lance pewniej',
      text: 'Aplikacja pokazuje pogode, powodzie, osuwiska i zatloczone miejsca.',
      crowdTitle: 'CrowdFeed pokazuje sytuacje',
      crowdText: 'Podrozni dziela sie ruchem, pogoda i lokalnymi wskazowkami.',
      button: 'Kontynuuj bezpiecznie',
    },
    [
      { title: 'Alerty pogodowe', text: 'Sprawdz deszcz, burze i zmiany tras.' },
      { title: 'Osuwiska', text: 'Ostrzezenia w gorach pomagaja wybrac bezpieczna droge.' },
      { title: 'Powodzie', text: 'Unikaj zalanych ulic i opoznien.' },
      { title: 'CrowdFeed live', text: 'Zobacz tlum, opoznienia i lokalne porady.' },
    ],
    [
      { title: 'Witamy w Ceylon Royal Travels', text: 'Odkrywaj piekno Sri Lanki z opieka premium.' },
      { title: 'Odkrywaj niezwykle miejsca', text: 'Wybrane POI, atrakcje i ukryte perly.' },
      {
        title: 'Pobyt, przejazd i doswiadczenie',
        text: 'Sprawdzone hotele, prywatne auta i pakiety premium.',
        experienceCards: [
          { icon: icons.hotel, title: 'Pobyty premium', text: 'Sprawdzone hotele i unikalne pobyty' },
          { icon: icons.car, title: 'Prywatne auta', text: 'Auta z profesjonalnymi kierowcami' },
          { icon: icons.package, title: 'Pakiety', text: 'Doswiadczenia stworzone dla Ciebie' },
        ],
      },
      {
        title: 'Trasy z AI',
        text: 'Planuj madrzej z rekomendacjami AI.',
        features: [
          { icon: icons.smartPlan, label: 'Smart plan' },
          { icon: icons.realTime, label: 'Sugestie wybrane' },
          { icon: icons.deals, label: 'Najlepsze oferty' },
        ],
      },
    ],
    {
      ...enLogin,
      kicker: 'Witaj ponownie',
      title: 'Twoj krolewski towarzysz podrozy',
      text: 'Kontynuuj jako gosc. Pozniej polaczymy Firebase login i zapisane wycieczki.',
      demo: 'Dostep demo',
      continue: 'Kontynuuj jako gosc',
      signIn: 'Zaloguj',
      createAccount: 'Utworz konto',
      preview: 'Kontynuuj podglad goscia',
      previewStatus: 'Otwieranie trybu goscia...',
      connectingStatus: 'Laczenie...',
      validation: 'Wpisz email i haslo min. 6 znakow.',
      failed: 'Logowanie nieudane.',
    },
  ),
  hi: makeContent(
    {
      badge: 'यात्री सुरक्षा',
      title: 'श्रीलंका में सुरक्षित यात्रा करें',
      text: 'ऐप यात्रा से पहले मौसम, बाढ़, भूस्खलन और भीड़ की जानकारी देता है।',
      crowdTitle: 'CrowdFeed से स्थिति साफ दिखती है',
      crowdText: 'यात्री सड़क, मौसम, भीड़ और स्थानीय सुझाव साझा करते हैं।',
      button: 'सुरक्षित जारी रखें',
    },
    [
      { title: 'मौसम अलर्ट', text: 'भारी बारिश, तूफान और रूट बदलाव देखें।' },
      { title: 'भूस्खलन क्षेत्र', text: 'पहाड़ी चेतावनी सुरक्षित रास्ता चुनने में मदद करती है।' },
      { title: 'बाढ़ अपडेट', text: 'जलभराव वाली सड़कों और देरी से बचें।' },
      { title: 'लाइव CrowdFeed', text: 'भीड़, देरी और स्थानीय टिप्स देखें।' },
    ],
    [
      { title: 'Ceylon Royal Travels में स्वागत है', text: 'प्रीमियम देखभाल के साथ श्रीलंका की सुंदरता देखें।' },
      { title: 'अद्भुत स्थान खोजें', text: 'चुने हुए POI, आकर्षण और छिपे रत्न।' },
      {
        title: 'स्टे, राइड और अनुभव',
        text: 'एक ऐप में होटल, निजी वाहन और पैकेज।',
        experienceCards: [
          { icon: icons.hotel, title: 'प्रीमियम स्टे', text: 'सत्यापित होटल और खास स्टे' },
          { icon: icons.car, title: 'निजी वाहन', text: 'प्रो ड्राइवरों के साथ भरोसेमंद कारें' },
          { icon: icons.package, title: 'क्यूरेटेड पैकेज', text: 'आपके लिए बेहतर अनुभव' },
        ],
      },
      {
        title: 'AI-पावर्ड यात्रा योजना',
        text: 'AI सुझावों से बेहतर यात्रा करें।',
        features: [
          { icon: icons.smartPlan, label: 'स्मार्ट प्लान' },
          { icon: icons.realTime, label: 'चुनिंदा सुझाव' },
          { icon: icons.deals, label: 'बेस्ट डील्स' },
        ],
      },
    ],
    {
      ...enLogin,
      kicker: 'वापसी पर स्वागत है',
      title: 'आपका रॉयल यात्रा साथी',
      text: 'अभी अतिथि के रूप में देखें। बाद में Firebase login और saved trips जोड़ेंगे।',
      demo: 'डेमो एक्सेस',
      continue: 'अतिथि के रूप में जारी रखें',
      signIn: 'साइन इन',
      createAccount: 'खाता बनाएं',
      preview: 'अतिथि पूर्वावलोकन जारी रखें',
      previewStatus: 'अतिथि मोड खुल रहा है...',
      connectingStatus: 'कनेक्ट हो रहा है...',
      validation: 'ईमेल और कम से कम 6 अक्षर का पासवर्ड डालें।',
      failed: 'लॉगिन असफल।',
    },
  ),
  ta: makeContent(
    {
      badge: 'பயணி பாதுகாப்பு',
      title: 'இலங்கையில் நம்பிக்கையுடன் பயணம் செய்யுங்கள்',
      text: 'பயணத்திற்கு முன் வானிலை, வெள்ளம், மண்சரிவு மற்றும் கூட்டம் பற்றிய தகவல்.',
      crowdTitle: 'CrowdFeed நிலையை காட்டும்',
      crowdText: 'பயணிகள் சாலை, வானிலை, கூட்டம் மற்றும் உள்ளூர் குறிப்புகளை பகிர்கிறார்கள்.',
      button: 'பாதுகாப்பாக தொடரவும்',
    },
    [
      { title: 'வானிலை எச்சரிக்கை', text: 'மழை, புயல் மற்றும் பாதை மாற்றங்களை பார்க்கவும்.' },
      { title: 'மண்சரிவு பகுதிகள்', text: 'மலைப்பகுதி எச்சரிக்கை பாதுகாப்பான பாதையைத் தேர்வு செய்ய உதவும்.' },
      { title: 'வெள்ள தகவல்', text: 'நீர் நிரம்பிய சாலைகள் மற்றும் தாமதங்களை தவிர்க்கவும்.' },
      { title: 'நேரடி CrowdFeed', text: 'கூட்டம், தாமதம் மற்றும் உள்ளூர் குறிப்புகளை பார்க்கவும்.' },
    ],
    [
      { title: 'Ceylon Royal Travels க்கு வரவேற்கிறோம்', text: 'ப்ரீமியம் கவனிப்புடன் இலங்கையின் அழகை காணுங்கள்.' },
      { title: 'அற்புதமான இடங்களை கண்டறியுங்கள்', text: 'தேர்ந்தெடுக்கப்பட்ட POI, ஈர்ப்புகள் மற்றும் மறைந்த இடங்கள்.' },
      {
        title: 'தங்கல், பயணம் மற்றும் அனுபவம்',
        text: 'சரிபார்க்கப்பட்ட தங்கல், தனியார் வாகனங்கள் மற்றும் தொகுப்புகள்.',
        experienceCards: [
          { icon: icons.hotel, title: 'ப்ரீமியம் தங்கல்கள்', text: 'சரிபார்க்கப்பட்ட ஹோட்டல்கள்' },
          { icon: icons.car, title: 'தனியார் வாகனங்கள்', text: 'நம்பகமான கார்கள் மற்றும் சாரதிகள்' },
          { icon: icons.package, title: 'தேர்ந்தெடுத்த தொகுப்புகள்', text: 'உங்களுக்கு ஏற்ற அனுபவங்கள்' },
        ],
      },
      {
        title: 'AI பயண திட்டங்கள்',
        text: 'AI பரிந்துரைகளுடன் சிறப்பாக திட்டமிடுங்கள்.',
        features: [
          { icon: icons.smartPlan, label: 'ஸ்மார்ட் திட்டம்' },
          { icon: icons.realTime, label: 'தேர்ந்தெடுக்கப்பட்ட பரிந்துரைகள்' },
          { icon: icons.deals, label: 'சிறந்த சலுகைகள்' },
        ],
      },
    ],
    {
      ...enLogin,
      kicker: 'மீண்டும் வரவேற்கிறோம்',
      title: 'உங்கள் ராயல் பயண துணை',
      text: 'இப்போது விருந்தினராக தொடரவும். பின்னர் Firebase login மற்றும் சேமித்த பயணங்கள் இணைக்கலாம்.',
      demo: 'டெமோ அணுகல்',
      continue: 'விருந்தினராக தொடரவும்',
      signIn: 'உள்நுழை',
      createAccount: 'கணக்கு உருவாக்கு',
      preview: 'விருந்தினர் முன்னோட்டம்',
      previewStatus: 'விருந்தினர் முறைக்கு செல்கிறது...',
      connectingStatus: 'இணைக்கிறது...',
      validation: 'மின்னஞ்சல் மற்றும் குறைந்தது 6 எழுத்து கடவுச்சொல் இடவும்.',
      failed: 'உள்நுழைவு தோல்வி.',
    },
  ),
  si: makeContent(
    {
      badge: 'සංචාරක ආරක්ෂාව',
      title: 'ශ්‍රී ලංකාව පුරා ආරක්ෂිතව ගමන් කරන්න',
      text: 'යෙදුම වර්ෂාව, ගංවතුර, භූස්ඛලන සහ ජනගහනය ඇති ස්ථාන පෙර පෙන්වයි.',
      crowdTitle: 'CrowdFeed මගින් තත්ත්වය පෙනේ',
      crowdText: 'සංචාරකයින් මාර්ග, කාලගුණය, ජනගහනය සහ උපදෙස් බෙදාගනී.',
      button: 'ආරක්ෂිතව ඉදිරියට',
    },
    [
      { title: 'කාලගුණ අනතුරු', text: 'තද වැසි, කුණාටු සහ මාර්ග වෙනස්වීම් බලන්න.' },
      { title: 'භූස්ඛලන ප්‍රදේශ', text: 'කඳුකර අනතුරු ආරක්ෂිත මාර්ග තෝරාගැනීමට උදව් කරයි.' },
      { title: 'ගංවතුර යාවත්කාලීන', text: 'ජලයෙන් වැසුණු මාර්ග සහ ප්‍රමාදයන් වළකින්න.' },
      { title: 'සජීවී CrowdFeed', text: 'ජනගහනය, ප්‍රමාද සහ දේශීය උපදෙස් බලන්න.' },
    ],
    [
      { title: 'Ceylon Royal Travels වෙත සාදරයෙන් පිළිගනිමු', text: 'ප්‍රිමියම් සේවාව සමඟ ශ්‍රී ලංකාවේ අලංකාරය සොයන්න.' },
      { title: 'අපූරු ස්ථාන සොයන්න', text: 'තෝරාගත් POI, ආකර්ෂණ සහ සැඟවුණු ස්ථාන.' },
      {
        title: 'තැන්, වාහන සහ අත්දැකීම්',
        text: 'තහවුරු කළ නවාතැන්, පුද්ගලික වාහන සහ පැකේජ.',
        experienceCards: [
          { icon: icons.hotel, title: 'ප්‍රිමියම් නවාතැන්', text: 'තහවුරු කළ හෝටල්' },
          { icon: icons.car, title: 'පුද්ගලික වාහන', text: 'විශ්වාසනීය රියදුරන් සමඟ' },
          { icon: icons.package, title: 'තෝරාගත් පැකේජ', text: 'ඔබට ගැලපෙන අත්දැකීම්' },
        ],
      },
      {
        title: 'AI ගමන් සැලසුම්',
        text: 'AI නිර්දේශ සමඟ හොඳින් සැලසුම් කරන්න.',
        features: [
          { icon: icons.smartPlan, label: 'ස්මාර්ට් සැලසුම' },
          { icon: icons.realTime, label: 'තෝරාගත් යෝජනා' },
          { icon: icons.deals, label: 'හොඳම දීමනා' },
        ],
      },
    ],
    {
      ...enLogin,
      kicker: 'නැවත සාදරයෙන්',
      title: 'ඔබගේ රෝයල් සංචාරක සහකරු',
      text: 'දැනට අමුත්තෙකු ලෙස ඉදිරියට යන්න. පසුව Firebase login සහ සුරැකි ගමන් සම්බන්ධ කරමු.',
      demo: 'ඩෙමෝ ප්‍රවේශය',
      continue: 'අමුත්තෙකු ලෙස ඉදිරියට',
      signIn: 'ඇතුල් වන්න',
      createAccount: 'ගිණුම සාදන්න',
      preview: 'අමුත්තා ලෙස ඉදිරියට',
      previewStatus: 'අමුත්තා මෝඩය විවෘත වේ...',
      connectingStatus: 'සම්බන්ධ වේ...',
      validation: 'ඊමේල් සහ අකුරු 6කට වැඩි මුරපදයක් ඇතුල් කරන්න.',
      failed: 'ඇතුල්වීම අසාර්ථකයි.',
    },
  ),
  nl: makeContent(
    {
      badge: 'Reisveiligheid',
      title: 'Reis zeker door Sri Lanka',
      text: 'De app toont weer, overstromingen, aardverschuivingen en drukke plekken.',
      crowdTitle: 'CrowdFeed maakt het eiland zichtbaar',
      crowdText: 'Reizigers delen drukte, weer, wegen en lokale tips.',
      button: 'Veilig doorgaan',
    },
    [
      { title: 'Weeralerts', text: 'Controleer zware regen, stormen en routewijzigingen.' },
      { title: 'Aardverschuivingen', text: 'Bergwaarschuwingen helpen veiligere wegen kiezen.' },
      { title: 'Overstromingen', text: 'Vermijd overstroomde wegen en vertragingen.' },
      { title: 'Live CrowdFeed', text: 'Bekijk drukte, wachttijden en lokale tips.' },
    ],
    [
      { title: 'Welkom bij Ceylon Royal Travels', text: 'Ontdek Sri Lanka met premium zorg.' },
      { title: 'Ontdek geweldige plekken', text: 'Geselecteerde POI, attracties en verborgen parels.' },
      {
        title: 'Verblijf, rit en ervaring',
        text: 'Geverifieerde verblijven, privevoertuigen en pakketten.',
        experienceCards: [
          { icon: icons.hotel, title: 'Premium verblijven', text: 'Geverifieerde hotels en unieke verblijven' },
          { icon: icons.car, title: 'Privevoertuigen', text: 'Betrouwbare auto s met chauffeurs' },
          { icon: icons.package, title: 'Pakketten', text: 'Ervaringen voor jou samengesteld' },
        ],
      },
      {
        title: 'AI-routes',
        text: 'Plan slimmer met AI-aanbevelingen.',
        features: [
          { icon: icons.smartPlan, label: 'Slim plan' },
          { icon: icons.realTime, label: 'Geselecteerde tips' },
          { icon: icons.deals, label: 'Beste deals' },
        ],
      },
    ],
    {
      ...enLogin,
      kicker: 'Welkom terug',
      title: 'Uw koninklijke reispartner',
      text: 'Ga nu verder als gast. Later koppelen we Firebase login en opgeslagen reizen.',
      demo: 'Demo toegang',
      continue: 'Doorgaan als gast',
      signIn: 'Inloggen',
      createAccount: 'Account maken',
      preview: 'Gastpreview doorgaan',
      previewStatus: 'Gastmodus openen...',
      connectingStatus: 'Verbinden...',
      validation: 'Voer e-mail en wachtwoord van minimaal 6 tekens in.',
      failed: 'Inloggen mislukt.',
    },
  ),
};

const loginInputLabels: Record<MobileLanguage, Pick<MobileLoginContent, 'emailPlaceholder' | 'passwordPlaceholder'>> = {
  en: { emailPlaceholder: 'Email', passwordPlaceholder: 'Password' },
  fr: { emailPlaceholder: 'E-mail', passwordPlaceholder: 'Mot de passe' },
  de: { emailPlaceholder: 'E-Mail', passwordPlaceholder: 'Passwort' },
  ru: { emailPlaceholder: 'Эл. почта', passwordPlaceholder: 'Пароль' },
  ar: { emailPlaceholder: 'البريد الإلكتروني', passwordPlaceholder: 'كلمة المرور' },
  ja: { emailPlaceholder: 'メール', passwordPlaceholder: 'パスワード' },
  zh: { emailPlaceholder: '电子邮箱', passwordPlaceholder: '密码' },
  ko: { emailPlaceholder: '이메일', passwordPlaceholder: '비밀번호' },
  it: { emailPlaceholder: 'Email', passwordPlaceholder: 'Password' },
  pl: { emailPlaceholder: 'E-mail', passwordPlaceholder: 'Haslo' },
  hi: { emailPlaceholder: 'ईमेल', passwordPlaceholder: 'पासवर्ड' },
  ta: { emailPlaceholder: 'மின்னஞ்சல்', passwordPlaceholder: 'கடவுச்சொல்' },
  si: { emailPlaceholder: 'ඊමේල්', passwordPlaceholder: 'මුරපදය' },
  nl: { emailPlaceholder: 'E-mail', passwordPlaceholder: 'Wachtwoord' },
};

export function getMobileSafetyContent(language: MobileLanguage): MobileSafetyContent {
  return content[language]?.safety ?? content.en.safety;
}

export function getMobileLoginContent(language: MobileLanguage): MobileLoginContent {
  return { ...content.en.login, ...(content[language]?.login ?? {}), ...loginInputLabels[language] };
}

export function getMobileOnboardingSlides(language: MobileLanguage): MobileOnboardingSlide[] {
  return content[language]?.slides ?? content.en.slides;
}
