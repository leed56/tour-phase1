import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ImageBackground, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AIConciergeScreen } from './src/AIConciergeScreen';
import { LanguageSelectScreen, LoginPreviewScreen, OnboardingScreen, SplashScreen } from './src/IntroScreens';
import { ItineraryGeneratorPreview } from './src/ItineraryGeneratorPreview';
import { MapPreviewScreen } from './src/MapPreviewScreen';
import { MobileDetail } from './src/MobileDetail';
import { MobileFadeIn, MobilePressableScale } from './src/MobileAnimated';
import { MobileSkeletonList } from './src/MobileSkeleton';
import { POIScreen } from './src/POIScreen';
import { loadMobileFavorites, saveMobileFavorites } from './src/MobileStorage';
import { MobileFavorite, isSaved, toggleSaved } from './src/favorites';
import { getSafeImageUri } from './src/mobileImages';
import { loadFirebaseMobileInventory } from './src/mobileFirebaseContent';
import { MobileLanguage, MobileTranslationKey, createMobileTranslator, loadMobileLanguage, mobileLanguages, saveMobileLanguage } from './src/mobileI18n';
import { getFeedCopy } from './src/mobileScreenCopy';
import { getProfileCollectionText, getSavedCountLabel, getSavedGroupTitle } from './src/profileLabels';
import { getPublicMobileCards, getPublicMobilePOICards, type MobileCardItem } from './src/publicMobileAdapters';
import { loadSavedItineraries, type SavedItinerary } from './src/savedItineraries';
import { buildLuxuryRouteSuggestions } from './src/TravelRecommendation';
import { loadPreviewUser, mobileSignOut, subscribeMobileAuth, type MobileAuthUser } from './src/mobileFirebaseAuth';

type Stage = 'splash' | 'language' | 'onboarding' | 'login' | 'app';
type Screen = 'home' | 'destinations' | 'hotels' | 'packages' | 'vehicles' | 'pois' | 'itinerary' | 'feed' | 'map' | 'ai' | 'profile';
type ItemType = 'destination' | 'hotel' | 'package' | 'vehicle' | 'poi';
type Item = { id: string; type: ItemType; title: string; subtitle: string; rating: string; image: string; status?: 'draft' | 'published' | 'hidden'; featured?: boolean };
type T = (key: MobileTranslationKey) => string;

const heroImage = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop';
const beachImage = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop';
const hotelImage = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop';
const villaImage = 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=1200&auto=format&fit=crop';
const safariImage = 'https://images.unsplash.com/photo-1549366021-9f761d040a94?q=80&w=1200&auto=format&fit=crop';
const carImage = 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=1200&auto=format&fit=crop';

const items: Item[] = [
  { id: 'sigiriya', type: 'destination', title: 'Sigiriya Sky Palace', subtitle: 'Heritage · Private guide · Sunrise climb', rating: '4.9', image: heroImage, featured: true },
  { id: 'galle-fort', type: 'destination', title: 'Galle Fort Escape', subtitle: 'Boutique lanes · Ocean dining · Sunset walk', rating: '4.9', image: beachImage },
  { id: 'ella-hills', type: 'destination', title: 'Ella Hill Country', subtitle: 'Tea trails · Scenic train · Mountain villas', rating: '4.8', image: villaImage },
  { id: 'yala', type: 'destination', title: 'Yala Safari Edge', subtitle: 'Wildlife · Luxury camp · Private jeep', rating: '4.8', image: safariImage },
  { id: 'resort', type: 'hotel', title: 'Royal Coast Resort', subtitle: 'Bentota · Private pool villas · From $280', rating: '4.9', image: hotelImage, featured: true },
  { id: 'tea-bungalow', type: 'hotel', title: 'Ceylon Tea Bungalow', subtitle: 'Hatton · Butler service · From $420', rating: '5.0', image: villaImage },
  { id: 'fort-suite', type: 'hotel', title: 'Galle Fort Suite', subtitle: 'Heritage stay · Ocean view · From $240', rating: '4.8', image: beachImage },
  { id: 'safari-lodge', type: 'hotel', title: 'Yala Safari Lodge', subtitle: 'Luxury tented stay · From $310', rating: '4.8', image: safariImage },
  { id: 'royal7', type: 'package', title: '7-Day Royal Ceylon', subtitle: 'Colombo · Sigiriya · Kandy · Galle', rating: '4.9', image: heroImage, featured: true },
  { id: 'safari-coast', type: 'package', title: 'Wildlife & Coast Luxury', subtitle: 'Yala safari · South coast · Chauffeur', rating: '4.8', image: safariImage },
  { id: 'honeymoon', type: 'package', title: 'Honeymoon Island Luxe', subtitle: 'Beach villa · Spa · Private dining', rating: '4.9', image: beachImage },
  { id: 'family-comfort', type: 'package', title: 'Family Island Comfort', subtitle: 'Slow route · Halal-friendly · Private van', rating: '4.9', image: hotelImage },
  { id: 'alphard', type: 'vehicle', title: 'Toyota Alphard VIP', subtitle: 'Luxury van · 6 seats · Chauffeur', rating: '4.9', image: carImage, featured: true },
  { id: 'prado', type: 'vehicle', title: 'Land Cruiser Prado', subtitle: 'Premium SUV · Hill country comfort', rating: '4.8', image: carImage },
  { id: 'hiace', type: 'vehicle', title: 'Luxury HiAce Van', subtitle: 'Family groups · Airport pickup · Long tours', rating: '4.7', image: carImage },
];

function mergeRemoteCards(localCards: Item[], remoteCards: Item[]) {
  if (!remoteCards.length) return localCards;
  const remoteKeys = new Set(remoteCards.map((item) => `${item.type}:${item.id}`));
  const remainingLocal = localCards.filter((item) => !remoteKeys.has(`${item.type}:${item.id}`));
  return getPublicMobileCards([...remoteCards, ...remainingLocal]);
}

export default function App() {
  const [stage, setStage] = useState<Stage>('splash');
  const [language, setLanguage] = useState<MobileLanguage>('en');
  const t = useMemo(() => createMobileTranslator(language), [language]);
  const [slide, setSlide] = useState(0);
  const [screen, setScreen] = useState<Screen>('home');
  const [selected, setSelected] = useState<Item | null>(null);
  const [favorites, setFavorites] = useState<MobileFavorite[]>([]);
  const [remoteCards, setRemoteCards] = useState<Item[]>([]);
  const [remotePois, setRemotePois] = useState<MobileCardItem[]>([]);
  const [currentUser, setCurrentUser] = useState<MobileAuthUser | null>(null);
  const [favoritesOwnerKey, setFavoritesOwnerKey] = useState('device_guest');
  const favoritesLoaded = useRef(false);
  const publicCards = useMemo(() => mergeRemoteCards(getPublicMobileCards(items), remoteCards), [remoteCards]);

  useEffect(() => {
    let active = true;
    loadMobileLanguage().then((saved) => { if (active) setLanguage(saved); });
    return () => { active = false; };
  }, []);

  useEffect(() => subscribeMobileAuth(setCurrentUser), []);

  useEffect(() => {
    let active = true;
    loadFirebaseMobileInventory()
      .then((inventory) => {
        if (!active) return;
        const loadedCards = [...inventory.hotels, ...inventory.packages, ...inventory.vehicles]
          .filter((item) => item.title)
          .map((item) => ({ ...item, type: item.type as ItemType }));
        setRemoteCards(loadedCards as Item[]);
        setRemotePois(inventory.pois.filter((item) => item.title));
      })
      .catch((error) => console.warn('Using local Expo inventory fallback', error));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (stage !== 'splash') return;
    const timer = setTimeout(() => setStage('language'), 1300);
    return () => clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    const ownerKey = currentUser?.uid || 'device_guest';
    let active = true;
    favoritesLoaded.current = false;
    setFavoritesOwnerKey(ownerKey);
    loadMobileFavorites(ownerKey).then((saved) => {
      if (!active) return;
      setFavorites(saved);
      favoritesLoaded.current = true;
    });
    return () => { active = false; };
  }, [currentUser?.uid]);

  useEffect(() => {
    if (!favoritesLoaded.current) return;
    saveMobileFavorites(favorites, favoritesOwnerKey);
  }, [favorites, favoritesOwnerKey]);

  const applyLanguage = (nextLanguage: MobileLanguage, nextStage?: Stage) => {
    setLanguage(nextLanguage);
    saveMobileLanguage(nextLanguage).catch((error) => console.warn('Failed to save language', error));
    if (nextStage) setStage(nextStage);
  };

  const completeLogin = () => {
    loadPreviewUser().then((user) => { if (user) setCurrentUser(user); }).catch(() => undefined);
    setStage('app');
  };

  const logout = async () => {
    await mobileSignOut();
    setCurrentUser(null);
    setFavorites([]);
    setSelected(null);
    setScreen('home');
    setStage('login');
  };

  const save = (item: Item) => setFavorites((list) => toggleSaved(list, { id: item.id, title: item.title, type: item.type }));

  if (stage === 'splash') return <SplashScreen />;
  if (stage === 'language') return <LanguageSelectScreen selected={language} onChoose={(code) => applyLanguage(code, 'onboarding')} t={t} />;
  if (stage === 'onboarding') return <OnboardingScreen index={slide} language={language} onSkip={() => setStage('login')} onNext={() => slide >= 2 ? setStage('login') : setSlide(slide + 1)} t={t} />;
  if (stage === 'login') return <LoginPreviewScreen onContinue={completeLogin} t={t} />;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <View style={styles.app}>
        <ScrollView style={styles.scrollArea} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Header title={selected ? t('header.premiumDetail') : titleFor(screen, t)} />
          {selected ? (
            <MobileDetail item={selected} user={currentUser} saved={isSaved(favorites, selected.id)} onBack={() => setSelected(null)} onSave={() => save(selected)} />
          ) : screen === 'home' ? (
            <Home setScreen={setScreen} favorites={favorites} onOpen={setSelected} onSave={save} t={t} />
          ) : screen === 'pois' ? (
            <POIScreen favorites={favorites} onOpen={setSelected} onSave={save} t={t} extraPOIs={remotePois} />
          ) : screen === 'itinerary' ? (
            <ItineraryGeneratorPreview favorites={favorites} language={language} />
          ) : screen === 'feed' ? (
            <CrowdFeed language={language} />
          ) : screen === 'map' ? (
            <MapPreviewScreen language={language} favorites={favorites} extraPOIs={remotePois} onOpen={setSelected} onSave={save} />
          ) : screen === 'ai' ? (
            <AIConciergeScreen language={language} />
          ) : screen === 'profile' ? (
            <Profile favorites={favorites} language={language} user={currentUser} onLogout={logout} onLanguageChange={applyLanguage} t={t} />
          ) : (
            <CardList data={publicCards.filter((item) => item.type === typeFor(screen))} favorites={favorites} onOpen={setSelected} onSave={save} />
          )}
          {!selected && <View style={styles.bottomSafeSpacer} />}
        </ScrollView>
        {!selected && <Bottom active={screen} setScreen={setScreen} t={t} />}
      </View>
    </SafeAreaView>
  );
}

function titleFor(screen: Screen, t: T) {
  if (screen === 'home') return t('header.home');
  if (screen === 'destinations') return t('header.destinations');
  if (screen === 'hotels') return t('header.hotels');
  if (screen === 'packages') return t('header.packages');
  if (screen === 'vehicles') return t('header.vehicles');
  if (screen === 'pois') return t('header.pois');
  if (screen === 'itinerary') return t('header.itinerary');
  if (screen === 'feed') return t('header.feed');
  if (screen === 'map') return t('header.map');
  if (screen === 'ai') return t('header.ai');
  return t('header.profile');
}

function shortTitleFor(screen: Screen, t: T) {
  if (screen === 'destinations') return t('tab.explore');
  if (screen === 'packages') return t('tab.trips');
  if (screen === 'pois') return t('tab.pois');
  if (screen === 'profile') return t('tab.profile');
  if (screen === 'home') return t('tab.home');
  if (screen === 'hotels') return t('header.hotels');
  if (screen === 'vehicles') return t('header.vehicles');
  if (screen === 'itinerary') return t('header.itinerary');
  if (screen === 'feed') return t('header.feed');
  if (screen === 'map') return t('header.map');
  if (screen === 'ai') return t('header.ai');
  return t('tab.home');
}

function typeFor(screen: Screen): ItemType {
  if (screen === 'destinations') return 'destination';
  if (screen === 'hotels') return 'hotel';
  if (screen === 'packages') return 'package';
  return 'vehicle';
}

function Header({ title }: { title: string }) {
  return <View style={styles.header}><View style={{ flex: 1 }}><Text style={styles.kicker}>Ceylon Royal Travels</Text><Text style={styles.title}>{title}</Text></View><Text style={styles.logo}>🦁</Text></View>;
}

function Home({ setScreen, favorites, onOpen, onSave, t }: { setScreen: (screen: Screen) => void; favorites: MobileFavorite[]; onOpen: (item: Item) => void; onSave: (item: Item) => void; t: T }) {
  const tiles: Screen[] = ['destinations', 'hotels', 'packages', 'vehicles', 'pois', 'itinerary', 'feed', 'map', 'ai'];
  const route = useMemo(() => buildLuxuryRouteSuggestions(favorites)[0], [favorites]);
  const topPOIs = getPublicMobilePOICards(3) as Item[];
  return (
    <View>
      <ImageBackground source={{ uri: heroImage }} style={styles.hero} imageStyle={styles.heroImg}>
        <View style={styles.dark} />
        <View style={styles.heroText}>
          <Text style={styles.goldSmall}>{t('home.kicker')}</Text>
          <Text style={styles.heroTitle}>{t('home.title')}</Text>
          <Pressable onPress={() => setScreen('itinerary')} style={styles.goldBtn}><Text style={styles.goldBtnText}>{t('home.planTrip')}</Text></Pressable>
        </View>
      </ImageBackground>
      <View style={styles.grid}>{tiles.map((screen) => <MobilePressableScale key={screen} style={styles.tileWrap} onPress={() => setScreen(screen)}><View style={styles.tile}><Ionicons name={iconFor(screen)} size={26} color="#d4af37" /><Text style={styles.tileText}>{shortTitleFor(screen, t)}</Text></View></MobilePressableScale>)}</View>
      <SectionTitle title={t('home.recommendedRoute')} />
      <MobileFadeIn><MobilePressableScale style={styles.recommendCard} onPress={() => setScreen('itinerary')}><Text style={styles.recommendKicker}>AI Match</Text><Text style={styles.recommendTitle}>{route.title}</Text><Text style={styles.recommendText}>{route.subtitle}</Text><Text style={styles.recommendGold}>{route.matchingPOIs.length} {t('home.matchedPois')}</Text></MobilePressableScale></MobileFadeIn>
      <SectionTitle title={t('home.topPois')} action={t('home.seeAll')} onPress={() => setScreen('pois')} />
      <CardList data={topPOIs} favorites={favorites} onOpen={onOpen} onSave={onSave} compact />
    </View>
  );
}

function iconFor(screen: Screen): keyof typeof Ionicons.glyphMap {
  if (screen === 'hotels') return 'bed';
  if (screen === 'packages') return 'briefcase';
  if (screen === 'vehicles') return 'car-sport';
  if (screen === 'pois') return 'location';
  if (screen === 'itinerary') return 'git-branch';
  if (screen === 'feed') return 'radio';
  if (screen === 'map') return 'map';
  if (screen === 'ai') return 'chatbubbles';
  if (screen === 'profile') return 'person-circle';
  return 'compass';
}

function SectionTitle({ title, action, onPress }: { title: string; action?: string; onPress?: () => void }) {
  return <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>{title}</Text>{action && <Pressable onPress={onPress}><Text style={styles.sectionAction}>{action}</Text></Pressable>}</View>;
}

function CardList({ data, favorites, onOpen, onSave, compact = false }: { data: Item[]; favorites: MobileFavorite[]; onOpen: (item: Item) => void; onSave: (item: Item) => void; compact?: boolean }) {
  if (!data.length) return <MobileSkeletonList count={2} />;
  return <View style={styles.cards}>{data.map((item, index) => <MobileFadeIn key={item.id} delay={Math.min(index * 70, 420)}><MobilePressableScale style={styles.card} onPress={() => onOpen(item)}><ImageBackground source={{ uri: getSafeImageUri(item.image) }} style={[styles.cardImg, compact && styles.compactImg]} imageStyle={styles.cardImgRadius}><View style={styles.dark} /><Pressable style={styles.heart} onPress={() => onSave(item)}><Ionicons name="heart" size={18} color={isSaved(favorites, item.id) ? '#d4af37' : '#fff'} /></Pressable><View style={styles.rating}><Text style={styles.ratingText}>{item.rating} ★</Text></View></ImageBackground><View style={styles.cardBody}><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.cardSub}>{item.subtitle}</Text><Text style={styles.hint}>Tap to view premium detail</Text></View></MobilePressableScale></MobileFadeIn>)}</View>;
}

function Profile({ favorites, language, user, onLogout, onLanguageChange, t }: { favorites: MobileFavorite[]; language: MobileLanguage; user: MobileAuthUser | null; onLogout: () => void; onLanguageChange: (language: MobileLanguage) => void; t: T }) {
  const [savedItineraries, setSavedItineraries] = useState<SavedItinerary[]>([]);
  const [openItineraryId, setOpenItineraryId] = useState<string | null>(null);
  const counts = (['destination', 'hotel', 'package', 'vehicle', 'poi'] as ItemType[]).map((type) => ({ type, count: favorites.filter((item) => item.type === type).length }));
  const grouped = (type: ItemType) => favorites.filter((item) => item.type === type);

  useEffect(() => {
    let active = true;
    loadSavedItineraries().then((items) => { if (active) setSavedItineraries(items); });
    return () => { active = false; };
  }, []);

  return (
    <Panel icon="heart" title={t('profile.collectionTitle')} text={getProfileCollectionText(favorites.length + savedItineraries.length, t)}>
      <View style={styles.sessionBox}><Text style={styles.savedGroupTitle}>Account</Text><Text style={styles.savedMeta}>{user?.email || 'Guest preview user'}</Text><Text style={styles.savedType}>{user?.mode === 'firebase' ? 'Firebase session' : 'Preview session'}</Text><Pressable onPress={onLogout} style={styles.logoutButton}><Text style={styles.logoutText}>Logout</Text></Pressable></View>
      <View style={styles.summaryRow}>{counts.map((item) => <SummaryPill key={item.type} value={String(item.count)} label={getSavedCountLabel(item.type)} />)}<SummaryPill value={String(savedItineraries.length)} label="Trips" /></View>
      <Text style={styles.savedGroupTitle}>{t('profile.languageTitle')}</Text>
      <View style={styles.languageMiniGrid}>{mobileLanguages.map((item) => <Pressable key={item.code} onPress={() => onLanguageChange(item.code)} style={[styles.languageMini, item.code === language && styles.languageMiniActive]}><Text style={[styles.languageMiniText, item.code === language && styles.languageMiniTextActive]}>{item.nativeName}</Text></Pressable>)}</View>
      {savedItineraries.length > 0 && <View style={styles.savedGroup}><Text style={styles.savedGroupTitle}>Saved Itineraries</Text>{savedItineraries.slice(0, 5).map((item) => {
        const isOpen = openItineraryId === item.id;
        return <Pressable key={item.id} style={[styles.saved, isOpen && styles.savedOpen]} onPress={() => setOpenItineraryId(isOpen ? null : item.id)}><View style={styles.savedHeaderRow}><View style={{ flex: 1 }}><Text style={styles.savedTitle}>{item.title}</Text><Text style={styles.savedType}>{item.days.length} days · {item.style} · {item.source}</Text></View><Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color="#d4af37" /></View><Text style={styles.savedMeta}>{item.summary}</Text>{isOpen && <View style={styles.itineraryDetailBox}>{item.days.slice(0, 7).map((day, index) => <View key={`${item.id}-${index}`} style={styles.savedDayCard}><Text style={styles.savedDayKicker}>Day {day.day || index + 1}</Text><Text style={styles.savedDayTitle}>{day.title}</Text><Text style={styles.savedDayText}>{[day.morning, day.afternoon, day.evening].filter(Boolean).join(' · ')}</Text>{!!day.hotelSuggestion && <Text style={styles.savedDayGold}>{day.hotelSuggestion}</Text>}{!!day.chauffeurNote && <Text style={styles.savedDayText}>{day.chauffeurNote}</Text>}</View>)}{!!item.disclaimer && <Text style={styles.savedDisclaimer}>{item.disclaimer}</Text>}</View>}</Pressable>;
      })}</View>}
      {(['poi', 'hotel', 'package', 'vehicle', 'destination'] as ItemType[]).map((type) => grouped(type).length > 0 && <View key={type} style={styles.savedGroup}><Text style={styles.savedGroupTitle}>{getSavedGroupTitle(type, t)}</Text>{grouped(type).map((item) => <View key={item.id} style={styles.saved}><Text style={styles.savedTitle}>{item.title}</Text><Text style={styles.savedType}>{item.type}</Text></View>)}</View>)}
      {favorites.length === 0 && savedItineraries.length === 0 && <Text style={styles.emptySaved}>{t('profile.emptySaved')}</Text>}
    </Panel>
  );
}

function SummaryPill({ value, label }: { value: string; label: string }) {
  return <View style={styles.summaryPill}><Text style={styles.summaryPillValue}>{value}</Text><Text style={styles.summaryPillLabel}>{label}</Text></View>;
}

function Panel({ icon, title, text, children }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string; children?: ReactNode }) {
  return <View style={styles.panel}><Ionicons name={icon} size={32} color="#d4af37" /><Text style={styles.panelTitle}>{title}</Text><Text style={styles.panelText}>{text}</Text>{children}</View>;
}

function CrowdFeed({ language }: { language: MobileLanguage }) {
  const copy = getFeedCopy(language);
  return <Panel icon="radio" title={copy.title} text={copy.text}>{copy.posts.map((post, index) => <MobileFadeIn key={post} delay={Math.min(index * 80, 400)}><View style={styles.saved}><Text style={styles.savedTitle}>{post}</Text><Text style={styles.savedType}>LIVE TIP</Text></View></MobileFadeIn>)}</Panel>;
}

function Bottom({ active, setScreen, t }: { active: Screen; setScreen: (screen: Screen) => void; t: T }) {
  const nav: { screen: Screen; label: string }[] = [{ screen: 'home', label: t('tab.home') }, { screen: 'destinations', label: t('tab.explore') }, { screen: 'packages', label: t('tab.trips') }, { screen: 'pois', label: t('tab.pois') }, { screen: 'profile', label: t('tab.profile') }];
  return <View style={styles.tab}>{nav.map((item) => <Pressable key={item.screen} onPress={() => setScreen(item.screen)} style={styles.tabItem}><Ionicons name={iconFor(item.screen)} size={22} color={active === item.screen ? '#d4af37' : 'rgba(255,255,255,0.35)'} /><Text style={[styles.tabText, active === item.screen && styles.tabActive]}>{item.label}</Text></Pressable>)}</View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#000' }, app: { flex: 1, backgroundColor: '#080705' }, scrollArea: { flex: 1, marginBottom: 118 }, content: { padding: 22, paddingBottom: 70 }, header: { flexDirection: 'row', gap: 12 }, kicker: { color: '#d4af37', fontSize: 11, textTransform: 'uppercase', letterSpacing: 3, marginTop: 16 }, title: { color: '#fff', fontSize: 34, lineHeight: 40, fontWeight: '900', marginTop: 12, marginBottom: 22 }, logo: { fontSize: 24, marginTop: 18 }, hero: { height: 330, borderRadius: 34, overflow: 'hidden', marginBottom: 18 }, heroImg: { borderRadius: 34 }, dark: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.28)' }, heroText: { flex: 1, justifyContent: 'flex-end', padding: 22 }, goldSmall: { color: '#d4af37', fontSize: 12, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 2 }, heroTitle: { color: '#fff', fontSize: 32, lineHeight: 36, fontWeight: '900', marginTop: 8 }, goldBtn: { marginTop: 18, borderRadius: 18, backgroundColor: '#d4af37', paddingVertical: 14, alignItems: 'center' }, goldBtnText: { color: '#0b0905', fontWeight: '900' }, grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }, tileWrap: { width: '48%' }, tile: { minHeight: 128, borderRadius: 26, borderWidth: 1, borderColor: 'rgba(212,175,55,0.20)', backgroundColor: 'rgba(255,255,255,0.060)', padding: 16, justifyContent: 'space-between' }, tileText: { color: '#fff', fontSize: 14, lineHeight: 18, fontWeight: '900' }, sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 24, marginBottom: 12 }, sectionTitle: { color: '#fff', fontSize: 22, fontWeight: '900' }, sectionAction: { color: '#d4af37', fontSize: 12, fontWeight: '900' }, recommendCard: { borderRadius: 28, borderWidth: 1, borderColor: 'rgba(212,175,55,0.20)', backgroundColor: 'rgba(212,175,55,0.08)', padding: 18 }, recommendKicker: { color: '#d4af37', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '900' }, recommendTitle: { color: '#fff', fontSize: 23, fontWeight: '900', marginTop: 8 }, recommendText: { color: 'rgba(255,255,255,0.62)', fontSize: 13, lineHeight: 20, marginTop: 6 }, recommendGold: { color: '#d4af37', fontSize: 12, fontWeight: '900', marginTop: 10 }, cards: { gap: 20, paddingBottom: 70 }, card: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(255,255,255,0.055)', overflow: 'hidden' }, cardImg: { height: 230 }, compactImg: { height: 180 }, cardImgRadius: { borderTopLeftRadius: 30, borderTopRightRadius: 30 }, heart: { position: 'absolute', top: 14, left: 14, width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(0,0,0,0.62)', alignItems: 'center', justifyContent: 'center' }, rating: { position: 'absolute', top: 14, right: 14, borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.62)', paddingHorizontal: 10, paddingVertical: 6 }, ratingText: { color: '#fff', fontSize: 12, fontWeight: '700' }, cardBody: { padding: 18 }, cardTitle: { color: '#fff', fontSize: 24, fontWeight: '800' }, cardSub: { color: 'rgba(255,255,255,0.58)', fontSize: 13, lineHeight: 20, marginTop: 6 }, hint: { color: '#d4af37', fontSize: 12, fontWeight: '800', marginTop: 10 }, panel: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 22 }, panelTitle: { color: '#fff', fontSize: 28, fontWeight: '800', marginTop: 16 }, panelText: { color: 'rgba(255,255,255,0.62)', fontSize: 14, lineHeight: 22, marginTop: 10, marginBottom: 10 }, sessionBox: { marginTop: 12, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(212,175,55,0.07)', padding: 14 }, logoutButton: { marginTop: 12, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)', paddingVertical: 11, alignItems: 'center' }, logoutText: { color: '#fff', fontWeight: '900' }, saved: { marginTop: 12, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.06)', padding: 14 }, savedOpen: { borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(212,175,55,0.08)' }, savedHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 10 }, savedTitle: { color: '#fff', fontWeight: '800' }, savedType: { color: '#d4af37', fontSize: 11, marginTop: 4, textTransform: 'uppercase', fontWeight: '900' }, savedMeta: { color: 'rgba(255,255,255,0.50)', fontSize: 11, lineHeight: 17, marginTop: 6 }, itineraryDetailBox: { marginTop: 12, gap: 10 }, savedDayCard: { borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.20)', padding: 12 }, savedDayKicker: { color: '#d4af37', fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', fontWeight: '900' }, savedDayTitle: { color: '#fff', fontSize: 14, fontWeight: '900', marginTop: 5 }, savedDayText: { color: 'rgba(255,255,255,0.56)', fontSize: 11, lineHeight: 17, marginTop: 4 }, savedDayGold: { color: '#d4af37', fontSize: 11, lineHeight: 17, marginTop: 4, fontWeight: '800' }, savedDisclaimer: { color: 'rgba(255,255,255,0.45)', fontSize: 10, lineHeight: 15, marginTop: 4 }, savedGroup: { marginTop: 18 }, savedGroupTitle: { color: '#fff', fontSize: 15, fontWeight: '900', marginTop: 16, marginBottom: 8 }, emptySaved: { color: 'rgba(255,255,255,0.46)', fontSize: 13, lineHeight: 20, marginTop: 14 }, summaryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 }, summaryPill: { borderRadius: 16, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(255,255,255,0.045)', paddingHorizontal: 13, paddingVertical: 10, minWidth: 76 }, summaryPillValue: { color: '#fff', fontSize: 18, fontWeight: '900' }, summaryPillLabel: { color: '#d4af37', fontSize: 10, textTransform: 'uppercase', marginTop: 2, fontWeight: '900' }, languageMiniGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, languageMini: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', paddingHorizontal: 12, paddingVertical: 8 }, languageMiniActive: { backgroundColor: '#d4af37', borderColor: '#d4af37' }, languageMiniText: { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '800' }, languageMiniTextActive: { color: '#080705' }, tab: { position: 'absolute', left: 18, right: 18, bottom: 22, height: 74, borderRadius: 28, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(14,11,7,0.96)', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 5 }, tabItem: { alignItems: 'center', gap: 4, flex: 1 }, tabText: { color: 'rgba(255,255,255,0.35)', fontSize: 10, fontWeight: '800' }, tabActive: { color: '#d4af37' }, bottomSafeSpacer: { height: 20 },
});
