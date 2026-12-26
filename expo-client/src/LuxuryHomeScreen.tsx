import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, ImageBackground, ImageSourcePropType, NativeScrollEvent, NativeSyntheticEvent, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { REGIONAL_TOURS, type RegionalTour } from './regionalToursData';
import { loadMobileUser } from './AuthStorage';
import { royalHaptics } from './royalHaptics';
import { RoyalEditorialRail } from './components/RoyalEditorialRail';
import { RoyalInquirySheet } from './components/RoyalInquirySheet';
import { RoyalTripProgressCard } from './components/RoyalTripProgressCard';
import { homeEditorialPicks, type HomeEditorialPick } from './homeEditorialPicks';
import {
  createHomeTranslator,
  formatInquirySummary,
  getHeroSlides,
  getMemberHomeCopy as getLocalizedMemberCopy,
  getSeasonalHomeLabel as getLocalizedSeasonalLabel,
  localizeEditorialPicks,
} from './homeI18n';
import { loadSavedItineraries, type SavedItinerary } from './savedItineraries';
import { getSubscriptionStatus, type SubStatus } from './SubscriptionState';
import { MobilePressableScale } from './MobileAnimated';
import { RoyalAvatar } from './components/RoyalAvatar';
import { RoyalButton } from './components/RoyalButton';
import { RoyalCard } from './components/RoyalCard';
import { royalFonts } from './theme/royalFonts';
import { royalTheme } from './theme/royalTheme';
import { useAppSession } from './navigation/AppSessionContext';

type Screen = 'home' | 'destinations' | 'hotels' | 'packages' | 'vehicles' | 'pois' | 'itinerary' | 'feed' | 'map' | 'ai' | 'profile' | 'antiscam';
type Props = {
  setScreen: (screen: Screen) => void;
  onSearch: (query: string) => void;
  onOpenPoi?: (poiId: string) => void;
};

const heroSigiriya = require('../assets/home/hero-sigiriya.png');
const aiItinerary = require('../assets/home/ai-itinerary.png');
const crowdFeed = require('../assets/home/crowd-feed.png');
const vehicleRentals = require('../assets/home/vehicle-rentals.png');
const travelConcierge = require('../assets/home/travel-concierge.png');
const sigiriya = require('../assets/home/sigiriya.png');
const mirissa = require('../assets/home/mirissa.png');
const galle = require('../assets/home/galle.png');
const ella = require('../assets/home/ella.png');
const yala = require('../assets/pois/yala-national-park/cover.jpg');
const dambulla = require('../assets/pois/dambulla-cave-temple/cover.jpg');

const regionalCoverMap: Record<RegionalTour['coverKey'], ImageSourcePropType> = {
  mirissa,
  galle,
  sigiriya,
  ella,
  yala,
  dambulla,
};

const heroImages: ImageSourcePropType[] = [heroSigiriya, sigiriya, mirissa, aiItinerary];
const heroScreens: Screen[] = ['packages', 'destinations', 'destinations', 'ai'];

export function LuxuryHomeScreen({ setScreen, onSearch, onOpenPoi }: Props) {
  const { favorites, openProfileView, openRegionalTour, openPaywall, setSelectedRegion, language, tMain, textAlign } = useAppSession();
  const tHome = useMemo(() => createHomeTranslator(language), [language]);
  const heroSlides = useMemo(
    () => getHeroSlides(tHome).map((slide, index) => ({ ...slide, image: heroImages[index], screen: heroScreens[index] })),
    [tHome],
  );
  const editorialPicks = useMemo(() => localizeEditorialPicks(homeEditorialPicks, tHome), [tHome]);
  const [searchQuery, setSearchQuery] = useState('');
  const [userName, setUserName] = useState('Royal Traveler');
  const [subStatus, setSubStatus] = useState<SubStatus>('free');
  const [latestTrip, setLatestTrip] = useState<SavedItinerary | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);
  const { width, height } = useWindowDimensions();
  const memberCopy = getLocalizedMemberCopy(tHome, subStatus, userName);
  const seasonLabel = getLocalizedSeasonalLabel(tHome);

  useEffect(() => {
    loadMobileUser().then((user) => {
      if (user?.name) {
        setUserName(user.name);
      }
    });
    getSubscriptionStatus().then(setSubStatus);
    loadSavedItineraries().then((trips) => setLatestTrip(trips[0] ?? null));
  }, []);
  const pageWidth = Platform.OS === 'web' ? Math.min(446, Math.max(320, width)) : Math.max(320, width);
  const compact = height < 760;
  const horizontal = 16;
  const categoryGap = 8;
  const categoryWidth = Math.floor((pageWidth - horizontal * 2 - categoryGap * 5) / 6);
  const featureGap = 14;
  const featureWidth = Math.floor((pageWidth - horizontal * 2 - featureGap) / 2);
  const heroWidth = pageWidth - horizontal * 2;

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((current) => (current + 1) % heroSlides.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const handleEditorialPick = (pick: HomeEditorialPick) => {
    if (pick.poiId && onOpenPoi) {
      onOpenPoi(pick.poiId);
      return;
    }
    setScreen(pick.screen);
  };

  const openTripInquiry = () => {
    if (!latestTrip) return;
    setInquiryOpen(true);
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#000c0a', '#00352d', '#00110f']} style={StyleSheet.absoluteFill} />
      <View style={styles.ambientGlow} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, compact && styles.contentCompact, { paddingHorizontal: horizontal }]}> 
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <Text style={styles.logoMark}>♛</Text>
            <View>
              <Text style={styles.logoMain}>CEYLON</Text>
              <Text style={styles.logoSub}>ROYAL TRAVELS</Text>
              <Text style={styles.logoTiny}>SRI LANKA</Text>
            </View>
          </View>
          <View style={styles.headerIcons}>
            <Pressable onPress={() => openProfileView('favorites')}>
              <Badge name="heart-outline" count={favorites.length ? String(favorites.length) : undefined} />
            </Pressable>
            <Pressable onPress={() => openProfileView('notifications')}>
              <Badge name="notifications-outline" />
            </Pressable>
            <Pressable onPress={() => setScreen('profile')}>
              <RoyalAvatar name={userName} size={44} />
            </Pressable>
          </View>
        </View>

        <RoyalCard
          variant={subStatus === 'royal' ? 'gold' : 'emerald'}
          style={styles.memberCard}
          contentStyle={styles.memberContent}
          onPress={() => (subStatus === 'royal' ? setScreen('profile') : openPaywall())}
        >
          <View style={styles.memberCopy}>
            <Text style={styles.memberEyebrow}>{memberCopy.eyebrow}</Text>
            <Text style={styles.memberTitle}>{memberCopy.title}</Text>
            <Text style={styles.memberCta}>{memberCopy.cta} →</Text>
          </View>
          <View style={styles.memberIcon}>
            <Ionicons name={subStatus === 'royal' ? 'ribbon' : 'sparkles'} size={21} color={royalTheme.colors.goldSoft} />
          </View>
        </RoyalCard>

        {latestTrip ? (
          <RoyalTripProgressCard
            title={latestTrip.title}
            styleLabel={latestTrip.style}
            dayCount={latestTrip.days?.length || 0}
            onContinue={() => setScreen('itinerary')}
            onViewTrips={() => setScreen('profile')}
            onRequestQuote={openTripInquiry}
          />
        ) : null}

        <Text style={[styles.hello, { textAlign }]}>{tMain('home.hello')} {userName.split(' ')[0]} 👋</Text>
        <Text style={[styles.sub, { textAlign }]}>{tMain('home.sub')}</Text>

        <View style={styles.search}>
          <Ionicons name="search-outline" size={23} color={royalTheme.colors.text} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => onSearch(searchQuery)}
            returnKeyType="search"
            placeholder={tMain('home.searchPlaceholder')}
            placeholderTextColor={royalTheme.colors.textFaint}
            style={styles.searchInput}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Pressable onPress={() => onSearch(searchQuery)} hitSlop={8}>
            <Ionicons name="options-outline" size={22} color={royalTheme.colors.gold} />
          </Pressable>
        </View>

        <HeroCarousel
          slides={heroSlides}
          width={heroWidth}
          compact={compact}
          index={heroIndex}
          onIndexChange={setHeroIndex}
          onNavigate={setScreen}
        />

        <View style={styles.statsRow}>
          <RoyalStat value="24/7" label={tHome('home.stat.concierge')} />
          <RoyalStat value="12" label={tHome('home.stat.languages')} />
          <RoyalStat value="VIP" label={tHome('home.stat.routes')} />
        </View>

        <View style={[styles.categories, { gap: categoryGap }]}> 
          <Category width={categoryWidth} icon="mosque" label={tMain('home.category.destinations')} colors={['#045848', '#06382f']} onPress={() => setScreen('destinations')} />
          <Category width={categoryWidth} icon="office-building" label={tMain('home.category.hotels')} colors={['#9a7a2d', '#604817']} onPress={() => setScreen('hotels')} />
          <Category width={categoryWidth} icon="bag-suitcase-outline" label={tMain('home.category.packages')} colors={['#64267b', '#351041']} onPress={() => setScreen('packages')} />
          <Category width={categoryWidth} icon="car" label={tMain('home.category.vehicles')} colors={['#087a70', '#03493f']} onPress={() => setScreen('vehicles')} />
          <Category width={categoryWidth} icon="robot-excited-outline" label={tMain('home.category.ai')} colors={['#35402b', '#151f15']} onPress={() => setScreen('ai')} />
          <Category width={categoryWidth} icon="map-marker-outline" label={tMain('home.category.map')} colors={['#d56a12', '#873507']} onPress={() => setScreen('map')} />
        </View>

        <View style={styles.section}>
          <View>
            <Text style={styles.regionalKicker}>SRI LANKA CIRCUITS</Text>
            <Text style={styles.sectionTitle}>Regional Tours</Text>
          </View>
          <Pressable
            onPress={() => {
              setSelectedRegion('all');
              setScreen('packages');
            }}
            style={styles.viewAll}
          >
            <Text style={styles.viewAllText}>{tMain('home.viewAll')}</Text>
            <Ionicons name="chevron-forward" color={royalTheme.colors.gold} size={17} />
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.regionalList}>
          {REGIONAL_TOURS.map((tour) => (
            <MobilePressableScale
              key={tour.id}
              onPress={() => {
                royalHaptics.light();
                setSelectedRegion(tour.region);
                openRegionalTour(tour.id);
              }}
              style={styles.regionalCard}
            >
              <ImageBackground source={regionalCoverMap[tour.coverKey]} style={styles.regionalBg} imageStyle={styles.regionalImg}>
                <LinearGradient colors={['rgba(0,12,10,0.18)', 'rgba(0,18,15,0.88)']} style={StyleSheet.absoluteFill} />
                <View style={styles.regionalBadge}>
                  <Text style={styles.regionalBadgeText}>{tour.badge}</Text>
                </View>
                <View style={styles.regionalCopy}>
                  <Text style={styles.regionalTitle}>{tour.shortName}</Text>
                  <Text numberOfLines={2} style={styles.regionalRoute}>{tour.routeSummary}</Text>
                  <Text style={styles.regionalMeta}>{tour.duration} · {tour.poiIds.length} stops</Text>
                </View>
              </ImageBackground>
            </MobilePressableScale>
          ))}
        </ScrollView>

        <View style={[styles.grid, { gap: featureGap }]}> 
          <Feature width={featureWidth} title={tMain('home.feature.itinerary')} text={tHome('home.feature.itinerary.text')} image={aiItinerary} onPress={() => setScreen('itinerary')} />
          <Feature width={featureWidth} title={tMain('home.feature.crowd')} text={tHome('home.feature.crowd.text')} image={crowdFeed} onPress={() => setScreen('feed')} />
          <Feature width={featureWidth} title={tMain('home.feature.vehicles')} text={tHome('home.feature.vehicles.text')} image={vehicleRentals} onPress={() => setScreen('vehicles')} />
          <Feature width={featureWidth} title={tMain('home.feature.antiscam')} text={tHome('home.feature.antiscam.text')} image={travelConcierge} onPress={() => setScreen('antiscam')} />
        </View>

        <RoyalCard variant="emerald" style={styles.conciergeBanner} contentStyle={styles.conciergeContent} onPress={() => setScreen('ai')}>
          <View style={styles.conciergeIcon}><Ionicons name="chatbubbles" size={23} color={royalTheme.colors.goldSoft} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.conciergeTitle}>{tMain('home.conciergeTitle')}</Text>
            <Text style={styles.conciergeText}>{tMain('home.conciergeText')}</Text>
          </View>
          <Ionicons name="chevron-forward" color={royalTheme.colors.gold} size={22} />
        </RoyalCard>

        <RoyalEditorialRail
          picks={editorialPicks}
          seasonLabel={seasonLabel}
          headerKicker={tHome('home.editorial.kicker')}
          headerTitle={tHome('home.editorial.title')}
          onPick={handleEditorialPick}
        />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{tMain('home.popularDestinations')}</Text>
          <Pressable onPress={() => setScreen('destinations')} style={styles.viewAll}>
            <Text style={styles.viewAllText}>{tMain('home.viewAll')}</Text>
            <Ionicons name="chevron-forward" color={royalTheme.colors.gold} size={17} />
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.destList}>
          <Destination title="Sigiriya" location={tHome('home.dest.central')} rating="4.9" image={sigiriya} onPress={() => (onOpenPoi ? onOpenPoi('sigiriya-rock') : setScreen('destinations'))} />
          <Destination title="Mirissa" location={tHome('home.dest.southern')} rating="4.8" image={mirissa} onPress={() => (onOpenPoi ? onOpenPoi('mirissa-beach') : setScreen('destinations'))} />
          <Destination title="Galle" location={tHome('home.dest.southern')} rating="4.7" image={galle} onPress={() => (onOpenPoi ? onOpenPoi('galle-fort') : setScreen('destinations'))} />
          <Destination title="Ella" location={tHome('home.dest.uva')} rating="4.8" image={ella} onPress={() => (onOpenPoi ? onOpenPoi('ella-nine-arch') : setScreen('destinations'))} />
        </ScrollView>
      </ScrollView>

      <RoyalInquirySheet
        visible={inquiryOpen}
        title={latestTrip?.title || tHome('home.inquiry.fallbackTitle')}
        summary={
          latestTrip
            ? formatInquirySummary(tHome, latestTrip.style, latestTrip.days?.length || 0)
            : tHome('home.inquiry.fallbackSummary')
        }
        onClose={() => setInquiryOpen(false)}
      />
    </View>
  );
}

function Badge({ name, count }: { name: keyof typeof Ionicons.glyphMap; count?: string }) {
  return (
    <View style={styles.badgeWrap}>
      <Ionicons name={name} size={27} color="#fff" />
      {count ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count}</Text>
        </View>
      ) : null}
    </View>
  );
}

function RoyalStat({ value, label }: { value: string; label: string }) {
  return <RoyalCard style={styles.statCard} contentStyle={styles.statContent}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></RoyalCard>;
}

function HeroCarousel({
  slides,
  width,
  compact,
  index,
  onIndexChange,
  onNavigate,
}: {
  slides: { image: ImageSourcePropType; kicker: string; title: string; sub: string; cta: string; screen: Screen }[];
  width: number;
  compact: boolean;
  index: number;
  onIndexChange: (i: number) => void;
  onNavigate: (screen: Screen) => void;
}) {
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ x: width * index, animated: true });
  }, [index, width]);

  const onScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(event.nativeEvent.contentOffset.x / width);
    if (!Number.isNaN(next) && next !== index) onIndexChange(next);
  };

  return (
    <View>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        decelerationRate="fast"
        snapToInterval={width}
        style={{ width, borderRadius: 26 }}
      >
        {slides.map((item) => (
          <ImageBackground key={item.kicker} source={item.image} style={[styles.hero, compact && styles.heroCompact, { width }]} imageStyle={styles.heroImg}>
            <LinearGradient colors={['rgba(0,12,10,0.78)', 'rgba(0,28,22,0.28)', 'rgba(0,12,10,0.9)']} style={StyleSheet.absoluteFill} />
            <View style={styles.heroBody}>
              <Text style={styles.kicker}>{item.kicker}</Text>
              <Text style={[styles.heroTitle, compact && styles.heroTitleCompact]}>{item.title}</Text>
              <Text style={styles.heroSub}>{item.sub}</Text>
              <View style={styles.heroBottom}>
                <RoyalButton label={item.cta} icon="arrow-forward" onPress={() => onNavigate(item.screen)} style={styles.heroRoyalButton} />
              </View>
            </View>
          </ImageBackground>
        ))}
      </ScrollView>
      <View style={[styles.dots, styles.dotsBelow]}>
        {slides.map((dot, dotIndex) => (
          <Pressable key={`${dot.kicker}-dot`} onPress={() => onIndexChange(dotIndex)}>
            <View style={dotIndex === index ? styles.dotActive : styles.dot} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function Category({ icon, label, colors, onPress, width }: { icon: keyof typeof MaterialCommunityIcons.glyphMap; label: string; colors: [string, string]; onPress: () => void; width: number }) {
  return (
    <MobilePressableScale
      onPress={() => {
        royalHaptics.selection();
        onPress();
      }}
      style={[styles.catWrap, { width }]}
    >
      <LinearGradient colors={colors} style={[styles.catBox, { width, height: width }]}>
        <MaterialCommunityIcons name={icon} size={Math.max(22, Math.min(30, width * 0.44))} color="#fff" />
      </LinearGradient>
      <Text numberOfLines={2} style={styles.catText}>{label}</Text>
    </MobilePressableScale>
  );
}

function Feature({ title, text, image, onPress, width }: { title: string; text: string; image: ImageSourcePropType; onPress: () => void; width: number }) {
  return (
    <RoyalCard
      onPress={() => {
        royalHaptics.light();
        onPress();
      }}
      style={[styles.feature, { width }]}
      contentStyle={styles.featureContent}
    >
      <ImageBackground source={image} style={styles.featureBg} imageStyle={styles.featureImg}>
        <LinearGradient colors={['rgba(0,0,0,0.10)', 'rgba(0,0,0,0.78)']} style={StyleSheet.absoluteFill} />
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureText}>{text}</Text>
        <View style={styles.featureArrow}><Ionicons name="arrow-forward" color="#fff" size={18} /></View>
      </ImageBackground>
    </RoyalCard>
  );
}

function Destination({ title, location, rating, image, onPress }: { title: string; location: string; rating: string; image: ImageSourcePropType; onPress: () => void }) {
  return (
    <MobilePressableScale
      onPress={() => {
        royalHaptics.light();
        onPress();
      }}
      style={styles.dest}
    >
      <ImageBackground source={image} style={styles.destBg} imageStyle={styles.destImg}>
        <LinearGradient colors={['rgba(0,0,0,0.02)', 'rgba(0,0,0,0.72)']} style={StyleSheet.absoluteFill} />
        <View style={styles.rating}><Text style={styles.ratingText}>★ {rating}</Text></View>
        <View style={styles.destCopy}><Text style={styles.destTitle}>{title}</Text><Text style={styles.destLoc}>⌖  {location}</Text></View>
      </ImageBackground>
    </MobilePressableScale>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, marginHorizontal: 0, marginTop: 0 },
  ambientGlow: { position: 'absolute', top: 88, right: -92, width: 210, height: 210, borderRadius: 105, backgroundColor: 'rgba(244,183,68,0.10)' },
  content: { paddingTop: 30, paddingBottom: 178 },
  contentCompact: { paddingTop: 22, paddingBottom: 188 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  logoMark: { color: royalTheme.colors.gold, fontSize: 31, lineHeight: 33 },
  logoMain: { color: royalTheme.colors.goldSoft, fontFamily: royalFonts.display, fontSize: 25, letterSpacing: 1.1 },
  logoSub: { color: royalTheme.colors.goldSoft, fontSize: 10, letterSpacing: 1.5, fontFamily: royalFonts.uiExtraBold },
  logoTiny: { color: royalTheme.colors.goldSoft, fontSize: 7, letterSpacing: 2.8, textAlign: 'center', marginTop: 1, fontFamily: royalFonts.uiBold },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  badgeWrap: { position: 'relative' },
  badge: { position: 'absolute', right: -8, top: -8, width: 21, height: 21, borderRadius: 11, backgroundColor: royalTheme.colors.gold, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: royalTheme.colors.goldOnDark, fontSize: 11, fontFamily: royalFonts.uiBlack },
  memberCard: { marginBottom: 18, borderColor: 'rgba(244,183,68,0.28)' },
  memberContent: { padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  memberCopy: { flex: 1 },
  memberEyebrow: { color: royalTheme.colors.goldSoft, fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 1.4 },
  memberTitle: { color: 'rgba(255,255,255,0.86)', fontSize: 13, lineHeight: 18, fontFamily: royalFonts.uiExtraBold, marginTop: 3 },
  memberCta: { color: royalTheme.colors.gold, fontSize: 11, fontFamily: royalFonts.uiExtraBold, marginTop: 8 },
  memberIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(244,183,68,0.14)', alignItems: 'center', justifyContent: 'center' },
  hello: { color: royalTheme.colors.text, fontSize: 29, lineHeight: 35, fontFamily: royalFonts.display },
  sub: { color: 'rgba(255,255,255,0.78)', fontSize: 17, marginTop: 4, marginBottom: 18, fontFamily: royalFonts.ui },
  search: { height: 62, borderRadius: 20, borderWidth: 1, borderColor: royalTheme.colors.borderStrong, backgroundColor: 'rgba(3,56,47,0.57)', paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  searchInput: { color: royalTheme.colors.text, fontSize: 16, flex: 1, fontFamily: royalFonts.ui, padding: 0 },
  hero: { height: 252, borderRadius: 26, overflow: 'hidden', borderWidth: 1, borderColor: royalTheme.colors.goldDark, marginBottom: 14, ...royalTheme.shadow },
  heroCompact: { height: 226 },
  heroImg: { width: '100%', height: '100%', borderRadius: 26 },
  heroBody: { flex: 1, padding: 20, justifyContent: 'center' },
  kicker: { color: royalTheme.colors.goldSoft, fontSize: 12, fontFamily: royalFonts.uiBlack, letterSpacing: 1.8 },
  heroTitle: { color: royalTheme.colors.text, fontFamily: royalFonts.display, fontSize: 28, lineHeight: 35, marginTop: 9 },
  heroTitleCompact: { fontSize: 25, lineHeight: 31 },
  heroSub: { color: '#fff', fontSize: 15, lineHeight: 22, marginTop: 11 },
  heroBottom: { marginTop: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroRoyalButton: { width: 174 },
  dots: { flexDirection: 'row', gap: 7, alignItems: 'center' },
  dotsBelow: { justifyContent: 'center', marginTop: 10, marginBottom: 4 },
  dotActive: { width: 15, height: 8, borderRadius: 5, backgroundColor: royalTheme.colors.goldSoft },
  dot: { width: 8, height: 8, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.33)' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 22 },
  statCard: { flex: 1, borderRadius: 20 },
  statContent: { paddingVertical: 12, paddingHorizontal: 8, alignItems: 'center' },
  statValue: { color: royalTheme.colors.text, fontFamily: royalFonts.display, fontSize: 20 },
  statLabel: { color: royalTheme.colors.textFaint, fontSize: 10, fontFamily: royalFonts.uiExtraBold, textTransform: 'uppercase', marginTop: 3 },
  categories: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 },
  catWrap: { alignItems: 'center', flexShrink: 0 },
  catBox: { borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,194,71,0.55)', alignItems: 'center', justifyContent: 'center' },
  catText: { color: '#fff', fontSize: 11, lineHeight: 13, marginTop: 7, textAlign: 'center', fontFamily: royalFonts.uiBold },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  feature: { height: 158, borderRadius: 22, marginBottom: 14 },
  featureContent: { padding: 0, flex: 1 },
  featureBg: { flex: 1, padding: 15 },
  featureImg: { width: '100%', height: '100%', borderRadius: 22 },
  featureTitle: { color: royalTheme.colors.text, fontFamily: royalFonts.display, fontSize: 22, lineHeight: 27 },
  featureText: { color: '#fff', fontSize: 13, lineHeight: 18, marginTop: 6 },
  featureArrow: { position: 'absolute', left: 15, bottom: 15, width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.82)', alignItems: 'center', justifyContent: 'center' },
  conciergeBanner: { marginTop: 4, marginBottom: 16, borderColor: 'rgba(244,183,68,0.26)' },
  conciergeContent: { padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  conciergeIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(244,183,68,0.12)', alignItems: 'center', justifyContent: 'center' },
  conciergeTitle: { color: '#fff', fontSize: 16, fontFamily: royalFonts.uiBlack },
  conciergeText: { color: royalTheme.colors.textMuted, fontSize: 12, lineHeight: 17, marginTop: 3 },
  section: { marginTop: 12, marginBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { color: royalTheme.colors.text, fontFamily: royalFonts.display, fontSize: 24, lineHeight: 30 },
  viewAll: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  viewAllText: { color: royalTheme.colors.gold, fontSize: 15, fontFamily: royalFonts.uiExtraBold },
  destList: { gap: 12, paddingRight: 20 },
  dest: { width: 170, height: 178, borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)' },
  destBg: { flex: 1 },
  destImg: { width: '100%', height: '100%', borderRadius: 18 },
  rating: { position: 'absolute', right: 10, top: 10, backgroundColor: 'rgba(3,23,20,0.9)', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 5 },
  ratingText: { color: '#fff', fontSize: 13, fontFamily: royalFonts.uiBlack },
  destCopy: { position: 'absolute', left: 12, right: 10, bottom: 13 },
  destTitle: { color: '#fff', fontSize: 18, fontFamily: royalFonts.uiExtraBold },
  destLoc: { color: '#fff', fontSize: 12, marginTop: 5 },
  regionalKicker: { color: royalTheme.colors.goldSoft, fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 1.6, marginBottom: 2 },
  regionalList: { gap: 12, paddingRight: 20, marginBottom: 20 },
  regionalCard: { width: 232, height: 192, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: royalTheme.colors.borderStrong },
  regionalBg: { flex: 1 },
  regionalImg: { width: '100%', height: '100%', borderRadius: 20 },
  regionalBadge: { position: 'absolute', top: 12, left: 12, backgroundColor: 'rgba(0,18,15,0.84)', borderRadius: 999, borderWidth: 1, borderColor: royalTheme.colors.borderStrong, paddingHorizontal: 10, paddingVertical: 4 },
  regionalBadgeText: { color: royalTheme.colors.goldSoft, fontSize: 9, fontFamily: royalFonts.uiBlack, letterSpacing: 1 },
  regionalCopy: { position: 'absolute', left: 14, right: 14, bottom: 14 },
  regionalTitle: { color: '#fff', fontSize: 20, fontFamily: royalFonts.display },
  regionalRoute: { color: 'rgba(255,255,255,0.82)', fontSize: 11, lineHeight: 15, marginTop: 4, fontFamily: royalFonts.ui },
  regionalMeta: { color: royalTheme.colors.gold, fontSize: 11, fontFamily: royalFonts.uiExtraBold, marginTop: 6 },
});
