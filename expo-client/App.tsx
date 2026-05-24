import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ImageBackground, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LoginPreviewScreen, OnboardingScreen, SplashScreen } from './src/IntroScreens';
import { ItineraryPreview } from './src/ItineraryPreview';
import { MobileDetail } from './src/MobileDetail';
import { POIScreen } from './src/POIScreen';
import { loadMobileFavorites, saveMobileFavorites } from './src/MobileStorage';
import { MobileFavorite, isSaved, toggleSaved } from './src/favorites';

type Stage = 'splash' | 'onboarding' | 'login' | 'app';
type Screen = 'home' | 'destinations' | 'hotels' | 'packages' | 'vehicles' | 'pois' | 'itinerary' | 'feed' | 'map' | 'ai' | 'profile';
type ItemType = 'destination' | 'hotel' | 'package' | 'vehicle' | 'poi';
type Item = { id: string; type: ItemType; title: string; subtitle: string; rating: string; image: string };

const heroImage = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop';
const beachImage = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop';
const hotelImage = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop';
const villaImage = 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=1200&auto=format&fit=crop';
const safariImage = 'https://images.unsplash.com/photo-1549366021-9f761d040a94?q=80&w=1200&auto=format&fit=crop';
const carImage = 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=1200&auto=format&fit=crop';

const items: Item[] = [
  { id: 'sigiriya', type: 'destination', title: 'Sigiriya Sky Palace', subtitle: 'Heritage · Private guide · Sunrise climb', rating: '4.9', image: heroImage },
  { id: 'galle-fort', type: 'destination', title: 'Galle Fort Escape', subtitle: 'Boutique lanes · Ocean dining · Sunset walk', rating: '4.9', image: beachImage },
  { id: 'ella-hills', type: 'destination', title: 'Ella Hill Country', subtitle: 'Tea trails · Scenic train · Mountain villas', rating: '4.8', image: villaImage },
  { id: 'yala', type: 'destination', title: 'Yala Safari Edge', subtitle: 'Wildlife · Luxury camp · Private jeep', rating: '4.8', image: safariImage },
  { id: 'resort', type: 'hotel', title: 'Royal Coast Resort', subtitle: 'Bentota · Private pool villas · From $280', rating: '4.9', image: hotelImage },
  { id: 'tea-bungalow', type: 'hotel', title: 'Ceylon Tea Bungalow', subtitle: 'Hatton · Butler service · From $420', rating: '5.0', image: villaImage },
  { id: 'fort-suite', type: 'hotel', title: 'Galle Fort Suite', subtitle: 'Heritage stay · Ocean view · From $240', rating: '4.8', image: beachImage },
  { id: 'safari-lodge', type: 'hotel', title: 'Yala Safari Lodge', subtitle: 'Luxury tented stay · From $310', rating: '4.8', image: safariImage },
  { id: 'royal7', type: 'package', title: '7-Day Royal Ceylon', subtitle: 'Colombo · Sigiriya · Kandy · Galle', rating: '4.9', image: heroImage },
  { id: 'safari-coast', type: 'package', title: 'Wildlife & Coast Luxury', subtitle: 'Yala safari · South coast · Chauffeur', rating: '4.8', image: safariImage },
  { id: 'honeymoon', type: 'package', title: 'Honeymoon Island Luxe', subtitle: 'Beach villa · Spa · Private dining', rating: '4.9', image: beachImage },
  { id: 'family-comfort', type: 'package', title: 'Family Island Comfort', subtitle: 'Slow route · Halal-friendly · Private van', rating: '4.9', image: hotelImage },
  { id: 'alphard', type: 'vehicle', title: 'Toyota Alphard VIP', subtitle: 'Luxury van · 6 seats · Chauffeur', rating: '4.9', image: carImage },
  { id: 'prado', type: 'vehicle', title: 'Land Cruiser Prado', subtitle: 'Premium SUV · Hill country comfort', rating: '4.8', image: carImage },
  { id: 'hiace', type: 'vehicle', title: 'Luxury HiAce Van', subtitle: 'Family groups · Airport pickup · Long tours', rating: '4.7', image: carImage },
];

export default function App() {
  const [stage, setStage] = useState<Stage>('splash');
  const [slide, setSlide] = useState(0);
  const [screen, setScreen] = useState<Screen>('home');
  const [selected, setSelected] = useState<Item | null>(null);
  const [favorites, setFavorites] = useState<MobileFavorite[]>([]);
  const favoritesLoaded = useRef(false);

  useEffect(() => {
    if (stage !== 'splash') return;
    const timer = setTimeout(() => setStage('onboarding'), 1300);
    return () => clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    let active = true;
    loadMobileFavorites().then((saved) => {
      if (!active) return;
      setFavorites(saved);
      favoritesLoaded.current = true;
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!favoritesLoaded.current) return;
    saveMobileFavorites(favorites);
  }, [favorites]);

  const save = (item: Item) => setFavorites((list) => toggleSaved(list, { id: item.id, title: item.title, type: item.type }));

  if (stage === 'splash') return <SplashScreen />;
  if (stage === 'onboarding') return <OnboardingScreen index={slide} onSkip={() => setStage('login')} onNext={() => slide >= 2 ? setStage('login') : setSlide(slide + 1)} />;
  if (stage === 'login') return <LoginPreviewScreen onContinue={() => setStage('app')} />;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <View style={styles.app}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Header title={selected ? 'Premium Detail' : titleFor(screen)} />
          {selected ? (
            <MobileDetail item={selected} saved={isSaved(favorites, selected.id)} onBack={() => setSelected(null)} onSave={() => save(selected)} />
          ) : screen === 'home' ? (
            <Home setScreen={setScreen} />
          ) : screen === 'pois' ? (
            <POIScreen favorites={favorites} onOpen={setSelected} onSave={save} />
          ) : screen === 'itinerary' ? (
            <ItineraryPreview favorites={favorites} />
          ) : screen === 'feed' ? (
            <CrowdFeed />
          ) : screen === 'map' ? (
            <Panel icon="map" title="Luxury Route Map" text="Preview Colombo, Sigiriya, Kandy, Ella and Galle as a premium route." />
          ) : screen === 'ai' ? (
            <Panel icon="sparkles" title="AI Concierge" text="Ask for beach stays, chauffeur tours, halal routes, safari and hill-country plans." />
          ) : screen === 'profile' ? (
            <Profile favorites={favorites} />
          ) : (
            <CardList data={items.filter((item) => item.type === typeFor(screen))} favorites={favorites} onOpen={setSelected} onSave={save} />
          )}
        </ScrollView>
        {!selected && <Bottom active={screen} setScreen={setScreen} />}
      </View>
    </SafeAreaView>
  );
}

function titleFor(screen: Screen) {
  if (screen === 'home') return 'Plan your royal Sri Lanka journey';
  if (screen === 'destinations') return 'Luxury Destinations';
  if (screen === 'hotels') return 'Handpicked Hotels';
  if (screen === 'packages') return 'Curated Packages';
  if (screen === 'vehicles') return 'Private Chauffeur Fleet';
  if (screen === 'pois') return 'Premium POIs';
  if (screen === 'itinerary') return 'AI Itinerary';
  if (screen === 'feed') return 'Crowd Feed';
  if (screen === 'map') return 'Sri Lanka Journey Map';
  if (screen === 'ai') return 'AI Concierge';
  return 'Your Luxury Profile';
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

function Home({ setScreen }: { setScreen: (screen: Screen) => void }) {
  const tiles: Screen[] = ['destinations', 'hotels', 'packages', 'vehicles', 'pois', 'itinerary', 'feed', 'map', 'ai'];
  return <View><ImageBackground source={{ uri: heroImage }} style={styles.hero} imageStyle={styles.heroImg}><View style={styles.dark} /><View style={styles.heroText}><Text style={styles.goldSmall}>Sri Lanka luxury super app</Text><Text style={styles.heroTitle}>Private journeys, royal comfort</Text><Pressable onPress={() => setScreen('packages')} style={styles.goldBtn}><Text style={styles.goldBtnText}>Explore premium trips</Text></Pressable></View></ImageBackground><View style={styles.grid}>{tiles.map((screen) => <Pressable key={screen} style={styles.tile} onPress={() => setScreen(screen)}><Ionicons name={iconFor(screen)} color="#d4af37" size={27} /><Text style={styles.tileText}>{titleFor(screen).replace('Luxury ', '').replace('Handpicked ', '')}</Text></Pressable>)}</View></View>;
}

function iconFor(screen: Screen): keyof typeof Ionicons.glyphMap {
  if (screen === 'hotels') return 'bed';
  if (screen === 'packages') return 'briefcase';
  if (screen === 'vehicles') return 'car-sport';
  if (screen === 'pois') return 'location';
  if (screen === 'itinerary') return 'route';
  if (screen === 'feed') return 'radio';
  if (screen === 'map') return 'map';
  if (screen === 'ai') return 'chatbubbles';
  if (screen === 'profile') return 'heart';
  return 'compass';
}

function CardList({ data, favorites, onOpen, onSave }: { data: Item[]; favorites: MobileFavorite[]; onOpen: (item: Item) => void; onSave: (item: Item) => void }) {
  return <View style={styles.cards}>{data.map((item) => <Pressable key={item.id} style={styles.card} onPress={() => onOpen(item)}><ImageBackground source={{ uri: item.image }} style={styles.cardImg} imageStyle={styles.cardImgRadius}><View style={styles.dark} /><Pressable style={styles.heart} onPress={() => onSave(item)}><Ionicons name="heart" size={18} color={isSaved(favorites, item.id) ? '#d4af37' : '#fff'} /></Pressable><View style={styles.rating}><Text style={styles.ratingText}>{item.rating} ★</Text></View></ImageBackground><View style={styles.cardBody}><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.cardSub}>{item.subtitle}</Text><Text style={styles.hint}>Tap to view premium detail</Text></View></Pressable>)}</View>;
}

function Profile({ favorites }: { favorites: MobileFavorite[] }) {
  return <Panel icon="heart" title="Your Collection" text={`${favorites.length} saved luxury picks.`}>{favorites.map((item) => <View key={item.id} style={styles.saved}><Text style={styles.savedTitle}>{item.title}</Text><Text style={styles.savedType}>{item.type}</Text></View>)}</Panel>;
}

function Panel({ icon, title, text, children }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string; children?: ReactNode }) {
  return <View style={styles.panel}><Ionicons name={icon} size={32} color="#d4af37" /><Text style={styles.panelTitle}>{title}</Text><Text style={styles.panelText}>{text}</Text>{children}</View>;
}

function CrowdFeed() {
  const posts = ['Galle Fort sunset walk is calm today.', 'Ella Nine Arch Bridge is best before 9 AM.', 'Bentota beach weather is perfect for villa guests.'];
  return <Panel icon="radio" title="Luxury Crowd Feed" text="Live-style guest tips and destination updates. Real community feed can connect later.">{posts.map((post) => <View key={post} style={styles.saved}><Text style={styles.savedTitle}>{post}</Text><Text style={styles.savedType}>LIVE TIP</Text></View>)}</Panel>;
}

function Bottom({ active, setScreen }: { active: Screen; setScreen: (screen: Screen) => void }) {
  const nav: Screen[] = ['home', 'destinations', 'packages', 'pois', 'profile'];
  return <View style={styles.tab}>{nav.map((screen) => <Pressable key={screen} onPress={() => setScreen(screen)} style={styles.tabItem}><Ionicons name={iconFor(screen)} size={22} color={active === screen ? '#d4af37' : 'rgba(255,255,255,0.35)'} /><Text style={[styles.tabText, active === screen && styles.tabActive]}>{screen}</Text></Pressable>)}</View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#000' }, app: { flex: 1, backgroundColor: '#080705' }, content: { padding: 22, paddingBottom: 112 }, header: { flexDirection: 'row', gap: 12 }, kicker: { color: '#d4af37', fontSize: 11, textTransform: 'uppercase', letterSpacing: 3, marginTop: 16 }, title: { color: '#fff', fontSize: 34, lineHeight: 40, fontWeight: '900', marginTop: 12, marginBottom: 22 }, logo: { fontSize: 24, marginTop: 18 }, hero: { height: 330, borderRadius: 34, overflow: 'hidden', marginBottom: 18 }, heroImg: { borderRadius: 34 }, dark: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.28)' }, heroText: { flex: 1, justifyContent: 'flex-end', padding: 22 }, goldSmall: { color: '#d4af37', fontSize: 12, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 2 }, heroTitle: { color: '#fff', fontSize: 32, lineHeight: 36, fontWeight: '900', marginTop: 8 }, goldBtn: { marginTop: 18, borderRadius: 18, backgroundColor: '#d4af37', paddingVertical: 14, alignItems: 'center' }, goldBtnText: { color: '#0b0905', fontWeight: '900' }, grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }, tile: { width: '48%', minHeight: 116, borderRadius: 26, borderWidth: 1, borderColor: 'rgba(212,175,55,0.20)', backgroundColor: 'rgba(255,255,255,0.060)', padding: 18, justifyContent: 'space-between' }, tileText: { color: '#fff', fontSize: 15, fontWeight: '900' }, cards: { gap: 18 }, card: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(255,255,255,0.055)', overflow: 'hidden' }, cardImg: { height: 230 }, cardImgRadius: { borderTopLeftRadius: 30, borderTopRightRadius: 30 }, heart: { position: 'absolute', top: 14, left: 14, width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(0,0,0,0.62)', alignItems: 'center', justifyContent: 'center' }, rating: { position: 'absolute', top: 14, right: 14, borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.62)', paddingHorizontal: 10, paddingVertical: 6 }, ratingText: { color: '#fff', fontSize: 12, fontWeight: '700' }, cardBody: { padding: 18 }, cardTitle: { color: '#fff', fontSize: 24, fontWeight: '800' }, cardSub: { color: 'rgba(255,255,255,0.58)', fontSize: 13, lineHeight: 20, marginTop: 6 }, hint: { color: '#d4af37', fontSize: 12, fontWeight: '800', marginTop: 10 }, panel: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 22 }, panelTitle: { color: '#fff', fontSize: 28, fontWeight: '800', marginTop: 16 }, panelText: { color: 'rgba(255,255,255,0.62)', fontSize: 14, lineHeight: 22, marginTop: 10, marginBottom: 10 }, saved: { marginTop: 12, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.06)', padding: 14 }, savedTitle: { color: '#fff', fontWeight: '800' }, savedType: { color: '#d4af37', fontSize: 11, marginTop: 4, textTransform: 'uppercase', fontWeight: '900' }, tab: { position: 'absolute', left: 18, right: 18, bottom: 18, borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(8,7,5,0.96)', flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 12 }, tabItem: { alignItems: 'center', gap: 3, minWidth: 54 }, tabText: { color: 'rgba(255,255,255,0.35)', fontSize: 10, textTransform: 'capitalize' }, tabActive: { color: '#d4af37' }
});
