import { Ionicons } from '@expo/vector-icons';
import { DashboardIcon } from './components/DashboardIcon';
import type { DashboardIconName } from './components/dashboardIconTypes';
import { featuredAffiliateHotels } from './BookingAffiliateHotels';
import { bookingAffiliateDisclosure, bookingCtaLabel, openBookingAffiliateUrl } from './ProductionConfig';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useRef, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions, type ImageSourcePropType } from 'react-native';
import { useAppSession } from './navigation/AppSessionContext';
import { createHomeTranslator, localizeEditorialPicks, type HomeTranslator } from './homeI18n';
import { homeEditorialPicks } from './homeEditorialPicks';
import { getVerifiedPoiCoverImage, getVerifiedPoiImages } from './VerifiedPoiImageRegistry';
import { localizeRegionalTour, REGIONAL_TOURS, type RegionalTour, type RegionalTourKey } from './regionalToursData';
import { royalFonts } from './theme/royalFonts';
import { royalHaptics } from './royalHaptics';
import { loadSavedItineraries, type SavedItinerary } from './savedItineraries';
import { useEffect } from 'react';
import { RoyalInquirySheet } from './components/RoyalInquirySheet';
import { formatInquirySummary } from './homeI18n';
import { royalTheme } from './theme/royalTheme';
import { getDashboardPhoto } from './dashboardPhotoAssets';

export const homePalette = {
  paper: royalTheme.colors.background, surface: '#102822', ink: '#FFFFFF', muted: '#A9BDB5',
  line: '#284039', brass: royalTheme.colors.gold, tint: '#21382F',
};

const strongText = Platform.OS === 'web' ? { fontWeight: '700' as const } : { fontFamily: royalFonts.uiBold };
const mediumText = Platform.OS === 'web' ? { fontWeight: '600' as const } : { fontFamily: royalFonts.uiSemiBold };
const TOUR_CARD_WIDTH = 254;
const TOUR_CARD_GAP = 12;
const TOUR_PHOTO_HEIGHT = 116;

const hero = require('../assets/home/hero-sigiriya.png');
const mirissa = require('../assets/home/mirissa.png');
const sigiriya = require('../assets/home/sigiriya.png');
const galle = require('../assets/home/galle.png');
const ella = require('../assets/home/ella.png');
const concierge = require('../assets/home/travel-concierge.png');
const brandMark = require('../assets/brand/royal-mark.png');
const tourPhotoIds: Record<RegionalTourKey, string> = {
  southern: 'galle-fort', eastern: 'pasikuda-beach', northern: 'jaffna-fort',
  cultural: 'dambulla-cave-temple', 'hill-country': 'temple-tooth', wildlife: 'yala-national-park',
};
const alternatePhoto = (id: string, index: number, fallback: ImageSourcePropType) =>
  getDashboardPhoto(id, index) ?? getVerifiedPoiImages(id)[index]?.source ?? fallback;
const north = getVerifiedPoiCoverImage('nallur-temple')?.source;
const east = getVerifiedPoiCoverImage('pasikuda-beach')?.source;
const regions: { key: RegionalTourKey; name: string; place: string; image: ImageSourcePropType; icon: DashboardIconName }[] = [
  { key: 'southern', name: 'Southern', place: 'South coast', image: mirissa, icon: 'sunny-outline' },
  { key: 'northern', name: 'Northern', place: 'Jaffna', image: north || 0, icon: 'business-outline' },
  { key: 'eastern', name: 'Eastern', place: 'Pasikuda', image: east || 0, icon: 'water-outline' },
  { key: 'hill-country', name: 'Hill Country', place: 'Ella & tea trails', image: ella, icon: 'leaf-outline' },
];
const copy: Partial<Record<string, { explore: string; regions: string; tools: string; search: string; names: string[]; places?: string[] }>> = {
  si: { explore: 'ශ්‍රී ලංකාව ගවේෂණය කරන්න', regions: 'කලාප අනුව ගවේෂණය', tools: 'සංචාරක මෙවලම්', search: 'ස්ථාන හෝ සංචාර සොයන්න', names: ['දකුණ', 'උතුර', 'නැගෙනහිර', 'උඩරට'] },
  ta: { explore: 'இலங்கையை ஆராயுங்கள்', regions: 'பிராந்தியங்களை ஆராயுங்கள்', tools: 'பயணக் கருவிகள்', search: 'இடங்கள் அல்லது சுற்றுலாவைத் தேடுங்கள்', names: ['தெற்கு', 'வடக்கு', 'கிழக்கு', 'மலைநாடு'] },
  fr: { explore: 'Explorer le Sri Lanka', regions: 'Explorer par région', tools: 'Outils de voyage', search: 'Rechercher des lieux ou circuits', names: ['Sud', 'Nord', 'Est', 'Hautes terres'], places: ['Côte sud', 'Jaffna', 'Pasikuda', 'Ella et pays du thé'] },
  de: { explore: 'Sri Lanka entdecken', regions: 'Nach Region entdecken', tools: 'Reisewerkzeuge', search: 'Orte oder Touren suchen', names: ['Süden', 'Norden', 'Osten', 'Hochland'] },
  ar: { explore: 'اكتشف سريلانكا', regions: 'استكشف حسب المنطقة', tools: 'أدوات السفر', search: 'ابحث عن أماكن أو جولات', names: ['الجنوب', 'الشمال', 'الشرق', 'المرتفعات'] },
  zh: { explore: '探索斯里兰卡', regions: '按地区探索', tools: '旅行工具', search: '搜索景点或线路', names: ['南部海岸', '北部', '东部海岸', '中部高地'] },
  pl: { explore: 'Odkryj Sri Lankę', regions: 'Odkrywaj według regionu', tools: 'Narzędzia podróży', search: 'Szukaj miejsc lub wycieczek', names: ['Południe', 'Północ', 'Wschód', 'Wyżyny'] },
  hi: { explore: 'श्रीलंका की खोज करें', regions: 'क्षेत्र के अनुसार देखें', tools: 'यात्रा उपकरण', search: 'स्थान या टूर खोजें', names: ['दक्षिणी', 'उत्तरी', 'पूर्वी', 'पहाड़ी क्षेत्र'] },
  ja: { explore: 'スリランカを旅する', regions: 'エリアから探す', tools: 'トラベルツール', search: 'スポットやツアーを検索', names: ['南部', '北部', '東部', '高地'] },
  ru: { explore: 'Откройте Шри-Ланку', regions: 'Исследовать по регионам', tools: 'Инструменты путешествий', search: 'Поиск мест и туров', names: ['Юг', 'Север', 'Восток', 'Горы'] },
  ko: { explore: '스리랑카 탐험하기', regions: '지역별 탐험', tools: '여행 도구', search: '장소 또는 투어 검색', names: ['남부', '북부', '동부', '고원 지대'] },
};

type Screen = 'home' | 'destinations' | 'hotels' | 'packages' | 'vehicles' | 'pois' | 'itinerary' | 'feed' | 'map' | 'ai' | 'profile' | 'antiscam';
type Props = { setScreen: (screen: Screen) => void; onSearch: (query: string) => void; onOpenPoi?: (id: string) => void };

export function PremiumHomeDashboard({ setScreen, onSearch, onOpenPoi }: Props) {
  const { language, tMain, favorites, openProfileView, openRegionalTour, setSelectedRegion, openPaywall, subStatus } = useAppSession();
  const { width } = useWindowDimensions();
  const compactHeader = width <= 380;
  const tHome = useMemo(() => createHomeTranslator(language), [language]);
  const picks = useMemo(() => localizeEditorialPicks(homeEditorialPicks, tHome).map(pick => ({
    ...pick, image: pick.poiId ? alternatePhoto(pick.poiId, 2, pick.image) : pick.image,
  })), [tHome]);
  const [query, setQuery] = useState('');
  const [trip, setTrip] = useState<SavedItinerary | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const searchRef = useRef<TextInput>(null);
  const words = copy[language] || { explore: 'Explore Sri Lanka', regions: 'Explore by region', tools: 'Travel tools', search: 'Search places or tours', names: regions.map(r => r.name) };
  useEffect(() => { loadSavedItineraries().then(items => setTrip(items[0] ?? null)).catch(() => undefined); }, []);
  const openRegion = (key: RegionalTourKey) => {
    const tour = REGIONAL_TOURS.find(item => item.region === key);
    if (!tour) return;
    royalHaptics.light();
    setSelectedRegion(key);
    openRegionalTour(tour.id);
  };
  const tools: { label: string; icon: DashboardIconName; screen: Screen }[] = [
    { label: tMain('home.feature.itinerary'), icon: 'calendar-outline', screen: 'itinerary' },
    { label: tMain('home.feature.vehicles'), icon: 'car-outline', screen: 'vehicles' },
    { label: tMain('home.feature.antiscam'), icon: 'shield-checkmark-outline', screen: 'antiscam' },
    { label: tMain('home.category.hotels'), icon: 'bed-outline', screen: 'hotels' },
    { label: tMain('home.category.packages'), icon: 'briefcase-outline', screen: 'packages' },
    { label: tMain('nav.map'), icon: 'map-outline', screen: 'map' },
  ];
  const openPoi = (id: string) => onOpenPoi ? onOpenPoi(id) : setScreen('destinations');
  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={[styles.brandLockup, compactHeader && styles.compactBrandLockup]} accessible accessibilityLabel="Ceylon Royal Travels, Sri Lanka">
            <LinearGradient
              colors={['#F8D58A', '#C9963B', '#8C6420']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.brandMarkRing, compactHeader && styles.compactBrandMarkRing]}
            >
              <View style={[styles.brandMark, compactHeader && styles.compactBrandMark]}>
                <Image source={brandMark} resizeMode="contain" style={styles.brandMarkImage} accessible={false} />
              </View>
            </LinearGradient>
            <View style={styles.brand}>
              <Text style={[styles.brandName, compactHeader && styles.compactBrandName]} numberOfLines={1}>Ceylon Royal</Text>
              <Text style={styles.brandSub} numberOfLines={1}>{language === 'fr' ? 'VOYAGES · SRI LANKA' : 'TRAVELS · SRI LANKA'}</Text>
            </View>
          </View>
          <View style={[styles.headerActions, compactHeader && styles.compactActions]}>
            <IconAction compact={compactHeader} icon="heart-outline" label="Favorites" onPress={() => openProfileView('favorites')} />
            <IconAction compact={compactHeader} icon="notifications-outline" label="Notifications" onPress={() => openProfileView('notifications')} />
            <IconAction compact={compactHeader} icon="person-circle-outline" label={tMain('nav.profile')} onPress={() => setScreen('profile')} />
          </View>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={tHome('home.hero.heritage.cta')} onPress={() => setScreen('destinations')}
          style={({ pressed }) => [styles.hero, pressed && styles.pressed]}>
            <Image source={hero} style={styles.heroImage} resizeMode="cover" />
            <LinearGradient colors={['rgba(0,18,15,0.04)', 'rgba(0,18,15,0.22)', 'rgba(0,18,15,0.88)']} locations={[0, 0.44, 1]} style={StyleSheet.absoluteFill} />
            <View style={styles.heroCopy}>
              <View style={styles.heroBadge}>
                <DashboardIcon name="sunny-outline" color={homePalette.brass} size={14} />
                <Text style={styles.heroKicker}>{tHome('home.hero.heritage.kicker')}</Text>
              </View>
              <Text style={styles.heroTitle}>{words.explore}</Text>
              <Text style={styles.heroSubtitle}>{tHome('home.hero.heritage.title').replace(/\n/g, ' ')}</Text>
              <LinearGradient
                colors={['#F8D687', '#E5AE44', '#CC9128']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.heroCta}
              >
                <Text style={styles.heroCtaText}>{tHome('home.hero.heritage.cta')}</Text>
                <DashboardIcon name="arrow-forward-outline" color={royalTheme.colors.goldOnDark} size={16} />
              </LinearGradient>
            </View>
        </Pressable>
        <View style={styles.search}>
          <DashboardIcon name="search-outline" color={homePalette.ink} size={22} />
          <TextInput ref={searchRef} value={query} onChangeText={setQuery} onSubmitEditing={() => onSearch(query)}
            placeholder={words.search} placeholderTextColor={homePalette.muted} returnKeyType="search"
            autoCapitalize="none" style={styles.searchInput} />
          <Pressable accessibilityRole="button" accessibilityLabel="Search" onPress={() => query.trim() ? onSearch(query) : searchRef.current?.focus()} hitSlop={8}>
            <DashboardIcon name="arrow-forward-outline" color={homePalette.brass} size={21} />
          </Pressable>
        </View>
        <View style={styles.sectionHead}>
          <Text style={styles.heading}>{words.regions}</Text>
          <Pressable accessibilityRole="button" onPress={() => { setSelectedRegion('all'); setScreen('packages'); }}>
            <Text style={styles.link}>{tMain('home.viewAll')} ›</Text>
          </Pressable>
        </View>
        <View style={styles.regionGrid}>
          {regions.map((region, index) => (
            <Pressable key={region.key} accessibilityRole="button" accessibilityLabel={words.names[index]}
              onPress={() => openRegion(region.key)} style={({ pressed }) => [styles.regionCard, pressed && styles.pressed]}>
              <PhotoCard source={region.image} fallbackIcon={region.icon} showIcon>
                <Text style={styles.regionName}>{words.names[index]}</Text>
                <Text style={styles.regionPlace}>{words.places?.[index] ?? region.place}</Text>
              </PhotoCard>
            </Pressable>
          ))}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={tMain('home.conciergeTitle')} onPress={() => setScreen('ai')}
          style={({ pressed }) => [styles.concierge, pressed && styles.pressed]}>
          <LinearGradient colors={['#174536', '#0B2A21']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          <Image source={concierge} style={styles.conciergeImage} resizeMode="cover" />
          <LinearGradient colors={['#174536', '#174536', 'rgba(23,69,54,0.45)', 'rgba(23,69,54,0)']} locations={[0, 0.56, 0.70, 0.86]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.conciergeFade} />
          <View style={styles.conciergeCopy}>
            <View style={styles.conciergeKickerRow}>
              <DashboardIcon name="ribbon-outline" color={homePalette.brass} size={15} />
              <Text style={styles.conciergeKicker}>{tHome('home.hero.ai.kicker')}</Text>
            </View>
            <Text style={styles.conciergeTitle}>{tMain('home.category.ai')}</Text>
            <Text style={styles.conciergeDescription}>{tMain('home.conciergeText')}</Text>
            <View style={styles.conciergeAction}>
              <Text style={styles.link}>{tHome('home.hero.ai.cta')}</Text>
              <DashboardIcon name="arrow-forward-outline" color={homePalette.brass} size={16} />
            </View>
          </View>
        </Pressable>
        <View style={styles.sectionHead}><Text style={styles.heading}>{tHome('home.regionalTours')}</Text>
          <Pressable onPress={() => { setSelectedRegion('all'); setScreen('packages'); }}><Text style={styles.link}>{tMain('home.viewAll')} ›</Text></Pressable>
        </View>
        <TourCarousel t={tHome} language={language} onOpen={tour => { setSelectedRegion(tour.region); openRegionalTour(tour.id); }} />
        {trip && <View style={styles.listRow}>
          <Pressable style={styles.tripAction} onPress={() => setScreen('itinerary')}>
            <DashboardIcon name="briefcase-outline" color={homePalette.brass} size={23} />
            <Text style={styles.rowLabel} numberOfLines={2}>{tHome('home.trip.continue')} · {trip.title}</Text>
          </Pressable>
          <Pressable accessibilityLabel={tHome('home.trip.myTrips')} onPress={() => setScreen('profile')} hitSlop={6}>
            <DashboardIcon name="folder-open-outline" color={homePalette.brass} size={22} />
          </Pressable>
          <Pressable accessibilityLabel="Request quote" onPress={() => setInquiryOpen(true)} hitSlop={6}>
            <DashboardIcon name="chatbubble-outline" color={homePalette.brass} size={22} />
          </Pressable>
        </View>}
        <View style={styles.sectionHead}><Text style={styles.heading}>{tHome('home.editorial.title')}</Text></View>
        <View style={styles.regionGrid}>
          {picks.map(pick => (
            <Pressable key={pick.id} accessibilityRole="button" accessibilityLabel={pick.title}
              style={({ pressed }) => [styles.pickGridCard, pressed && styles.pressed]}
              onPress={() => pick.poiId ? openPoi(pick.poiId) : setScreen(pick.screen)}>
              <PhotoCard source={pick.image} fallbackIcon="image-outline">
                <Text style={styles.regionName} numberOfLines={2}>{pick.title}</Text>
                <Text style={styles.regionPlace} numberOfLines={1}>{pick.tag}</Text>
              </PhotoCard>
            </Pressable>
          ))}
        </View>
        <View style={styles.sectionHead}>
          <Text style={styles.heading}>{tMain('home.popularDestinations')}</Text>
          <Pressable onPress={() => setScreen('destinations')}><Text style={styles.link}>{tMain('home.viewAll')} ›</Text></Pressable>
        </View>
        <View style={styles.regionGrid}>
          {[
            { name: 'Sigiriya', id: 'sigiriya-rock', area: tHome('home.dest.central'), image: alternatePhoto('sigiriya-rock', 1, sigiriya) },
            { name: 'Mirissa', id: 'mirissa-beach', area: tHome('home.dest.southern'), image: alternatePhoto('mirissa-beach', 1, mirissa) },
            { name: 'Galle', id: 'galle-fort', area: tHome('home.dest.southern'), image: alternatePhoto('galle-fort', 1, galle) },
            { name: 'Ella', id: 'ella-nine-arch', area: tHome('home.dest.uva'), image: alternatePhoto('ella-nine-arch', 1, ella) },
          ].map(place => (
            <Pressable key={place.id} accessibilityRole="button" accessibilityLabel={place.name}
              style={({ pressed }) => [styles.regionCard, pressed && styles.pressed]}
              onPress={() => openPoi(place.id)}>
              <PhotoCard source={place.image} fallbackIcon="image-outline">
                <Text style={styles.regionName}>{place.name}</Text>
                <Text style={styles.regionPlace}>{place.area}</Text>
              </PhotoCard>
            </Pressable>
          ))}
        </View>
        <View style={styles.sectionHead}>
          <Text style={styles.heading}>{language === 'fr' ? 'Hôtels de luxe recommandés' : 'Luxury stays'}</Text>
          <Pressable onPress={() => setScreen('hotels')}><Text style={styles.link}>{tMain('home.viewAll')} ›</Text></Pressable>
        </View>
        <View style={styles.hotelList}>
          {featuredAffiliateHotels().map((hotel) => (
            <View key={hotel.id} style={styles.hotelCard}>
              <View style={styles.hotelCardTop}>
                <View style={styles.hotelCardIcon}><DashboardIcon name="bed-outline" color={homePalette.brass} size={19} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.hotelName} numberOfLines={1}>{hotel.name}</Text>
                  <Text style={styles.hotelMeta}>{hotel.city} · ★ {hotel.rating.toFixed(1)}</Text>
                </View>
              </View>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`${bookingCtaLabel(language)} - ${hotel.name}`}
                onPress={() => void openBookingAffiliateUrl(hotel.affiliateUrl)}
                style={({ pressed }) => [styles.hotelCtaBtn, pressed && styles.pressed]}
              >
                <Text style={styles.hotelCtaText}>{bookingCtaLabel(language)}</Text>
                <Ionicons name="open-outline" size={14} color={homePalette.brass} />
              </Pressable>
            </View>
          ))}
          <Text style={styles.affiliateNote}>{bookingAffiliateDisclosure(language)}</Text>
        </View>
        <View style={styles.sectionHead}><Text style={styles.heading}>{words.tools}</Text></View>
        <View style={styles.tools}>
          {tools.map(tool => (
            <Pressable key={tool.screen} accessibilityRole="button" onPress={() => setScreen(tool.screen)}
              style={({ pressed }) => [styles.tool, pressed && styles.pressed]}>
              <View style={styles.toolIcon}><DashboardIcon name={tool.icon} color={homePalette.brass} size={21} /></View>
              <Text style={styles.toolLabel}>{tool.label}</Text>
              {width > 360 && <DashboardIcon name="chevron-forward-outline" color={homePalette.muted} size={14} />}
            </Pressable>
          ))}
        </View>
        <Pressable accessibilityRole="button" onPress={() => subStatus === 'royal' ? setScreen('profile') : openPaywall()}
          style={({ pressed }) => [styles.membership, pressed && styles.pressed]}>
          <View style={styles.memberIcon}><DashboardIcon name="ribbon-outline" color={homePalette.brass} size={25} /></View>
          <View style={styles.memberCopy}>
            <Text style={styles.conciergeKicker}>{subStatus === 'royal' ? tHome('home.member.royal.eyebrow') : tHome('home.member.free.eyebrow')}</Text>
            <Text style={styles.memberTitle}>{subStatus === 'royal' ? tHome('home.member.royal.cta') : tHome('home.member.free.cta')}</Text>
            <Text style={styles.memberDescription}>{subStatus === 'royal' ? tHome('home.member.royal.benefits') : tHome('home.member.free.benefits')}</Text>
          </View>
          <DashboardIcon name="chevron-forward-outline" color={homePalette.brass} size={20} />
        </Pressable>
      </ScrollView>
      {trip && <RoyalInquirySheet visible={inquiryOpen} title={trip.title}
        summary={formatInquirySummary(tHome, trip.style, trip.days?.length || 0)}
        onClose={() => setInquiryOpen(false)} />}
    </View>
  );
}

function IconAction({ icon, label, onPress, compact }: { icon: DashboardIconName; label: string; onPress: () => void; compact?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={4} style={[styles.iconAction, compact && styles.compactAction]}>
    <DashboardIcon name={icon} color={homePalette.ink} size={compact ? 20 : 23} />
  </Pressable>;
}

function TourCarousel({ t, language, onOpen }: { t: HomeTranslator; language: string; onOpen: (tour: RegionalTour) => void }) {
  const railRef = useRef<ScrollView>(null);
  const { width } = useWindowDimensions();
  const [railWidth, setRailWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const effectiveContainer = railWidth || Math.min(430, Math.max(300, width - 36));
  const cardWidth = Math.max(260, effectiveContainer - 24);
  const interval = cardWidth + TOUR_CARD_GAP;
  const localizedTours = useMemo(() => REGIONAL_TOURS.map(tour => localizeRegionalTour(tour, language)), [language]);
  const goTo = (next: number) => {
    const bounded = Math.max(0, Math.min(localizedTours.length - 1, next));
    setIndex(bounded);
    railRef.current?.scrollTo({ x: bounded * interval, animated: true });
  };
  return <View>
    <ScrollView ref={railRef} horizontal showsHorizontalScrollIndicator={false}
      onLayout={event => setRailWidth(event.nativeEvent.layout.width)}
      contentContainerStyle={[styles.rail, { paddingRight: Math.max(12, effectiveContainer - cardWidth) }]}
      snapToInterval={interval} decelerationRate="fast" scrollEventThrottle={16}
      onScroll={event => {
        const next = Math.max(0, Math.min(localizedTours.length - 1, Math.round(Math.abs(event.nativeEvent.contentOffset.x) / interval)));
        setIndex(previous => previous === next ? previous : next);
      }}>
      {localizedTours.map(tour => <TourCard key={tour.id} tour={tour} width={cardWidth} onPress={() => onOpen(tour)} />)}
    </ScrollView>
    <View style={styles.dotsRow}>
      {localizedTours.map((tour, dotIndex) => (
        <Pressable key={tour.id} accessibilityRole="button" accessibilityState={{ selected: dotIndex === index }}
          style={styles.dotTarget} onPress={() => goTo(dotIndex)} accessibilityLabel={t('home.tours.position', { current: dotIndex + 1, total: localizedTours.length })}>
          <View style={[styles.carouselDot, dotIndex === index && styles.carouselDotActive]} />
        </Pressable>
      ))}
    </View>
  </View>;
}

function TourCard({ tour, width, onPress }: { tour: RegionalTour; width: number; onPress: () => void }) {
  const photos = getVerifiedPoiImages(tourPhotoIds[tour.region]);
  const [photoIndex, setPhotoIndex] = useState(0);
  const croppedSource = getDashboardPhoto(tourPhotoIds[tour.region], photoIndex);
  const source = croppedSource ?? photos[photoIndex]?.source;
  // Dashboard photo derivatives are 478 × 332 pixels.
  const imageHeight = croppedSource ? Math.max(TOUR_PHOTO_HEIGHT, (width - 2) * 332 / 478) : 0;
  const focalY = tour.region === 'wildlife' ? 0.10 : tour.region === 'southern' ? 0.15 : 0.42;
  return <Pressable accessibilityRole="button" accessibilityLabel={`${tour.title}, ${tour.duration}`}
    onPress={onPress} style={({ pressed }) => [styles.tourCard, { width }, pressed && styles.pressed]}>
    <View style={styles.tourPhoto}>
      {source ? <Image source={source} resizeMode="cover" onError={() => setPhotoIndex(index => index + 1)}
        style={imageHeight ? [styles.tourImage, { height: imageHeight, top: -(imageHeight - TOUR_PHOTO_HEIGHT) * focalY }] : styles.photoImage} /> :
        <View style={styles.photoFallback}><DashboardIcon name="compass-outline" color={homePalette.brass} size={32} /></View>}
      <LinearGradient colors={['rgba(0,18,15,0.35)', 'rgba(0,18,15,0)', 'rgba(0,18,15,0.25)']} style={StyleSheet.absoluteFill} />
      <View style={styles.durationBadge}>
        <DashboardIcon name="calendar-outline" color={homePalette.brass} size={13} />
        <Text style={styles.durationText}>{tour.duration}</Text>
      </View>
    </View>
    <View style={styles.tourCopy}>
      <Text style={styles.railTitle} numberOfLines={2}>{tour.title}</Text>
      <View style={styles.tourRouteRow}>
        <Text style={styles.railRoute} numberOfLines={2}>{tour.routeSummary}</Text>
        <View style={styles.tourArrow}><DashboardIcon name="arrow-forward-outline" color={homePalette.brass} size={17} /></View>
      </View>
    </View>
  </Pressable>;
}

function PhotoCard({ source, fallbackIcon, showIcon, children }: { source: ImageSourcePropType; fallbackIcon: DashboardIconName; showIcon?: boolean; children: React.ReactNode }) {
  const [failed, setFailed] = useState(false);
  return <View style={styles.photo}>
    {failed || !source ? <View style={styles.photoFallback}><DashboardIcon name={fallbackIcon} color="#EAE4D5" size={34} /></View> :
      <>
        <Image source={source} onError={() => setFailed(true)} style={styles.photoImage} resizeMode="cover" />
        <LinearGradient colors={['rgba(0,18,15,0.02)', 'rgba(0,18,15,0.82)']} style={StyleSheet.absoluteFill} />
      </>}
    {showIcon && <View style={styles.regionIcon}><DashboardIcon name={fallbackIcon} color={homePalette.brass} size={17} /></View>}
    <View style={styles.photoCopy}>{children}</View>
  </View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: homePalette.paper },
  content: { paddingHorizontal: 18, paddingTop: 13, paddingBottom: 112 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 17 },
  brandLockup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  compactBrandLockup: { gap: 7 },
  brandMarkRing: {
    width: 46,
    height: 46,
    borderRadius: 23,
    padding: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#F4B744',
    shadowOpacity: 0.28,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
  },
  compactBrandMarkRing: { width: 38, height: 38, borderRadius: 19 },
  brandMark: { width: '100%', height: '100%', borderRadius: 22, backgroundColor: '#0E241E', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  compactBrandMark: { borderRadius: 18 },
  brandMarkImage: { width: '88%', height: '88%' },
  brand: { alignItems: 'flex-start' },
  brandName: { fontFamily: royalFonts.displayRegular, fontSize: 23, lineHeight: 27, letterSpacing: 0.4, color: '#F8D58A' },
  compactBrandName: { fontSize: 18, lineHeight: 22 },
  brandSub: { fontFamily: royalFonts.uiSemiBold, fontSize: 8.5, lineHeight: 11, letterSpacing: 2.2, marginTop: 2, color: '#CFA958' },
  headerActions: { flexDirection: 'row', gap: 7 },
  compactActions: { gap: 5 },
  iconAction: { width: 39, height: 39, borderRadius: 20, backgroundColor: homePalette.surface, borderWidth: 1, borderColor: 'rgba(248, 213, 138, 0.22)', alignItems: 'center', justifyContent: 'center' },
  compactAction: { width: 34, height: 34, borderRadius: 17 },
  hero: { height: 252, borderRadius: 24, overflow: 'hidden', justifyContent: 'flex-end', borderWidth: 1, borderColor: 'rgba(248, 213, 138, 0.34)', backgroundColor: homePalette.surface },
  heroImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  heroCopy: { padding: 18, alignItems: 'flex-start' },
  heroBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(248, 213, 138, 0.42)', backgroundColor: 'rgba(0,18,15,0.72)', marginBottom: 8 },
  heroKicker: { color: '#F8D58A', fontFamily: royalFonts.uiSemiBold, fontSize: 10, letterSpacing: 1.5 },
  heroTitle: { fontFamily: royalFonts.display, color: '#FFFFFF', fontSize: 32, lineHeight: 38, letterSpacing: 0.2 },
  heroSubtitle: { color: '#D6E2DC', fontFamily: royalFonts.ui, fontSize: 14, marginTop: 3 },
  heroCta: { marginTop: 14, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 15, paddingVertical: 9, shadowColor: '#F4B744', shadowOpacity: 0.24, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } },
  heroCtaText: { fontFamily: royalFonts.uiBold, fontSize: 12.5, letterSpacing: 0.2, color: royalTheme.colors.goldOnDark },
  search: { marginTop: 14, minHeight: 52, borderWidth: 1, borderColor: homePalette.line, borderRadius: 16, backgroundColor: homePalette.surface, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, gap: 10 },
  searchInput: { flex: 1, fontFamily: royalFonts.ui, fontSize: 15, color: homePalette.ink, paddingVertical: 10 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 26, marginBottom: 12 },
  heading: { fontFamily: royalFonts.display, flexShrink: 1, fontSize: 22, lineHeight: 28, letterSpacing: 0.15, color: homePalette.ink },
  link: { color: homePalette.brass, fontFamily: royalFonts.uiSemiBold, fontSize: 13 },
  regionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  regionCard: { flexBasis: '47%', flexGrow: 1, height: 142, borderRadius: 17, overflow: 'hidden' },
  photo: { flex: 1, overflow: 'hidden', borderRadius: 17, backgroundColor: homePalette.surface, borderWidth: 1, borderColor: homePalette.line },
  photoImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  photoFallback: { ...StyleSheet.absoluteFillObject, backgroundColor: '#204437', alignItems: 'center', justifyContent: 'center' },
  regionIcon: { position: 'absolute', top: 9, right: 9, width: 27, height: 27, borderRadius: 14, backgroundColor: 'rgba(0,18,15,0.80)', alignItems: 'center', justifyContent: 'center' },
  photoCopy: { position: 'absolute', left: 12, right: 10, bottom: 12 },
  regionName: { ...mediumText, color: '#FFFFFF', fontSize: 17, lineHeight: 22 },
  regionPlace: { fontFamily: royalFonts.ui, color: '#D2DFD7', fontSize: 11, marginTop: 2 },
  pressed: { opacity: 0.8 },
  rail: { gap: TOUR_CARD_GAP, paddingRight: 4 },
  concierge: { marginTop: 22, minHeight: 154, borderRadius: 21, borderWidth: 1, borderColor: '#736033', overflow: 'hidden', backgroundColor: '#12392C', justifyContent: 'center' },
  conciergeImage: { position: 'absolute', right: 0, top: 0, width: '42%', height: '100%' },
  conciergeFade: { ...StyleSheet.absoluteFillObject },
  conciergeCopy: { width: '62%', paddingVertical: 16, paddingLeft: 16, gap: 5 },
  conciergeKickerRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  conciergeKicker: { color: homePalette.brass, fontFamily: royalFonts.uiSemiBold, fontSize: 10, letterSpacing: 1.1 },
  conciergeTitle: { ...mediumText, color: '#FFFFFF', fontSize: 21, lineHeight: 26 },
  conciergeDescription: { color: '#C1D4C9', fontFamily: royalFonts.ui, fontSize: 12, lineHeight: 17 },
  conciergeAction: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  tourCard: { width: TOUR_CARD_WIDTH, borderRadius: 19, borderWidth: 1, borderColor: homePalette.line, backgroundColor: homePalette.surface, overflow: 'hidden' },
  tourPhoto: { height: TOUR_PHOTO_HEIGHT, overflow: 'hidden', backgroundColor: '#204437' },
  tourImage: { position: 'absolute', left: 0, width: '100%' },
  durationBadge: { position: 'absolute', top: 9, left: 9, flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 5, backgroundColor: 'rgba(0,18,15,0.88)', borderWidth: 1, borderColor: '#7A6032' },
  durationText: { color: homePalette.brass, fontFamily: royalFonts.uiSemiBold, fontSize: 11 },
  tourCopy: { padding: 13, gap: 7 },
  railTitle: { ...mediumText, color: homePalette.ink, fontSize: 16, lineHeight: 21, minHeight: 42 },
  tourRouteRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  railRoute: { flex: 1, color: homePalette.muted, fontFamily: royalFonts.ui, fontSize: 12, lineHeight: 17, minHeight: 34 },
  tourArrow: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#243B2D', alignItems: 'center', justifyContent: 'center' },
  carouselControls: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 10 },
  carouselHint: { flex: 1, flexShrink: 1, color: homePalette.muted, fontFamily: royalFonts.ui, fontSize: 12 },
  carouselCount: { color: homePalette.brass, fontFamily: royalFonts.uiSemiBold, fontSize: 11, letterSpacing: 0.5 },
  carouselButtons: { flexDirection: 'row', gap: 6 },
  carouselButton: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: '#5B5134', backgroundColor: homePalette.surface, alignItems: 'center', justifyContent: 'center' },
  carouselButtonDisabled: { opacity: 0.4 },
  reverseIcon: { transform: [{ rotate: '180deg' }] },
  tools: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  tool: { flexBasis: '47%', flexGrow: 1, minHeight: 58, borderRadius: 15, borderWidth: 1, borderColor: homePalette.line, backgroundColor: homePalette.surface, flexDirection: 'row', alignItems: 'center', padding: 10, gap: 8 },
  toolIcon: { width: 32, height: 32, borderRadius: 11, backgroundColor: '#233B2D', alignItems: 'center', justifyContent: 'center' },
  toolLabel: { flex: 1, color: homePalette.ink, fontFamily: royalFonts.uiSemiBold, fontSize: 13 },
  listRow: { marginTop: 12, paddingVertical: 14, paddingHorizontal: 3, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderColor: homePalette.line },
  tripAction: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowLabel: { flex: 1, color: homePalette.ink, fontFamily: royalFonts.uiSemiBold, fontSize: 15 },
  membership: { marginTop: 22, padding: 15, borderRadius: 19, borderWidth: 1, borderColor: '#725B32', backgroundColor: '#142C22', flexDirection: 'row', alignItems: 'center', gap: 11 },
  memberIcon: { width: 42, height: 42, borderRadius: 15, backgroundColor: '#303C29', alignItems: 'center', justifyContent: 'center' },
  memberCopy: { flex: 1, gap: 3 },
  memberTitle: { ...mediumText, color: '#FFFFFF', fontSize: 16 },
  memberDescription: { color: homePalette.muted, fontFamily: royalFonts.ui, fontSize: 12, lineHeight: 17 },
  pickGridCard: { flexBasis: '47%', flexGrow: 1, height: 152, borderRadius: 17, overflow: 'hidden' },
  dotsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  dotTarget: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  carouselDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.24)' },
  carouselDotActive: { width: 20, backgroundColor: homePalette.brass },
  pickCard: { width: 220, height: 160 },
  placeCard: { width: 176, height: 156 },
  hotelList: { gap: 10 },
  hotelCard: { borderRadius: 17, borderWidth: 1, borderColor: homePalette.line, backgroundColor: homePalette.surface, padding: 13, gap: 10 },
  hotelCardTop: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  hotelCardIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: '#233B2D', alignItems: 'center', justifyContent: 'center' },
  hotelName: { ...mediumText, color: homePalette.ink, fontSize: 15 },
  hotelMeta: { fontFamily: royalFonts.ui, color: homePalette.muted, fontSize: 12, marginTop: 2 },
  hotelCtaBtn: { minHeight: 40, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(248, 213, 138, 0.36)', backgroundColor: 'rgba(244, 183, 68, 0.10)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 12 },
  hotelCtaText: { color: homePalette.brass, fontFamily: royalFonts.uiSemiBold, fontSize: 12.5 },
  affiliateNote: { color: homePalette.muted, fontFamily: royalFonts.ui, fontSize: 11, lineHeight: 16, marginTop: 2 },
});
