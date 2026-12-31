import type { MobileLanguage } from './mobileI18n';

export type MainAppTranslationKey =
  | 'nav.home'
  | 'nav.explore'
  | 'nav.vehicles'
  | 'nav.crowd'
  | 'nav.profile'
  | 'nav.map'
  | 'explore.destinations'
  | 'explore.hotels'
  | 'explore.packages'
  | 'explore.hub'
  | 'home.hello'
  | 'home.sub'
  | 'home.searchPlaceholder'
  | 'home.popularDestinations'
  | 'home.viewAll'
  | 'home.conciergeTitle'
  | 'home.conciergeText'
  | 'home.category.destinations'
  | 'home.category.hotels'
  | 'home.category.packages'
  | 'home.category.vehicles'
  | 'home.category.ai'
  | 'home.category.map'
  | 'home.feature.itinerary'
  | 'home.feature.crowd'
  | 'home.feature.vehicles'
  | 'home.feature.antiscam'
  | 'overlay.itinerary'
  | 'overlay.ai'
  | 'overlay.antiscam'
  | 'crowd.previewBadge'
  | 'crowd.previewNote'
  | 'crowd.liveBadge'
  | 'crowd.liveNote'
  | 'crowd.mixedBadge'
  | 'crowd.mixedNote'
  | 'crowd.title'
  | 'crowd.subtitle'
  | 'crowd.tab.trending'
  | 'crowd.tab.following'
  | 'crowd.following.emptyTitle'
  | 'crowd.following.emptyText'
  | 'crowd.following.action'
  | 'crowd.modal.title'
  | 'crowd.modal.location'
  | 'crowd.modal.caption'
  | 'crowd.modal.tags'
  | 'crowd.modal.photoUrl'
  | 'crowd.modal.share'
  | 'crowd.share'
  | 'crowd.noComments'
  | 'crowd.commentPlaceholder'
  | 'crowd.send'
  | 'crowd.postLive'
  | 'crowd.createSuccess'
  | 'crowd.createFailed'
  | 'crowd.rulesHint'
  | 'crowd.shareCopiedTitle'
  | 'crowd.shareCopiedMessage'
  | 'crowd.you'
  | 'crowd.justNow'
  | 'crowd.refresh'
  | 'crowd.create'
  | 'crowd.modal.locationPlaceholder'
  | 'crowd.modal.captionPlaceholder'
  | 'crowd.modal.tagsPlaceholder'
  | 'crowd.modal.photoPlaceholder'
  | 'freeTier.dailyRemaining'
  | 'freeTier.conciergeLimit'
  | 'freeTier.conciergeRemaining'
  | 'freeTier.itineraryLimit'
  | 'freeTier.itineraryRemaining'
  | 'catalogue.destinations'
  | 'catalogue.hotels'
  | 'catalogue.packages'
  | 'catalogue.vehicles'
  | 'profile.guestName'
  | 'profile.royalMember'
  | 'profile.freeMember'
  | 'profile.stat.trips'
  | 'profile.stat.favorites'
  | 'profile.stat.saved'
  | 'profile.myTrips.kicker'
  | 'profile.myTrips.savedCount'
  | 'profile.myTrips.emptyTitle'
  | 'profile.myTrips.previewText'
  | 'profile.upgrade.title'
  | 'profile.upgrade.text'
  | 'profile.conciergeNotes'
  | 'profile.menu.myTrips'
  | 'profile.menu.favorites'
  | 'profile.menu.notifications'
  | 'profile.menu.settings'
  | 'profile.menu.help'
  | 'profile.trips.title'
  | 'profile.trips.kicker'
  | 'profile.trips.heroTitle'
  | 'profile.trips.heroText'
  | 'profile.trips.emptyTitle'
  | 'profile.trips.emptyText'
  | 'profile.tripDetail.title'
  | 'profile.tripDetail.proposal'
  | 'profile.tripDetail.defaultTitle'
  | 'profile.tripDetail.defaultSummary'
  | 'profile.tripDetail.journeyTimeline'
  | 'profile.tripDetail.timelineEmptyTitle'
  | 'profile.tripDetail.timelineEmptyText'
  | 'profile.tripDetail.requestQuote'
  | 'profile.tripDetail.deleteTrip'
  | 'profile.meta.style'
  | 'profile.meta.days'
  | 'profile.meta.saved'
  | 'profile.meta.luxury'
  | 'profile.favorites.title'
  | 'profile.favorites.emptyTitle'
  | 'profile.favorites.emptyText'
  | 'profile.payments.title'
  | 'profile.payments.cardBrand'
  | 'profile.payments.cardTierRoyal'
  | 'profile.payments.cardTierGuest'
  | 'profile.payments.cardValue'
  | 'profile.notifications.title'
  | 'profile.notifications.item1Title'
  | 'profile.notifications.item1Desc'
  | 'profile.notifications.item2Title'
  | 'profile.notifications.item2Desc'
  | 'profile.settings.title'
  | 'profile.settings.profileName'
  | 'profile.settings.email'
  | 'profile.settings.subscription'
  | 'profile.settings.freeTier'
  | 'profile.settings.royalPlan'
  | 'profile.settings.switchLanguage'
  | 'profile.settings.legal'
  | 'profile.settings.privacyPolicy'
  | 'profile.settings.termsOfService'
  | 'profile.settings.saveChanges'
  | 'profile.settings.logout'
  | 'profile.settings.namePlaceholder'
  | 'profile.settings.emailPlaceholder'
  | 'profile.help.title'
  | 'profile.help.text'
  | 'profile.help.placeholder'
  | 'profile.help.success'
  | 'profile.help.prepare'
  | 'profile.notes.saved'
  | 'profile.notes.emptyTitle'
  | 'profile.notes.emptyText'
  | 'profile.tripDay.curated'
  | 'profile.tripDay.morning'
  | 'profile.tripDay.afternoon'
  | 'profile.tripDay.evening'
  | 'profile.tripDay.hotel'
  | 'profile.tripDay.chauffeur'
  | 'profile.tripRow.defaultTitle'
  | 'profile.tripRow.defaultSummary'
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
  | 'antiscam.safety.text'
  | 'detail.overview'
  | 'detail.highlights'
  | 'detail.routeFit'
  | 'detail.luxuryHotelsNearby'
  | 'detail.aiUnlocked'
  | 'detail.aiPreview'
  | 'detail.aiUnlockedText'
  | 'detail.aiLockedText'
  | 'detail.open'
  | 'detail.ratesDisclaimer'
  | 'detail.viewOnMap'
  | 'detail.imagePending'
  | 'detail.hero.destination'
  | 'detail.hero.vehicle'
  | 'detail.hero.catalogue'
  | 'detail.hero.privateGuide'
  | 'detail.hero.chauffeurReady'
  | 'detail.hero.conciergePlanning'
  | 'detail.hero.fleetVerified'
  | 'detail.concierge.vehicle'
  | 'detail.concierge.destination'
  | 'detail.concierge.default'
  | 'detail.gallery.destination'
  | 'detail.gallery.fleet'
  | 'detail.gallery.verified'
  | 'detail.gallery.pending'
  | 'detail.gallery.views'
  | 'detail.sticky.vehicleHint'
  | 'detail.sticky.defaultHint'
  | 'detail.intel.bestTime'
  | 'detail.intel.safety'
  | 'detail.intel.routeFit'
  | 'detail.intel.royalTip'
  | 'detail.rating.meta'
  | 'detail.priceFrom';

const en: Record<MainAppTranslationKey, string> = {
  'nav.home': 'Home',
  'nav.explore': 'Explore',
  'nav.vehicles': 'Vehicles',
  'nav.crowd': 'Crowd',
  'nav.profile': 'Profile',
  'nav.map': 'Map',
  'explore.destinations': 'Destinations',
  'explore.hotels': 'Hotels',
  'explore.packages': 'Packages',
  'explore.hub': 'Explore hub',
  'home.hello': 'Hello',
  'home.sub': 'Where shall we take you today?',
  'home.searchPlaceholder': 'Search destinations, hotels, packages...',
  'home.popularDestinations': 'Popular Destinations',
  'home.viewAll': 'View all',
  'home.conciergeTitle': 'Ask the Royal Concierge',
  'home.conciergeText': 'Get a premium route, hotel mix, chauffeur notes and safety tips.',
  'home.category.destinations': 'Destinations',
  'home.category.hotels': 'Hotels',
  'home.category.packages': 'Packages',
  'home.category.vehicles': 'Vehicles',
  'home.category.ai': 'AI Concierge',
  'home.category.map': 'Map',
  'home.feature.itinerary': 'AI Itinerary',
  'home.feature.crowd': 'Crowd Feed',
  'home.feature.vehicles': 'Vehicle Rentals',
  'home.feature.antiscam': 'Travel Intelligence',
  'overlay.itinerary': 'AI Itinerary Planner',
  'overlay.ai': 'AI Concierge',
  'overlay.antiscam': 'Anti-Scam Guide',
  'crowd.previewBadge': 'Curated highlights',
  'crowd.previewNote': 'Curated Sri Lanka travel examples to inspire your journey. Share your own moments anytime.',
  'crowd.liveBadge': 'Live community',
  'crowd.liveNote': 'Real traveler moments across Sri Lanka. Share your own highlights below.',
  'crowd.mixedBadge': 'Community & curated',
  'crowd.mixedNote': 'Recent traveler stories alongside curated Sri Lanka highlights.',
  'crowd.title': 'Crowd Feed',
  'crowd.subtitle': 'Share & discover Sri Lanka moments',
  'crowd.tab.trending': 'Trending',
  'crowd.tab.following': 'Following',
  'crowd.following.emptyTitle': 'No followed travelers yet',
  'crowd.following.emptyText': 'Tap Follow on any traveler in Trending to see their Sri Lanka moments here.',
  'crowd.following.action': 'Browse Trending',
  'crowd.modal.title': 'Share travel moment',
  'crowd.modal.location': 'Location',
  'crowd.modal.caption': 'Caption',
  'crowd.modal.tags': 'Tags',
  'crowd.modal.photoUrl': 'Photo URL (optional)',
  'crowd.modal.share': 'Share to Royal Feed',
  'crowd.share': 'Share',
  'crowd.noComments': 'No comments yet. Be the first to reply!',
  'crowd.commentPlaceholder': 'Write a comment...',
  'crowd.send': 'Send',
  'crowd.postLive': 'LIVE',
  'crowd.createSuccess': 'Posted to live community feed.',
  'crowd.createFailed': 'Saved on this device. Live sharing will sync when connected.',
  'crowd.rulesHint': 'Showing curated Sri Lanka highlights while offline.',
  'crowd.shareCopiedTitle': 'Copied to clipboard',
  'crowd.shareCopiedMessage': '{title}\n{location}\n{tags}',
  'crowd.you': 'You',
  'crowd.justNow': 'Just now',
  'crowd.refresh': 'Refresh feed',
  'crowd.create': 'Share moment',
  'crowd.modal.locationPlaceholder': 'e.g. Ella, Sri Lanka',
  'crowd.modal.captionPlaceholder': 'Describe your premium travel moment...',
  'crowd.modal.tagsPlaceholder': '#srilanka #travel',
  'crowd.modal.photoPlaceholder': 'Paste image URL or leave blank',
  'freeTier.dailyRemaining': 'Free preview messages left today',
  'freeTier.conciergeLimit': 'Free message limit reached for today.',
  'freeTier.conciergeRemaining': 'Free plan: {count} messages remaining today.',
  'freeTier.itineraryLimit': 'Free live AI limit reached — Generate still works with curated fallback.',
  'freeTier.itineraryRemaining': 'Free plan: {count} live AI generations remaining today.',
  'catalogue.destinations': 'Destinations',
  'catalogue.hotels': 'Hotels',
  'catalogue.packages': 'Packages',
  'catalogue.vehicles': 'Vehicles',
  'profile.guestName': 'Guest Explorer',
  'profile.royalMember': 'Royal Member ✓',
  'profile.freeMember': 'Free Plan Member',
  'profile.stat.trips': 'Trips',
  'profile.stat.favorites': 'Favorites',
  'profile.stat.saved': 'Saved',
  'profile.myTrips.kicker': 'MY TRIPS',
  'profile.myTrips.savedCount': '{count} saved itinerary proposal(s)',
  'profile.myTrips.emptyTitle': 'Save your first itinerary',
  'profile.myTrips.previewText': 'Keep your saved AI itineraries ready to share with our Royal Concierge team.',
  'profile.upgrade.title': 'Ceylon Royal — $1.99 / 30 days',
  'profile.upgrade.text': 'Unlock unlimited AI concierge, itineraries, and hidden gems.',
  'profile.conciergeNotes': 'Concierge notes',
  'profile.menu.myTrips': 'My Trips',
  'profile.menu.favorites': 'Favorites',
  'profile.menu.notifications': 'Notifications',
  'profile.menu.settings': 'Settings',
  'profile.menu.help': 'Help & Support',
  'profile.trips.title': 'My Trips',
  'profile.trips.kicker': 'SAVED ITINERARIES',
  'profile.trips.heroTitle': 'Your private Sri Lanka proposals',
  'profile.trips.heroText': 'Your saved Sri Lanka itineraries are ready whenever you want to request a tailored quote.',
  'profile.trips.emptyTitle': 'No saved trips yet',
  'profile.trips.emptyText': 'Generate an AI itinerary and tap Save. Your proposal will appear here as a reusable My Trip card.',
  'profile.tripDetail.title': 'Trip Detail',
  'profile.tripDetail.proposal': 'PROPOSAL',
  'profile.tripDetail.defaultTitle': 'Saved Sri Lanka Route',
  'profile.tripDetail.defaultSummary': 'Premium Sri Lanka itinerary proposal saved for later review.',
  'profile.tripDetail.journeyTimeline': 'Journey Timeline',
  'profile.tripDetail.timelineEmptyTitle': 'Timeline unavailable',
  'profile.tripDetail.timelineEmptyText': 'This saved proposal has summary details only.',
  'profile.tripDetail.requestQuote': 'Request quote later',
  'profile.tripDetail.deleteTrip': 'Delete trip',
  'profile.meta.style': 'Style',
  'profile.meta.days': 'Days',
  'profile.meta.saved': 'Saved',
  'profile.meta.luxury': 'Luxury',
  'profile.favorites.title': 'My Favorites',
  'profile.favorites.emptyTitle': 'Your collection is empty',
  'profile.favorites.emptyText': 'Tap the heart on POIs, hotels, packages, or vehicles to build your custom Sri Lanka list.',
  'profile.payments.title': 'Payment Methods',
  'profile.payments.cardBrand': 'CEYLON ROYAL',
  'profile.payments.cardTierRoyal': 'PLATINUM MEMBER',
  'profile.payments.cardTierGuest': 'PREMIUM GUEST',
  'profile.payments.cardValue': 'Booking payments will be added when the app scales.',
  'profile.notifications.title': 'Notifications',
  'profile.notifications.item1Title': 'Royal Concierge Ready',
  'profile.notifications.item1Desc': 'Your personalized AI itinerary assistant is ready for Sri Lanka route planning.',
  'profile.notifications.item2Title': 'Saved Trips Added',
  'profile.notifications.item2Desc': 'AI itinerary proposals now appear in My Trips for later review.',
  'profile.settings.title': 'Profile Settings',
  'profile.settings.profileName': 'Profile Name',
  'profile.settings.email': 'Email Address',
  'profile.settings.subscription': 'Subscription Tier',
  'profile.settings.freeTier': 'Free Tier',
  'profile.settings.royalPlan': 'Royal Plan',
  'profile.settings.switchLanguage': 'Switch App Language',
  'profile.settings.legal': 'Legal',
  'profile.settings.privacyPolicy': 'Privacy Policy',
  'profile.settings.termsOfService': 'Terms of Service',
  'profile.settings.saveChanges': 'Save Changes',
  'profile.settings.logout': 'Logout / Sign Out',
  'profile.settings.namePlaceholder': 'Your Name',
  'profile.settings.emailPlaceholder': 'Your Email',
  'profile.help.title': 'Elite Travel Concierge support',
  'profile.help.text': 'Reach our Royal Concierge team anytime for tailored routes, hotels, or chauffeur inquiries.',
  'profile.help.placeholder': 'Describe your itinerary adjustments...',
  'profile.help.success': 'Email draft opened in your mail app. Send it from there — your message stays here in case you need to copy or edit it.',
  'profile.help.prepare': 'Open Email Draft',
  'profile.notes.saved': 'Saved',
  'profile.notes.emptyTitle': 'Nothing saved yet',
  'profile.notes.emptyText': 'Ask Royal Concierge about destinations, routes, or vehicles — your notes will appear here for easy reference.',
  'profile.tripDay.curated': 'Curated travel day',
  'profile.tripDay.morning': 'Morning',
  'profile.tripDay.afternoon': 'Afternoon',
  'profile.tripDay.evening': 'Evening',
  'profile.tripDay.hotel': 'Hotel',
  'profile.tripDay.chauffeur': 'Chauffeur',
  'profile.tripRow.defaultTitle': 'Saved Sri Lanka Route',
  'profile.tripRow.defaultSummary': 'Private Sri Lanka itinerary proposal.',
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
  'antiscam.trap.spice.desc': "Tuk-Tuk drivers offer a 'free' tour to a spice or herbal garden. Products are often 10x the street price and the driver earns a large commission. Politely decline.",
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
  'antiscam.safety.text': 'When in doubt, check with your hotel concierge or official local authorities, or use the in-app Travel Concierge for curated local guidance.',
  'detail.overview': 'Overview',
  'detail.highlights': 'Highlights',
  'detail.routeFit': 'Route fit',
  'detail.luxuryHotelsNearby': 'Luxury hotels nearby',
  'detail.aiUnlocked': 'Royal AI unlocked',
  'detail.aiPreview': 'Preview',
  'detail.aiUnlockedText': 'Premium AI can compare hotel fit, route flow and traveler style.',
  'detail.aiLockedText': 'Preview nearby hotels. Deeper AI matching comes with Royal.',
  'detail.open': 'Open',
  'detail.ratesDisclaimer': 'Rates are indicative only. Availability is confirmed through affiliate partners.',
  'detail.viewOnMap': 'View on map',
  'detail.imagePending': 'Official image pending verification',
  'detail.hero.destination': 'ROYAL DESTINATION GUIDE',
  'detail.hero.vehicle': 'ROYAL FLEET',
  'detail.hero.catalogue': 'CEYLON ROYAL CATALOGUE',
  'detail.hero.privateGuide': 'Private guide ready',
  'detail.hero.chauffeurReady': 'Chauffeur ready',
  'detail.hero.conciergePlanning': 'Concierge planning',
  'detail.hero.fleetVerified': 'Fleet verified',
  'detail.concierge.vehicle': 'Ask Concierge for this vehicle',
  'detail.concierge.destination': 'Plan route with Royal Concierge',
  'detail.concierge.default': 'Ask Royal Concierge',
  'detail.gallery.destination': 'Destination gallery',
  'detail.gallery.fleet': 'Fleet gallery',
  'detail.gallery.verified': '{count} verified',
  'detail.gallery.pending': 'pending',
  'detail.gallery.views': '{count} views',
  'detail.sticky.vehicleHint': 'Get route + vehicle quote via Royal Concierge — no in-app booking at launch.',
  'detail.sticky.defaultHint': 'Discovery and quote planning only — no in-app booking at launch.',
  'detail.intel.bestTime': 'Best time',
  'detail.intel.safety': 'Safety note',
  'detail.intel.routeFit': 'Route fit',
  'detail.intel.royalTip': 'Royal tip',
  'detail.rating.meta': 'Fleet rating · quote planning only',
  'detail.priceFrom': 'From USD {price} / night guide',
};

const localized: Partial<Record<MobileLanguage, Partial<Record<MainAppTranslationKey, string>>>> = {
  ar: {
    'nav.home': 'الرئيسية',
    'nav.explore': 'استكشف',
    'nav.vehicles': 'المركبات',
    'nav.crowd': 'المجتمع',
    'nav.profile': 'الملف',
    'nav.map': 'الخريطة',
    'explore.destinations': 'الوجهات',
    'explore.hotels': 'الفنادق',
    'explore.packages': 'الباقات',
    'explore.hub': 'مركز الاستكشاف',
    'home.hello': 'مرحباً',
    'home.sub': 'إلى أين نأخذك اليوم؟',
    'home.searchPlaceholder': 'ابحث عن وجهات وفنادق وباقات...',
    'home.popularDestinations': 'وجهات شائعة',
    'home.viewAll': 'عرض الكل',
    'home.conciergeTitle': 'اسأل كونسierge الملكي',
    'home.conciergeText': 'احصل على مسار فاخر وفنادق وملاحظات سائق وأمان.',
    'overlay.itinerary': 'مخطط الرحلة بالذكاء الاصطناعي',
    'overlay.ai': 'مساعد السفر الذكي',
    'overlay.antiscam': 'دليل مكافحة الاحتيال',
    'crowd.previewBadge': 'معاينة المجتمع',
    'crowd.previewNote': 'لحظات سفر تجريبية للاختبار. المزامنة الحية لاحقاً.',
    'crowd.liveBadge': 'مجتمع مباشر',
    'crowd.title': 'تغذية المجتمع',
    'crowd.tab.trending': 'رائج',
    'crowd.tab.following': 'متابَع',
    'crowd.you': 'أنت',
    'crowd.justNow': 'الآن',
    'crowd.shareCopiedTitle': 'تم النسخ',
    'crowd.modal.captionPlaceholder': 'صف لحظة سفرك الفاخرة...',
    'freeTier.dailyRemaining': 'رسائل المعاينة المجانية المتبقية اليوم',
    'freeTier.conciergeLimit': 'وصلت إلى حد الرسائل المجانية لليوم.',
    'freeTier.conciergeRemaining': 'الخطة المجانية: {count} رسائل متبقية اليوم.',
    'freeTier.itineraryLimit': 'تم الوصول لحد الذكاء الاصطناعي — التوليد المحلي ما زال يعمل.',
    'freeTier.itineraryRemaining': 'الخطة المجانية: {count} توليدات AI متبقية اليوم.',
    'profile.guestName': 'ضيف مستكشف',
    'profile.royalMember': 'عضو ملكي ✓',
    'profile.freeMember': 'عضو الخطة المجانية',
    'profile.stat.trips': 'رحلات',
    'profile.stat.favorites': 'المفضلة',
    'profile.stat.saved': 'محفوظ',
    'profile.menu.myTrips': 'رحلاتي',
    'profile.menu.favorites': 'المفضلة',
    'profile.menu.notifications': 'الإشعارات',
    'profile.menu.settings': 'الإعدادات',
    'profile.menu.help': 'المساعدة',
    'profile.settings.title': 'إعدادات الملف',
    'profile.settings.switchLanguage': 'تغيير لغة التطبيق',
    'profile.settings.saveChanges': 'حفظ التغييرات',
    'profile.settings.logout': 'تسجيل الخروج',
    'profile.trips.title': 'رحلاتي',
    'profile.favorites.title': 'مفضلتي',
    'profile.conciergeNotes': 'ملاحظات الكونسierge',
    'antiscam.travelIntelligence': 'ذكاء السفر',
    'antiscam.title': 'دليل مكافحة الاحتيال',
    'antiscam.subtitle': 'حماية حصرية لأعضاء Royal',
    'detail.overview': 'نظرة عامة',
    'detail.highlights': 'أبرز المعالم',
    'detail.viewOnMap': 'عرض على الخريطة',
    'detail.concierge.destination': 'خطط المسار مع الكونسierge الملكي',
  },
  si: {
    'nav.home': 'මුල් පිටුව',
    'nav.explore': 'ගවේෂණය',
    'nav.vehicles': 'වාහන',
    'nav.crowd': 'සමූහය',
    'nav.profile': 'පැතිකඩ',
    'nav.map': 'සිතියම',
    'explore.destinations': 'ගමනාන්ත',
    'explore.hotels': 'හෝටල්',
    'explore.packages': 'පැකේජ',
    'home.hello': 'ආයුබෝවන්',
    'home.sub': 'අද අපි ඔබව කොහෙද යවන්නේ?',
    'home.searchPlaceholder': 'ගමනාන්ත, හෝටල්, පැකේජ සොයන්න...',
    'home.popularDestinations': 'ජනප්‍රිය ගමනාන්ත',
    'home.viewAll': 'සියල්ල බලන්න',
    'home.conciergeTitle': 'Royal Concierge අහන්න',
    'home.conciergeText': 'premium මාර්ගය, හෝටල්, chauffeur සහ ආරක්ෂාව.',
    'overlay.itinerary': 'AI සංචාර සැලසුම',
    'overlay.ai': 'AI Concierge',
    'crowd.previewBadge': 'සමූහ preview',
    'crowd.previewNote': 'QA සඳහා නියමු සංචාර මොහොතු. Live sync පසුව.',
    'profile.guestName': 'අමුත්තා Explorer',
    'profile.royalMember': 'Royal සාමාජික ✓',
    'profile.freeMember': 'නිදහස් සැලසුම',
    'profile.stat.trips': 'ගමන්',
    'profile.stat.favorites': 'ප්‍රියතම',
    'profile.stat.saved': 'සුරකින ලද',
    'profile.menu.myTrips': 'මගේ ගමන්',
    'profile.menu.favorites': 'ප්‍රියතම',
    'profile.menu.notifications': 'දැනුම්දීම්',
    'profile.menu.settings': 'සැකසුම්',
    'profile.menu.help': 'උදව්',
    'profile.settings.switchLanguage': 'භාෂාව වෙනස් කරන්න',
    'profile.settings.saveChanges': 'වෙනස්කම් සුරකින්න',
    'profile.conciergeNotes': 'Concierge සටහන්',
  },
  fr: {
    'nav.home': 'Accueil',
    'nav.explore': 'Explorer',
    'nav.vehicles': 'Véhicules',
    'nav.crowd': 'Communauté',
    'nav.profile': 'Profil',
    'nav.map': 'Carte',
    'explore.destinations': 'Destinations',
    'explore.hotels': 'Hôtels',
    'explore.packages': 'Forfaits',
    'explore.hub': 'Espace découverte',
    'home.hello': 'Bonjour',
    'home.sub': 'Où vous emmenons-nous aujourd’hui ?',
    'home.searchPlaceholder': 'Rechercher destinations, hôtels, forfaits...',
    'home.popularDestinations': 'Destinations populaires',
    'home.viewAll': 'Tout voir',
    'home.conciergeTitle': 'Demander au Concierge Royal',
    'home.conciergeText': 'Itinéraire premium, hôtels, chauffeur et conseils sécurité.',
    'home.category.destinations': 'Destinations',
    'home.category.hotels': 'Hôtels',
    'home.category.packages': 'Forfaits',
    'home.category.vehicles': 'Véhicules',
    'home.category.ai': 'Concierge IA',
    'home.category.map': 'Carte',
    'home.feature.itinerary': 'Itinéraire IA',
    'home.feature.crowd': 'Fil communauté',
    'home.feature.vehicles': 'Location de véhicules',
    'home.feature.antiscam': 'Conseils de voyage',
    'overlay.itinerary': 'Planificateur d’itinéraire IA',
    'overlay.ai': 'Concierge IA',
    'overlay.antiscam': 'Guide anti-arnaque',
    'crowd.previewBadge': 'Aperçu communauté',
    'crowd.previewNote': 'Moments de voyage sélectionnés. La synchronisation en direct arrive bientôt.',
    'crowd.liveBadge': 'Communauté en direct',
    'crowd.liveNote': 'Publications synchronisées en direct. Partagez vos moments au Sri Lanka ci-dessous.',
    'crowd.mixedBadge': 'En direct + sélection',
    'crowd.mixedNote': 'Les publications en direct apparaissent en premier, complétées par notre sélection.',
    'crowd.title': 'Fil communauté',
    'crowd.subtitle': 'Partagez et découvrez le Sri Lanka',
    'crowd.tab.trending': 'Tendances',
    'crowd.tab.following': 'Abonnements',
    'crowd.following.emptyTitle': 'Votre fil Abonnements se prépare',
    'crowd.following.emptyText': 'Suivez bientôt d’autres voyageurs Royal. En attendant, explorez les moments Tendances sur la côte Sud, le triangle culturel et les hautes terres.',
    'crowd.following.action': 'Voir les Tendances',
    'crowd.modal.title': 'Partager un moment de voyage',
    'crowd.modal.location': 'Lieu',
    'crowd.modal.caption': 'Légende',
    'crowd.modal.tags': 'Mots-clés',
    'crowd.modal.photoUrl': 'URL de la photo (optionnel)',
    'crowd.modal.share': 'Publier sur le fil Royal',
    'crowd.share': 'Partager',
    'crowd.noComments': 'Aucun commentaire pour le moment. Soyez le premier à répondre !',
    'crowd.commentPlaceholder': 'Écrire un commentaire...',
    'crowd.send': 'Envoyer',
    'crowd.postLive': 'EN DIRECT',
    'crowd.createSuccess': 'Publié sur le fil communauté en direct.',
    'crowd.createFailed': 'Enregistré localement uniquement.',
    'crowd.rulesHint': 'Synchronisation en direct indisponible pour le moment.',
    'crowd.shareCopiedTitle': 'Copié dans le presse-papiers',
    'crowd.shareCopiedMessage': '{title}\n{location}\n{tags}',
    'crowd.you': 'Vous',
    'crowd.justNow': 'À l’instant',
    'crowd.refresh': 'Actualiser le fil',
    'crowd.create': 'Partager un moment',
    'crowd.modal.locationPlaceholder': 'ex. : Ella, Sri Lanka',
    'crowd.modal.captionPlaceholder': 'Décrivez votre moment de voyage...',
    'crowd.modal.tagsPlaceholder': '#srilanka #voyage',
    'crowd.modal.photoPlaceholder': 'Collez l’URL d’une photo ou laissez vide',
    'freeTier.dailyRemaining': 'Messages gratuits restants aujourd’hui',
    'freeTier.conciergeLimit': 'Limite quotidienne de messages gratuits atteinte.',
    'freeTier.conciergeRemaining': 'Forfait gratuit : {count} messages restants aujourd’hui.',
    'freeTier.itineraryLimit': 'Limite IA quotidienne atteinte — la génération continue avec nos itinéraires sélectionnés.',
    'freeTier.itineraryRemaining': 'Forfait gratuit : {count} générations IA restantes aujourd’hui.',
    'catalogue.destinations': 'Destinations',
    'catalogue.hotels': 'Hôtels',
    'catalogue.packages': 'Forfaits',
    'catalogue.vehicles': 'Véhicules',
    'profile.guestName': 'Explorateur invité',
    'profile.royalMember': 'Membre Royal ✓',
    'profile.freeMember': 'Membre forfait gratuit',
    'profile.stat.trips': 'Voyages',
    'profile.stat.favorites': 'Favoris',
    'profile.stat.saved': 'Enregistrés',
    'profile.myTrips.kicker': 'MES VOYAGES',
    'profile.myTrips.savedCount': '{count} proposition(s) d’itinéraire enregistrée(s)',
    'profile.myTrips.emptyTitle': 'Enregistrez votre premier itinéraire',
    'profile.myTrips.previewText': 'Retrouvez vos propositions IA à tout moment pour demander un devis.',
    'profile.upgrade.title': 'Ceylon Royal — 1,99 $/mois',
    'profile.upgrade.text': 'Débloquez le concierge IA illimité et vos outils de voyage privés.',
    'profile.conciergeNotes': 'Notes du concierge',
    'profile.menu.myTrips': 'Mes voyages',
    'profile.menu.favorites': 'Favoris',
    'profile.menu.notifications': 'Notifications',
    'profile.menu.settings': 'Paramètres',
    'profile.menu.help': 'Aide et support',
    'profile.trips.title': 'Mes voyages',
    'profile.trips.kicker': 'ITINÉRAIRES ENREGISTRÉS',
    'profile.trips.heroTitle': 'Vos propositions privées au Sri Lanka',
    'profile.trips.heroText': 'Vos itinéraires IA enregistrés sont regroupés ici pour vos demandes de devis.',
    'profile.trips.emptyTitle': 'Aucun voyage enregistré',
    'profile.trips.emptyText': 'Générez un itinéraire IA et touchez Enregistrer pour le retrouver ici.',
    'profile.tripDetail.title': 'Détail du voyage',
    'profile.tripDetail.proposal': 'PROPOSITION',
    'profile.tripDetail.defaultTitle': 'Itinéraire Sri Lanka enregistré',
    'profile.tripDetail.defaultSummary': 'Proposition d’itinéraire luxe au Sri Lanka enregistrée.',
    'profile.tripDetail.journeyTimeline': 'Chronologie du séjour',
    'profile.tripDetail.timelineEmptyTitle': 'Chronologie indisponible',
    'profile.tripDetail.timelineEmptyText': 'Cette proposition enregistrée contient uniquement un résumé.',
    'profile.tripDetail.requestQuote': 'Demander un devis',
    'profile.tripDetail.deleteTrip': 'Supprimer le voyage',
    'profile.meta.style': 'Style',
    'profile.meta.days': 'Jours',
    'profile.meta.saved': 'Enregistré',
    'profile.meta.luxury': 'Luxe',
    'profile.favorites.title': 'Mes favoris',
    'profile.favorites.emptyTitle': 'Votre collection est vide',
    'profile.favorites.emptyText': 'Touchez le cœur sur des lieux, hôtels, forfaits ou véhicules pour créer votre liste Sri Lanka.',
    'profile.payments.title': 'Moyens de paiement',
    'profile.payments.cardBrand': 'CEYLON ROYAL',
    'profile.payments.cardTierRoyal': 'MEMBRE PLATINE',
    'profile.payments.cardTierGuest': 'INVITÉ PREMIUM',
    'profile.payments.cardValue': 'Les paiements de réservation seront ajoutés prochainement.',
    'profile.notifications.title': 'Notifications',
    'profile.notifications.item1Title': 'Concierge Royal prêt',
    'profile.notifications.item1Desc': 'Votre assistant IA personnalisé est prêt pour planifier votre circuit au Sri Lanka.',
    'profile.notifications.item2Title': 'Mes voyages activé',
    'profile.notifications.item2Desc': 'Vos propositions d’itinéraire IA apparaissent désormais dans Mes voyages.',
    'profile.settings.title': 'Paramètres du profil',
    'profile.settings.profileName': 'Nom du profil',
    'profile.settings.email': 'Adresse e-mail',
    'profile.settings.subscription': 'Abonnement',
    'profile.settings.freeTier': 'Forfait gratuit',
    'profile.settings.royalPlan': 'Forfait Royal',
    'profile.settings.switchLanguage': 'Changer la langue de l’application',
    'profile.settings.legal': 'Mentions légales',
    'profile.settings.privacyPolicy': 'Politique de confidentialité',
    'profile.settings.termsOfService': 'Conditions d’utilisation',
    'profile.settings.saveChanges': 'Enregistrer les modifications',
    'profile.settings.logout': 'Déconnexion',
    'profile.settings.namePlaceholder': 'Votre nom',
    'profile.settings.emailPlaceholder': 'Votre e-mail',
    'profile.help.title': 'Support Concierge Royal',
    'profile.help.text': 'Utilisez les demandes de devis et vos voyages enregistrés pour échanger avec notre équipe.',
    'profile.help.placeholder': 'Décrivez vos souhaits ou ajustements d’itinéraire...',
    'profile.help.success': 'Message prêt pour notre équipe de conciergerie.',
    'profile.help.prepare': 'Préparer le message',
    'profile.notes.saved': 'Enregistré',
    'profile.notes.emptyTitle': 'Rien d’enregistré pour l’instant',
    'profile.notes.emptyText': 'Interrogez le Concierge Royal sur des destinations, itinéraires ou véhicules — vos notes apparaîtront ici.',
    'profile.tripDay.curated': 'Journée sur mesure',
    'profile.tripDay.morning': 'Matin',
    'profile.tripDay.afternoon': 'Après-midi',
    'profile.tripDay.evening': 'Soirée',
    'profile.tripDay.hotel': 'Hôtel',
    'profile.tripDay.chauffeur': 'Chauffeur',
    'profile.tripRow.defaultTitle': 'Itinéraire Sri Lanka enregistré',
    'profile.tripRow.defaultSummary': 'Proposition d’itinéraire privé au Sri Lanka.',
    'antiscam.travelIntelligence': 'Conseils de voyage',
    'antiscam.title': 'Guide anti-arnaque',
    'antiscam.subtitle': 'Protection exclusive membre Royal',
    'antiscam.tukTuk.title': 'Calculateur de tarif Tuk-Tuk',
    'antiscam.tukTuk.desc': 'Entrez la distance estimée (km) pour obtenir le tarif local juste. Montrez cet écran au chauffeur.',
    'antiscam.kilometers': 'Kilomètres',
    'antiscam.fairPrice': 'ESTIMATION DU TARIF JUSTE',
    'antiscam.converter.title': 'Convertisseur LKR',
    'antiscam.converter.desc': 'Convertissez les roupies sri-lankaises dans votre devise avant de payer.',
    'antiscam.convertedValue': 'VALEUR CONVERTIE',
    'antiscam.traps.title': 'Pièges touristiques courants',
    'antiscam.trap.spice.title': 'La visite « Jardin d’épices »',
    'antiscam.trap.spice.desc': 'Des chauffeurs de tuk-tuk proposent une visite « gratuite » d’un jardin d’épices aux prix gonflés. Refusez poliment.',
    'antiscam.trap.gem.title': 'Fausses boutiques de pierres précieuses',
    'antiscam.trap.gem.desc': 'Méfiez-vous des remises excessives sur les saphirs. Exigez toujours un certificat gemmologique agréé.',
    'antiscam.trap.train.title': 'L’arnaque du « Train complet »',
    'antiscam.trap.train.desc': 'Près de Kandy, des rabatteurs affirment que le train pour Ella est complet. Vérifiez au guichet officiel.',
    'antiscam.trap.temple.title': 'Le détournement « Temple fermé »',
    'antiscam.trap.temple.desc': 'Un inconnu prétend qu’un temple est fermé pour vous orienter vers une boutique. Vérifiez toujours en ligne.',
    'antiscam.trap.elephant.title': 'Surtaxes pour photos d’éléphants',
    'antiscam.trap.elephant.desc': 'Payez uniquement au guichet officiel et convenez du tarif avant toute photo.',
    'antiscam.trap.stranger.title': 'L’invitation de l’inconnu trop aimable',
    'antiscam.trap.stranger.desc': 'Un inconnu vous invite « prendre le thé chez son oncle » pour vous pousser à acheter. Refusez poliment.',
    'antiscam.safety.title': 'Conseil sécurité membre Royal',
    'antiscam.safety.text': 'En cas de doute, contactez le concierge de votre hôtel ou utilisez le Concierge IA de l’application.',
    'detail.overview': 'Aperçu',
    'detail.highlights': 'Points forts',
    'detail.routeFit': 'Intégration au circuit',
    'detail.luxuryHotelsNearby': 'Hôtels de luxe à proximité',
    'detail.aiUnlocked': 'IA Royal débloquée',
    'detail.aiPreview': 'Aperçu',
    'detail.aiUnlockedText': 'L’IA Royal compare l’adéquation des hôtels, l’itinéraire et votre style de voyage.',
    'detail.aiLockedText': 'Aperçu des hôtels à proximité. La sélection IA avancée est incluse avec Royal.',
    'detail.open': 'Ouvrir',
    'detail.ratesDisclaimer': 'Tarifs indicatifs uniquement. Les disponibilités sont confirmées par nos partenaires.',
    'detail.viewOnMap': 'Voir sur la carte',
    'detail.imagePending': 'Photo officielle en cours de vérification',
    'detail.hero.destination': 'GUIDE DESTINATION ROYAL',
    'detail.hero.vehicle': 'FLOTTE ROYALE',
    'detail.hero.catalogue': 'CATALOGUE CEYLON ROYAL',
    'detail.hero.privateGuide': 'Guide privé disponible',
    'detail.hero.chauffeurReady': 'Chauffeur dédié',
    'detail.hero.conciergePlanning': 'Planification concierge',
    'detail.hero.fleetVerified': 'Flotte vérifiée',
    'detail.concierge.vehicle': 'Demander un devis pour ce véhicule',
    'detail.concierge.destination': 'Planifier avec le Concierge Royal',
    'detail.concierge.default': 'Demander au Concierge Royal',
    'detail.gallery.destination': 'Galerie de la destination',
    'detail.gallery.fleet': 'Galerie de la flotte',
    'detail.gallery.verified': '{count} vérifiée(s)',
    'detail.gallery.pending': 'en attente',
    'detail.gallery.views': '{count} vues',
    'detail.sticky.vehicleHint': 'Obtenez un devis circuit + véhicule via le Concierge Royal.',
    'detail.sticky.defaultHint': 'Découverte et préparation de devis uniquement.',
    'detail.intel.bestTime': 'Meilleure période',
    'detail.intel.safety': 'Note sécurité',
    'detail.intel.routeFit': 'Intégration circuit',
    'detail.intel.royalTip': 'Conseil Royal',
    'detail.rating.meta': 'Note flotte · devis sur demande',
    'detail.priceFrom': 'À partir de {price} USD / nuit (indicatif)',
  },
  zh: {
    'nav.home': '首页',
    'nav.explore': '探索',
    'nav.vehicles': '车辆',
    'nav.crowd': '社区',
    'nav.profile': '个人',
    'nav.map': '地图',
    'explore.destinations': '目的地',
    'explore.hotels': '酒店',
    'explore.packages': '套餐',
    'explore.hub': '探索中心',
    'home.hello': '你好',
    'home.sub': '今天想去哪里？',
    'home.searchPlaceholder': '搜索目的地、酒店、套餐...',
    'home.popularDestinations': '热门目的地',
    'home.viewAll': '查看全部',
    'home.conciergeTitle': '咨询皇家礼宾',
    'home.conciergeText': '获取高端路线、酒店、司机与安全建议。',
    'overlay.itinerary': 'AI行程规划',
    'overlay.ai': 'AI礼宾',
    'crowd.previewBadge': '社区预览',
    'crowd.previewNote': 'QA示例动态。上线后连接真实社区。',
    'profile.guestName': '访客探索者',
    'profile.royalMember': 'Royal会员 ✓',
    'profile.freeMember': '免费计划',
    'profile.stat.trips': '行程',
    'profile.stat.favorites': '收藏',
    'profile.stat.saved': '已保存',
    'profile.menu.myTrips': '我的行程',
    'profile.menu.favorites': '收藏',
    'profile.menu.notifications': '通知',
    'profile.menu.settings': '设置',
    'profile.menu.help': '帮助',
    'profile.settings.title': '个人设置',
    'profile.settings.switchLanguage': '切换应用语言',
    'profile.settings.saveChanges': '保存更改',
    'profile.settings.logout': '退出登录',
    'profile.trips.title': '我的行程',
    'profile.favorites.title': '我的收藏',
    'profile.conciergeNotes': '礼宾备注',
  },
  de: {
    'nav.home': 'Start',
    'nav.explore': 'Entdecken',
    'nav.vehicles': 'Fahrzeuge',
    'nav.crowd': 'Community',
    'nav.profile': 'Profil',
    'nav.map': 'Karte',
    'explore.destinations': 'Reiseziele',
    'explore.hotels': 'Hotels',
    'explore.packages': 'Pakete',
    'explore.hub': 'Entdecken',
    'home.hello': 'Hallo',
    'home.sub': 'Wohin sollen wir Sie heute bringen?',
    'home.searchPlaceholder': 'Ziele, Hotels, Pakete suchen...',
    'home.popularDestinations': 'Beliebte Reiseziele',
    'home.viewAll': 'Alle anzeigen',
    'overlay.itinerary': 'KI-Reiseplaner',
    'overlay.ai': 'KI-Concierge',
    'overlay.antiscam': 'Betrugsschutz',
    'profile.guestName': 'Gast-Entdecker',
    'profile.royalMember': 'Royal-Mitglied ✓',
    'profile.freeMember': 'Kostenloser Plan',
    'profile.stat.trips': 'Reisen',
    'profile.stat.favorites': 'Favoriten',
    'profile.stat.saved': 'Gespeichert',
    'profile.menu.myTrips': 'Meine Reisen',
    'profile.menu.favorites': 'Favoriten',
    'profile.menu.notifications': 'Benachrichtigungen',
    'profile.menu.settings': 'Einstellungen',
    'profile.menu.help': 'Hilfe',
    'profile.settings.title': 'Profileinstellungen',
    'profile.settings.switchLanguage': 'App-Sprache wechseln',
    'profile.settings.saveChanges': 'Speichern',
    'profile.settings.logout': 'Abmelden',
    'profile.trips.title': 'Meine Reisen',
    'profile.favorites.title': 'Meine Favoriten',
    'profile.conciergeNotes': 'Concierge-Notizen',
  },
  ru: {
    'nav.home': 'Главная',
    'nav.explore': 'Обзор',
    'nav.vehicles': 'Транспорт',
    'nav.crowd': 'Сообщество',
    'nav.profile': 'Профиль',
    'nav.map': 'Карта',
    'explore.destinations': 'Направления',
    'explore.hotels': 'Отели',
    'explore.packages': 'Пакеты',
    'explore.hub': 'Центр обзора',
    'home.hello': 'Здравствуйте',
    'home.sub': 'Куда отправимся сегодня?',
    'home.searchPlaceholder': 'Поиск направлений, отелей, пакетов...',
    'home.popularDestinations': 'Популярные направления',
    'home.viewAll': 'Показать все',
    'overlay.itinerary': 'ИИ-маршрут',
    'overlay.ai': 'ИИ-консьерж',
    'overlay.antiscam': 'Защита от мошенников',
    'profile.guestName': 'Гость-исследователь',
    'profile.royalMember': 'Royal участник ✓',
    'profile.freeMember': 'Бесплатный план',
    'profile.stat.trips': 'Поездки',
    'profile.stat.favorites': 'Избранное',
    'profile.stat.saved': 'Сохранено',
    'profile.menu.myTrips': 'Мои поездки',
    'profile.menu.favorites': 'Избранное',
    'profile.menu.notifications': 'Уведомления',
    'profile.menu.settings': 'Настройки',
    'profile.menu.help': 'Помощь',
    'profile.settings.title': 'Настройки профиля',
    'profile.settings.switchLanguage': 'Сменить язык приложения',
    'profile.settings.saveChanges': 'Сохранить',
    'profile.settings.logout': 'Выйти',
    'profile.trips.title': 'Мои поездки',
    'profile.favorites.title': 'Мое избранное',
    'profile.conciergeNotes': 'Заметки консьержа',
  },
  ja: {
    'nav.home': 'ホーム',
    'nav.explore': '探索',
    'nav.vehicles': '車両',
    'nav.crowd': 'コミュニティ',
    'nav.profile': 'プロフィール',
    'nav.map': '地図',
    'explore.destinations': '目的地',
    'explore.hotels': 'ホテル',
    'explore.packages': 'パッケージ',
    'explore.hub': '探索ハブ',
    'home.hello': 'こんにちは',
    'home.sub': '今日はどこへ行きますか？',
    'home.searchPlaceholder': '目的地、ホテル、パッケージを検索...',
    'home.popularDestinations': '人気の目的地',
    'home.viewAll': 'すべて見る',
    'overlay.itinerary': 'AI旅程プランナー',
    'overlay.ai': 'AIコンシェルジュ',
    'overlay.antiscam': '詐欺防止ガイド',
    'profile.guestName': 'ゲスト',
    'profile.royalMember': 'Royal会員 ✓',
    'profile.freeMember': '無料プラン',
    'profile.stat.trips': '旅行',
    'profile.stat.favorites': 'お気に入り',
    'profile.stat.saved': '保存',
    'profile.menu.myTrips': 'マイトリップ',
    'profile.menu.favorites': 'お気に入り',
    'profile.menu.notifications': '通知',
    'profile.menu.settings': '設定',
    'profile.menu.help': 'ヘルプ',
    'profile.settings.title': 'プロフィール設定',
    'profile.settings.switchLanguage': 'アプリの言語を変更',
    'profile.settings.saveChanges': '保存',
    'profile.settings.logout': 'ログアウト',
    'profile.trips.title': 'マイトリップ',
    'profile.favorites.title': 'お気に入り',
    'profile.conciergeNotes': 'コンシェルジュメモ',
  },
  ko: {
    'nav.home': '홈',
    'nav.explore': '탐색',
    'nav.vehicles': '차량',
    'nav.crowd': '커뮤니티',
    'nav.profile': '프로필',
    'nav.map': '지도',
    'explore.destinations': '여행지',
    'explore.hotels': '호텔',
    'explore.packages': '패키지',
    'explore.hub': '탐색 허브',
    'home.hello': '안녕하세요',
    'home.sub': '오늘 어디로 모실까요?',
    'home.searchPlaceholder': '여행지, 호텔, 패키지 검색...',
    'home.popularDestinations': '인기 여행지',
    'home.viewAll': '전체 보기',
    'overlay.itinerary': 'AI 일정 플래너',
    'overlay.ai': 'AI 컨시어지',
    'overlay.antiscam': '사기 방지 가이드',
    'profile.guestName': '게스트',
    'profile.royalMember': 'Royal 회원 ✓',
    'profile.freeMember': '무료 플랜',
    'profile.stat.trips': '여행',
    'profile.stat.favorites': '즐겨찾기',
    'profile.stat.saved': '저장됨',
    'profile.menu.myTrips': '내 여행',
    'profile.menu.favorites': '즐겨찾기',
    'profile.menu.notifications': '알림',
    'profile.menu.settings': '설정',
    'profile.menu.help': '도움말',
    'profile.settings.title': '프로필 설정',
    'profile.settings.switchLanguage': '앱 언어 변경',
    'profile.settings.saveChanges': '저장',
    'profile.settings.logout': '로그아웃',
    'profile.trips.title': '내 여행',
    'profile.favorites.title': '내 즐겨찾기',
    'profile.conciergeNotes': '컨시어지 메모',
  },
  pl: {
    'nav.home': 'Start',
    'nav.explore': 'Odkrywaj',
    'nav.vehicles': 'Pojazdy',
    'nav.crowd': 'Spolecznosc',
    'nav.profile': 'Profil',
    'nav.map': 'Mapa',
    'explore.destinations': 'Kierunki',
    'explore.hotels': 'Hotele',
    'explore.packages': 'Pakiety',
    'home.hello': 'Witaj',
    'home.sub': 'Dokad zabierzemy Cie dzisiaj?',
    'home.searchPlaceholder': 'Szukaj kierunkow, hoteli, pakietow...',
    'home.popularDestinations': 'Popularne kierunki',
    'home.viewAll': 'Zobacz wszystko',
    'overlay.itinerary': 'Planer AI',
    'overlay.ai': 'Concierge AI',
    'overlay.antiscam': 'Przewodnik anty-oszustwa',
    'profile.guestName': 'Gosc',
    'profile.royalMember': 'Czlonk Royal ✓',
    'profile.freeMember': 'Plan darmowy',
    'profile.stat.trips': 'Wycieczki',
    'profile.stat.favorites': 'Ulubione',
    'profile.stat.saved': 'Zapisane',
    'profile.menu.myTrips': 'Moje wycieczki',
    'profile.menu.favorites': 'Ulubione',
    'profile.menu.notifications': 'Powiadomienia',
    'profile.menu.settings': 'Ustawienia',
    'profile.menu.help': 'Pomoc',
    'profile.settings.title': 'Ustawienia profilu',
    'profile.settings.switchLanguage': 'Zmien jezyk aplikacji',
    'profile.settings.saveChanges': 'Zapisz',
    'profile.settings.logout': 'Wyloguj',
    'profile.trips.title': 'Moje wycieczki',
    'profile.favorites.title': 'Moje ulubione',
    'profile.conciergeNotes': 'Notatki concierge',
  },
  hi: {
    'nav.home': 'होम',
    'nav.explore': 'खोजें',
    'nav.vehicles': 'वाहन',
    'nav.crowd': 'समुदाय',
    'nav.profile': 'प्रोफ़ाइल',
    'nav.map': 'मानचित्र',
    'explore.destinations': 'गंतव्य',
    'explore.hotels': 'होटल',
    'explore.packages': 'पैकेज',
    'home.hello': 'नमस्ते',
    'home.sub': 'आज हम आपको कहाँ ले जाएँ?',
    'home.searchPlaceholder': 'गंतव्य, होटल, पैकेज खोजें...',
    'home.popularDestinations': 'लोकप्रिय गंतव्य',
    'home.viewAll': 'सभी देखें',
    'overlay.itinerary': 'AI यात्रा योजना',
    'overlay.ai': 'AI कॉन्सierge',
    'overlay.antiscam': 'धोखाधड़ी गाइड',
    'profile.guestName': 'अतिथि',
    'profile.royalMember': 'Royal सदस्य ✓',
    'profile.freeMember': 'मुफ्त योजना',
    'profile.stat.trips': 'यात्राएँ',
    'profile.stat.favorites': 'पसंदीदा',
    'profile.stat.saved': 'सहेजा',
    'profile.menu.myTrips': 'मेरी यात्राएँ',
    'profile.menu.favorites': 'पसंदीदा',
    'profile.menu.notifications': 'सूचनाएँ',
    'profile.menu.settings': 'सेटिंग्स',
    'profile.menu.help': 'सहायता',
    'profile.settings.title': 'प्रोफ़ाइल सेटिंग्स',
    'profile.settings.switchLanguage': 'ऐप भाषा बदलें',
    'profile.settings.saveChanges': 'सहेजें',
    'profile.settings.logout': 'लॉग आउट',
    'profile.trips.title': 'मेरी यात्राएँ',
    'profile.favorites.title': 'मेरे पसंदीदा',
    'profile.conciergeNotes': 'कॉन्सierge नोट्स',
  },
  ta: {
    'nav.home': 'முகப்பு',
    'nav.explore': 'ஆராய்',
    'nav.vehicles': 'வாகனங்கள்',
    'nav.crowd': 'சமூகம்',
    'nav.profile': 'சுயவிவரம்',
    'nav.map': 'வரைபடம்',
    'explore.destinations': 'இடங்கள்',
    'explore.hotels': 'ஹோட்டல்கள்',
    'explore.packages': 'தொகுப்புகள்',
    'home.hello': 'வணக்கம்',
    'home.sub': 'இன்று எங்கு அழைத்துச் செல்லலாம்?',
    'home.searchPlaceholder': 'இடங்கள், ஹோட்டல், தொகுப்புகள் தேடுங்கள்...',
    'home.popularDestinations': 'பிரபலமான இடங்கள்',
    'home.viewAll': 'அனைத்தும்',
    'overlay.itinerary': 'AI பயண திட்டம்',
    'overlay.ai': 'AI Concierge',
    'overlay.antiscam': 'மோசடி வழிகாட்டி',
    'profile.guestName': 'விருந்தினர்',
    'profile.royalMember': 'Royal உறுப்பினர் ✓',
    'profile.freeMember': 'இலவச திட்டம்',
    'profile.stat.trips': 'பயணங்கள்',
    'profile.stat.favorites': 'விருப்பங்கள்',
    'profile.stat.saved': 'சேமிக்கப்பட்டது',
    'profile.menu.myTrips': 'என் பயணங்கள்',
    'profile.menu.favorites': 'விருப்பங்கள்',
    'profile.menu.notifications': 'அறிவிப்புகள்',
    'profile.menu.settings': 'அமைப்புகள்',
    'profile.menu.help': 'உதவி',
    'profile.settings.title': 'சுயவிவர அமைப்புகள்',
    'profile.settings.switchLanguage': 'ஆப் மொழியை மாற்று',
    'profile.settings.saveChanges': 'சேமி',
    'profile.settings.logout': 'வெளியேறு',
    'profile.trips.title': 'என் பயணங்கள்',
    'profile.favorites.title': 'என் விருப்பங்கள்',
    'profile.conciergeNotes': 'Concierge குறிப்புகள்',
  },
};

export function createMainAppTranslator(language: MobileLanguage) {
  const dictionary = localized[language] || {};
  return (key: MainAppTranslationKey) => dictionary[key] || en[key] || key;
}

export function getMainAppCopy(language: MobileLanguage) {
  const t = createMainAppTranslator(language);
  return { t };
}
