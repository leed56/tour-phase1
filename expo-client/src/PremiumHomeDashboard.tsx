import { PhotoCredits, photos } from './components/TravelPhotos';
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
import { getVerifiedPoiImages } from './VerifiedPoiImageRegistry';
import { localizeRegionalTour, REGIONAL_TOURS, type RegionalTour, type RegionalTourKey } from './regionalToursData';
import { royalFonts } from './theme/royalFonts';
import { royalHaptics } from './royalHaptics';
import { loadSavedItineraries, type SavedItinerary } from './savedItineraries';
import { useEffect } from 'react';
import { RoyalInquirySheet } from './components/RoyalInquirySheet';
import { formatInquirySummary } from './homeI18n';
import { royalTheme } from './theme/royalTheme';
import { designTokens } from './theme/designTokens';
import { getDashboardPhoto } from './dashboardPhotoAssets';
import { loadScopedTrips, type MyTrip } from './tripPlannerService';
import { getAuthenticatedCrowdUser } from './crowdFeedService';

export const homePalette = {
  paper: designTokens.color.canvas,
  surface: designTokens.color.surface,
  ink: designTokens.color.ivory,
  muted: designTokens.color.textMuted,
  line: designTokens.color.borderSubtle,
  brass: designTokens.color.gold,
  tint: designTokens.color.surfaceElevated,
};

const strongText = { fontFamily: royalFonts.uiBold };
const mediumText = { fontFamily: royalFonts.uiSemiBold };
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
const north = photos.nallur;
const east = photos.pasikuda;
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

type Screen = 'home' | 'destinations' | 'hotels' | 'packages' | 'vehicles' | 'pois' | 'itinerary' | 'feed' | 'map' | 'ai' | 'profile' | 'antiscam' | 'mytrip';
type Props = { setScreen: (screen: Screen) => void; onSearch: (query: string) => void; onOpenPoi?: (id: string) => void };

export function PremiumHomeDashboard({ setScreen, onSearch, onOpenPoi }: Props) {
  const { language, tMain, favorites, openProfileView, openRegionalTour, setSelectedRegion, openPaywall, subStatus, overlay } = useAppSession();
  const { width } = useWindowDimensions();
  const compactHeader = width < 375;
  const tablet = width >= 680;
  const tHome = useMemo(() => createHomeTranslator(language), [language]);
  const picks = useMemo(() => localizeEditorialPicks(homeEditorialPicks, tHome).filter(pick=>pick.screen!=='vehicles').map(pick => ({
    ...pick, image: pick.poiId ? alternatePhoto(pick.poiId, 2, pick.image) : pick.image,
  })), [tHome]);
  const [query, setQuery] = useState('');
  const [trip, setTrip] = useState<SavedItinerary | null>(null);
  const [activeMyTrip, setActiveMyTrip] = useState<MyTrip | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const searchRef = useRef<TextInput>(null);
  const words = copy[language] || { explore: 'Explore Sri Lanka', regions: 'Explore by region', tools: 'Travel tools', search: 'Search places or tours', names: regions.map(r => r.name) };
  useEffect(() => {
    if (overlay) return;
    loadSavedItineraries().then(items => setTrip(items[0] ?? null)).catch(() => undefined);
    const uid = getAuthenticatedCrowdUser()?.uid || 'guest';
    loadScopedTrips(uid).then(items => setActiveMyTrip(items[0] ?? null)).catch(() => undefined);
  }, [overlay]);
  const savedPlaces = favorites.filter(f=>f.type==='destination'||f.type==='poi');
  const recent = savedPlaces[0];
  const regionalInterest = activeMyTrip?.regions[0];
  const preferred = regionalInterest === 'Hill Country' ? 'hill-country' : regionalInterest === 'Northern Sri Lanka' ? 'northern' :
    regionalInterest === 'Eastern Coast' ? 'eastern' : regionalInterest === 'Southern Coast' ? 'southern' : null;
  const orderedRegions = preferred ? [...regions].sort((a,b)=>Number(b.key===preferred)-Number(a.key===preferred)) : regions;
  const openRegion = (key: RegionalTourKey) => {
    const tour = REGIONAL_TOURS.find(item => item.region === key);
    if (!tour) return;
    royalHaptics.light();
    setSelectedRegion(key);
    openRegionalTour(tour.id);
  };
  const tools: { label: string; icon: DashboardIconName; screen: Screen }[] = [
    { label: tMain('nav.map'), icon: 'map-outline', screen: 'map' },
    { label: tMain('home.feature.itinerary'), icon: 'calendar-outline', screen: 'itinerary' },
    { label: tMain('home.feature.vehicles'), icon: 'car-outline', screen: 'vehicles' },
    { label: tMain('home.feature.antiscam'), icon: 'shield-checkmark-outline', screen: 'antiscam' },
    { label: tMain('home.category.hotels'), icon: 'bed-outline', screen: 'hotels' },
    { label: tMain('home.category.packages'), icon: 'briefcase-outline', screen: 'packages' },
  ];
  const openPoi = (id: string) => onOpenPoi ? onOpenPoi(id) : setScreen('destinations');
  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={[styles.landscape, {minHeight: tablet ? 410 : compactHeader ? 286 : 330}]}>
          <Image source={hero} style={styles.heroImage} resizeMode="cover" />
          <LinearGradient colors={['#001714db','#00171412','#00171415','#041c18ee',homePalette.paper]} locations={[0,.28,.42,.91,1]} style={StyleSheet.absoluteFill}/>
          <View style={styles.header}>
            <View style={styles.brandLockup} accessible accessibilityLabel="Ceylon Royal Travels">
              <Image source={brandMark} fadeDuration={0} style={{width:compactHeader?32:41,height:compactHeader?32:41}} resizeMode="contain"/>
              <View style={styles.brand}>
                <Text style={[styles.brandName,compactHeader&&styles.compactBrandName]} numberOfLines={1}>Ceylon Royal</Text>
                <Text style={[styles.brandSub,compactHeader&&{fontSize:7,letterSpacing:1.45}]} numberOfLines={1}>{language==='fr'?'VOYAGES · SRI LANKA':'TRAVELS · SRI LANKA'}</Text>
              </View>
            </View>
            <View style={styles.headerActions}>
              <IconAction compact={compactHeader} icon="heart-outline" label="Favorites" onPress={() => openProfileView('favorites')} />
              <IconAction compact={compactHeader} icon="notifications-outline" label="Notifications" onPress={() => openProfileView('notifications')} />
              <IconAction compact={compactHeader} icon="person-circle-outline" label={tMain('nav.profile')} onPress={() => setScreen('profile')} />
            </View>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={tHome('home.hero.heritage.cta')} onPress={() => setScreen('destinations')}
            style={({pressed})=>[styles.heroCopy,pressed&&styles.pressed]}>
            <View style={{flex:1,gap:6}}>
              <View style={styles.heroBadge}>
                <Ionicons name="location-outline" color={royalTheme.colors.goldSoft} size={15}/>
                <Text style={styles.heroKicker}>SIGIRIYA · SRI LANKA</Text>
              </View>
              <Text style={[styles.heroTitle,{fontSize:tablet?54:compactHeader?31:36}]}>{words.explore}</Text>
            </View>
            <View style={styles.heroCta}><Ionicons name="arrow-forward" color="#10221b" size={22} style={{transform:[{rotate:'-40deg'}]}}/></View>
          </Pressable>
        </View>
        <View style={styles.search}>
          <Ionicons name="search-outline" color="#285047" size={21}/>
          <TextInput ref={searchRef} value={query} onChangeText={setQuery} onSubmitEditing={()=>onSearch(query)}
            placeholder={words.search} accessibilityLabel={words.search} placeholderTextColor="#49635d" returnKeyType="search"
            autoCapitalize="none" style={styles.searchInput}/>
          <Pressable accessibilityRole="button" accessibilityLabel={query.trim()?'Search':tMain('nav.map')} onPress={()=>query.trim()?onSearch(query):setScreen('map')} style={styles.searchAction}>
            <Ionicons name={query.trim()?'arrow-forward':'map-outline'} size={21} color="#17483a"/>
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={activeMyTrip ? `Continue My Trip: ${activeMyTrip.title}` : 'Build My Trip'}
          onPress={()=>{royalHaptics.light();setScreen('mytrip')}} style={({pressed})=>[styles.planner,pressed&&styles.pressed]}>
          <LinearGradient colors={['#17473b','#102f29']} start={{x:0,y:0}} end={{x:1,y:1}} style={StyleSheet.absoluteFill}/>
          <View style={styles.plannerSymbol}><Ionicons name={activeMyTrip?'calendar-outline':'trail-sign-outline'} size={23} color={royalTheme.colors.goldSoft}/></View>
          <View style={{flex:1,gap:4}}>
            {activeMyTrip && <Text style={styles.heroKicker}>{language==='fr'?'CONTINUER MON VOYAGE':'CONTINUE MY TRIP'}</Text>}
            <Text style={styles.plannerTitle} numberOfLines={2}>{activeMyTrip?.title || (language==='fr'?'Créer mon voyage':'Build My Trip')}</Text>
            <Text style={styles.plannerDetail}>{activeMyTrip ? activeMyTrip.days.length+(activeMyTrip.days.length===1?' day · ':' days · ')+activeMyTrip.travelers+(activeMyTrip.travelers===1?' traveler':' travelers') : language==='fr'?'Organisez vos étapes jour par jour':'Plan your stops, day by day'}</Text>
          </View>
          <Ionicons name={activeMyTrip?'arrow-forward':'add'} size={23} color={royalTheme.colors.goldSoft}/>
        </Pressable>
        {recent && <Pressable accessibilityRole="button" onPress={()=>openProfileView('favorites')} style={styles.savedRow}>
          <Ionicons name="heart" color="#f1c575" size={18}/>
          <Text style={[styles.rowLabel,{flex:1}]} numberOfLines={1}>{language==='fr'?'Favoris':'Saved'} · {recent.title}{savedPlaces.length>1?' +'+(savedPlaces.length-1):''}</Text>
          <Ionicons name="chevron-forward" color="#c2d4cf" size={18}/>
        </Pressable>}
        <View style={styles.sectionHead}>
          <Text style={styles.heading}>{words.regions}</Text>
          <Pressable accessibilityRole="button" onPress={() => { setSelectedRegion('all'); setScreen('packages'); }}>
            <Text style={styles.link}>{tMain('home.viewAll')} ›</Text>
          </Pressable>
        </View>
        <View style={styles.regionGrid}>
          {orderedRegions.map(region => { const index=regions.indexOf(region); return (
            <Pressable key={region.key} accessibilityRole="button" accessibilityLabel={words.names[index]}
              onPress={() => openRegion(region.key)} style={({ pressed }) => [styles.regionCard, tablet && styles.wideCard, pressed && styles.pressed]}>
              <PhotoCard source={region.image} fallbackIcon={region.icon} showIcon>
                {region.key===preferred && <Text style={styles.heroKicker}>{language==='fr'?'MON VOYAGE':'IN YOUR PLAN'}</Text>}
                <Text style={styles.regionName}>{words.names[index]}</Text>
                <Text style={styles.regionPlace}>{words.places?.[index] ?? region.place}</Text>
              </PhotoCard>
            </Pressable>
          )})}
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
              style={({ pressed }) => [styles.pickGridCard, tablet && styles.wideCard, pressed && styles.pressed]}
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
        <View style={{gap:10,flexDirection:'row',flexWrap:'wrap'}}>
          {[
            { name: 'Sigiriya', id: 'sigiriya-rock', area: tHome('home.dest.central'), image: alternatePhoto('sigiriya-rock', 1, sigiriya) },
            { name: 'Mirissa', id: 'mirissa-beach', area: tHome('home.dest.southern'), image: alternatePhoto('mirissa-beach', 1, mirissa) },
            { name: 'Galle', id: 'galle-fort', area: tHome('home.dest.southern'), image: alternatePhoto('galle-fort', 1, galle) },
            { name: 'Ella', id: 'ella-nine-arch', area: tHome('home.dest.uva'), image: alternatePhoto('ella-nine-arch', 1, ella) },
          ].map(place => (
            <Pressable key={place.id} accessibilityRole="button" accessibilityLabel={place.name}
              style={({pressed})=>[styles.destination, {flexBasis:tablet?'48%':'100%'},pressed&&styles.pressed]}
              onPress={()=>openPoi(place.id)}>
              <Image source={place.image} style={{width:68,height:62,borderRadius:15}}/>
              <View style={{flex:1,gap:5}}>
                <Text style={styles.regionName}>{place.name}</Text>
                <Text style={styles.regionPlace}>{place.area}</Text>
              </View>
              <Ionicons name={savedPlaces.some(p=>p.id===place.id)?'heart':'arrow-forward'} size={18} color="#edc573"/>
            </Pressable>
          ))}
        </View>
        <View style={styles.sectionHead}>
          <Text style={styles.heading}>{language === 'fr' ? 'Hôtels de luxe recommandés' : 'Luxury stays'}</Text>
          <Pressable onPress={() => setScreen('hotels')}><Text style={styles.link}>{tMain('home.viewAll')} ›</Text></Pressable>
        </View>
        <View style={{gap:10}}>
          {featuredAffiliateHotels().map(hotel => {
            const property = hotel.id==='heritance-kandalama';
            const image = property ? photos.kandalama : hotel.id==='cape-weligama' ? photos.weligama : undefined;
            return <Pressable key={hotel.id} accessibilityRole="link" accessibilityLabel={bookingCtaLabel(language)+' · '+hotel.name}
              onPress={()=>void openBookingAffiliateUrl(hotel.affiliateUrl)} style={({pressed})=>[styles.stay,pressed&&styles.pressed]}>
              {image ? <Image source={image} style={styles.stayImage} /> : <View style={styles.stayImage}><Ionicons name="business-outline" size={28} color="#efc880"/></View>}
              <View style={{flex:1,gap:5}}>
                <Text style={styles.hotelName}>{hotel.name}</Text>
                <Text style={styles.hotelMeta}>{hotel.city}{image&&!property?' · Area photo':''}</Text>
                <Text style={styles.link}>Booking.com ↗</Text>
              </View>
            </Pressable>
          })}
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
        <PhotoCredits/>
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
  const cardWidth = effectiveContainer >= 630 ? (effectiveContainer - TOUR_CARD_GAP) / 2 : Math.max(240, effectiveContainer - 26);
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
  const source = tour.region==='northern' ? north : tour.region==='eastern' ? east : croppedSource ?? photos[photoIndex]?.source;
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

// A small, locally drawn travel poster for regions whose cover relies on a network connection.
function RegionPoster({north}: {north: boolean}) {
  return <LinearGradient colors={north?['#744856','#edb583','#60443d']:['#29667b','#f3cf9d','#297a81']} locations={[0,.5,1]} style={StyleSheet.absoluteFill}>
    <View style={{position:'absolute',top:'21%',left:north?'20%':'50%',borderRadius:28,width:49,height:49,backgroundColor:'#ffe3a7'}}/>
    {north ? <View style={{position:'absolute',bottom:'38%',left:'27%',width:'46%',alignItems:'center'}}>
      <View style={{flexDirection:'row',gap:3}}>{[1,2,3,4,5].map(i=><View key={i} style={{width:4,height:7,borderRadius:3,backgroundColor:'#49302c'}}/>)}</View>
      {[30,37,44,51,58,66].map((width,i)=><View key={width} style={{width,height:9,borderTopWidth:3,borderColor:'#392724',backgroundColor:'#654031',flexDirection:'row',justifyContent:'space-evenly'}}>
        {Array.from({length:3+i},(_,j)=><View key={j} style={{width:3,height:5,borderTopLeftRadius:2,borderTopRightRadius:2,backgroundColor:'#342925'}}/>)}
      </View>)}
    </View> : <View style={{position:'absolute',bottom:'46%',left:'24%',alignItems:'center'}}>
      <View style={{width:0,height:0,borderStyle:'solid',borderBottomWidth:35,borderLeftWidth:24,borderLeftColor:'transparent',borderBottomColor:'#fce2ab'}}/>
      <View style={{marginTop:2,width:40,borderTopWidth:7,borderColor:'#283a37',borderBottomLeftRadius:12,borderBottomRightRadius:12}}/>
    </View>}
    <View style={{position:'absolute',top:north?'59%':'54%',bottom:0,left:0,right:0,backgroundColor:north?'#4e3428':'#206975'}}/>
    {[0,1,2].map(i=><View key={i} style={{position:'absolute',bottom:-65+i*12,width:'130%',height:106,borderRadius:90,opacity:.85,left:i===1?'-45%':'5%',backgroundColor:north?'#282622':'#125561',transform:[{rotate:i===1?'9deg':'-10deg'}]}}/>)}
    <LinearGradient colors={['transparent','#031b18e6']} locations={[.42,1]} style={StyleSheet.absoluteFill}/>
  </LinearGradient>
}

function PhotoCard({ source, fallbackIcon, showIcon, children }: { source: ImageSourcePropType; fallbackIcon: DashboardIconName; showIcon?: boolean; children: React.ReactNode }) {
  const [failed, setFailed] = useState(false);
  return <View style={styles.photo}>
    {failed || !source ? showIcon && (fallbackIcon==='business-outline' || fallbackIcon==='water-outline') ? <RegionPoster north={fallbackIcon==='business-outline'}/> : <View style={styles.photoFallback}><DashboardIcon name={fallbackIcon} color="#EAE4D5" size={34} /></View> :
      <>
        <Image source={source} onError={() => setFailed(true)} style={styles.photoImage} resizeMode="cover" />
        <LinearGradient colors={['rgba(0,18,15,0.02)', 'rgba(0,18,15,0.82)']} style={StyleSheet.absoluteFill} />
      </>}
    {showIcon && <View style={styles.regionIcon}><Ionicons name="arrow-forward" color="#FFF" size={16} style={{transform:[{rotate:'-40deg'}]}} /></View>}
    <View style={styles.photoCopy}>{children}</View>
  </View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: homePalette.paper },
  content: { paddingHorizontal: 18, paddingBottom: 30 },
  landscape: { marginHorizontal: -18, justifyContent:'space-between', backgroundColor:homePalette.surface },
  header: { paddingHorizontal: 16, paddingVertical: 14, alignItems:'center', flexDirection:'row', justifyContent:'space-between', gap:4 },
  brandLockup: { flex:1, flexDirection:'row', alignItems:'center', gap:8 },
  brand: { flex:1, alignItems:'flex-start' },
  brandName: { fontFamily:royalFonts.display, fontSize:23, color:'#fff7df' },
  compactBrandName: { fontSize:18 },
  brandSub: { fontFamily:royalFonts.uiSemiBold, fontSize:8, letterSpacing:2, marginTop:2, color:'#ffe0a2' },
  headerActions: { flexDirection:'row', gap:4 },
  iconAction: { width:40,height:40,borderRadius:20,backgroundColor:'#06231e85',alignItems:'center',justifyContent:'center' },
  compactAction: {width:35,height:36},
  heroImage: { ...StyleSheet.absoluteFillObject, width:'100%',height:'100%' },
  heroCopy: { paddingHorizontal:20, paddingTop:90,paddingBottom:48,flexDirection:'row',alignItems:'flex-end',gap:4 },
  heroBadge: { flexDirection:'row',alignItems:'center',gap:5 },
  heroKicker: { color:'#ffda92',fontFamily:royalFonts.uiBold,fontSize:10,letterSpacing:1.6 },
  heroTitle: { fontFamily:royalFonts.display,color:'#fffaf0',letterSpacing:-0.8 },
  heroCta: { width:44,height:44,borderRadius:22,alignItems:'center',justifyContent:'center',backgroundColor:royalTheme.colors.gold },
  search: { marginTop:-26, minHeight:54,borderRadius:17,backgroundColor:'#faf8ee',flexDirection:'row',alignItems:'center',paddingLeft:16,paddingRight:4,gap:10 },
  searchInput: { flex:1,minWidth:0,fontFamily:royalFonts.ui,fontSize:15,color:'#10352d',paddingVertical:12 },
  searchAction: { width:48,minHeight:46,alignItems:'center',justifyContent:'center' },
  planner: { marginTop:18,overflow:'hidden',borderRadius:18,paddingHorizontal:14,paddingVertical:16,gap:13,flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:'#295548' },
  plannerSymbol: {width:44,height:44,borderRadius:15,backgroundColor:'#ffffff12',alignItems:'center',justifyContent:'center'},
  plannerTitle:{color:homePalette.ink,fontFamily:royalFonts.uiBold,fontSize:16},
  plannerDetail:{color:'#bed6cc',fontFamily:royalFonts.ui,fontSize:12,lineHeight:17},
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 26, marginBottom: 12 },
  heading: { fontFamily: royalFonts.display, flexShrink: 1, fontSize: 24, lineHeight: 30, letterSpacing: 0.15, color: homePalette.ink },
  link: { color: homePalette.brass, fontFamily: royalFonts.uiSemiBold, fontSize: 13 },
  destination:{flexGrow:1,flexDirection:'row',gap:14,alignItems:'center',borderBottomWidth:1,borderBottomColor:'#25443c',paddingBottom:10,paddingRight:8},
  savedRow:{flexDirection:'row',gap:10,alignItems:'center',paddingVertical:12,minHeight:48,marginTop:4},
  stay:{backgroundColor:'#112f29',padding:9,borderRadius:18,flexDirection:'row',alignItems:'center',gap:14},
  stayImage:{width:92,height:82,borderRadius:12,backgroundColor:'#21463b',justifyContent:'center',alignItems:'center'},
  regionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  wideCard:{flexBasis:'22%',minHeight:204},
  regionCard: { flexBasis: '47%', flexGrow: 1, minHeight: 156, borderRadius: 17, overflow: 'hidden' },
  photo: { flex: 1, overflow: 'hidden', borderRadius: 17, backgroundColor: homePalette.surface, borderWidth: 1, borderColor: homePalette.line },
  photoImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  photoFallback: { ...StyleSheet.absoluteFillObject, backgroundColor: '#204437', alignItems: 'center', justifyContent: 'center' },
  regionIcon: { position: 'absolute', top: 9, right: 9, width: 27, height: 27, borderRadius: 14, backgroundColor: 'rgba(0,18,15,0.80)', alignItems: 'center', justifyContent: 'center' },
  photoCopy: { flex:1,justifyContent:'flex-end',paddingHorizontal:13,paddingBottom:14,paddingTop:60 },
  regionName: { ...mediumText, color: '#FFFFFF', fontSize: 17, lineHeight: 22 },
  regionPlace: { fontFamily: royalFonts.ui, color: '#D2DFD7', fontSize: 12, marginTop: 3 },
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
  railTitle: { ...mediumText, color: homePalette.ink, fontSize: 16, lineHeight: 21, minHeight: 22 },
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
