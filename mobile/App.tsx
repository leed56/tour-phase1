import { useEffect, useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Screen = 'splash' | 'language' | 'onboarding' | 'home' | 'explore' | 'hotels' | 'packages' | 'vehicles' | 'feed' | 'profile' | 'chat' | 'itinerary' | 'map';
type Language = 'en' | 'si' | 'ta' | 'ar' | 'zh' | 'ru' | 'ja' | 'fr' | 'de' | 'it' | 'nl' | 'hi';

type CardItem = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  tag: string;
  rating?: string;
};

const gold = '#d4af37';
const bg = '#060504';
const card = '#12100d';

const languages: { code: Language; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'si', label: 'Sinhala', native: 'Sinhala' },
  { code: 'ta', label: 'Tamil', native: 'Tamil' },
  { code: 'ar', label: 'Arabic', native: 'Arabic' },
  { code: 'zh', label: 'Chinese', native: 'Chinese' },
  { code: 'ru', label: 'Russian', native: 'Russian' },
  { code: 'ja', label: 'Japanese', native: 'Japanese' },
  { code: 'fr', label: 'French', native: 'French' },
  { code: 'de', label: 'German', native: 'German' },
  { code: 'it', label: 'Italian', native: 'Italian' },
  { code: 'nl', label: 'Dutch', native: 'Dutch' },
  { code: 'hi', label: 'Hindi', native: 'Hindi' },
];

const destinations: CardItem[] = [
  { id: 'sigiriya', title: 'Sigiriya Rock Fortress', subtitle: 'Ancient royal citadel and sunrise climb', image: 'https://images.unsplash.com/photo-1588598198321-9735fd52455b?q=80&w=1200&auto=format&fit=crop', tag: 'Heritage', rating: '4.9' },
  { id: 'galle', title: 'Galle Fort', subtitle: 'Boutique heritage streets by the ocean', image: 'https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?q=80&w=1200&auto=format&fit=crop', tag: 'Coast', rating: '4.8' },
  { id: 'ella', title: 'Ella Tea Country', subtitle: 'Waterfalls, tea bungalows and scenic rail', image: 'https://images.unsplash.com/photo-1586611292717-f828b167408c?q=80&w=1200&auto=format&fit=crop', tag: 'Hill Country', rating: '4.8' },
];

const hotels: CardItem[] = [
  { id: 'kandalama', title: 'Heritance Kandalama', subtitle: 'Dambulla · From $320/night', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop', tag: 'Luxury Stay', rating: '4.8' },
  { id: 'tea-trails', title: 'Ceylon Tea Trails', subtitle: 'Hatton · From $780/night', image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=1200&auto=format&fit=crop', tag: 'Tea Estate', rating: '4.9' },
];

const packages: CardItem[] = [
  { id: 'grand', title: '7-Day Grand Journey', subtitle: 'Culture, tea country, safari and coast', image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop', tag: 'Signature', rating: '4.9' },
  { id: 'family', title: 'Family Halal Escape', subtitle: 'Slower route, private van and curated stops', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop', tag: 'Family', rating: '4.8' },
];

const vehicles: CardItem[] = [
  { id: 'vellfire', title: 'Toyota Vellfire', subtitle: 'Luxury van · Chauffeur included', image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=1200&auto=format&fit=crop', tag: 'Premium Van', rating: '$180/day' },
  { id: 'suv', title: 'Luxury SUV', subtitle: 'Private touring vehicle for families', image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop', tag: 'SUV', rating: '$140/day' },
];

const feedItems: CardItem[] = destinations.map((item, index) => ({ ...item, tag: `#${index + 1} Trending` }));

export default function App() {
  const [screen, setScreen] = useState<Screen>('splash');
  const [language, setLanguage] = useState<Language>('en');
  const [onboardingIndex, setOnboardingIndex] = useState(0);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (screen === 'splash') {
      const timer = setTimeout(() => setScreen('language'), 1500);
      return () => clearTimeout(timer);
    }
  }, [screen]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const content = useMemo(() => {
    if (screen === 'explore') return <Listing title="Destinations" items={destinations} />;
    if (screen === 'hotels') return <Listing title="Hotels" items={hotels} />;
    if (screen === 'packages') return <Listing title="Packages" items={packages} />;
    if (screen === 'vehicles') return <Listing title="Vehicles" items={vehicles} />;
    if (screen === 'feed') return <Listing title="Crowd Feed" items={feedItems} />;
    if (screen === 'chat') return <SimpleScreen title="AI Concierge" body="Ask for luxury routes, halal-friendly planning, hotels, vehicles and private tours. Backend Gemini endpoint will connect after Firebase config." icon="sparkles" />;
    if (screen === 'itinerary') return <Itinerary />;
    if (screen === 'map') return <SimpleScreen title="Sri Lanka Map" body="Native map integration is planned with Expo Maps. This screen is ready as the navigation placeholder." icon="map" />;
    if (screen === 'profile') return <SimpleScreen title="Profile" body={`Language: ${language.toUpperCase()} · Favorites and Firebase auth sync will connect in the next mobile phase.`} icon="person-circle" />;
    return <Home setScreen={setScreen} />;
  }, [screen, language]);

  if (screen === 'splash') return <Shell><Splash /></Shell>;
  if (screen === 'language') return <Shell><LanguageScreen language={language} onSelect={(next) => { setLanguage(next); setToast('Language selected'); setScreen('onboarding'); }} /></Shell>;
  if (screen === 'onboarding') return <Shell><Onboarding index={onboardingIndex} onSkip={() => setScreen('home')} onNext={() => onboardingIndex >= 2 ? setScreen('home') : setOnboardingIndex(onboardingIndex + 1)} /></Shell>;

  return (
    <Shell>
      {screen !== 'home' && <Header title={screenTitle(screen)} onBack={() => setScreen('home')} />}
      {content}
      <BottomNav active={screen} setScreen={setScreen} />
      {toast ? <View style={styles.toast}><Text style={styles.toastText}>{toast}</Text></View> : null}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      {children}
    </SafeAreaView>
  );
}

function Splash() {
  return (
    <View style={styles.centerScreen}>
      <View style={styles.logoCircle}><Text style={styles.logoText}>SL</Text></View>
      <Text style={styles.kicker}>Ceylon Royal Travels</Text>
      <Text style={styles.heroTitle}>SRI LANKA</Text>
      <Text style={styles.heroSub}>Luxury tourism super app</Text>
    </View>
  );
}

function LanguageScreen({ language, onSelect }: { language: Language; onSelect: (language: Language) => void }) {
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollPad}>
      <Text style={styles.kicker}>Choose language</Text>
      <Text style={styles.title}>Select your travel language</Text>
      <Text style={styles.bodyText}>Personalize your Sri Lanka journey before entering the app.</Text>
      <View style={styles.languageGrid}>
        {languages.map((item) => {
          const active = language === item.code;
          return (
            <Pressable key={item.code} onPress={() => onSelect(item.code)} style={[styles.languageCard, active && styles.activeCard]}>
              <Text style={styles.languageCode}>{item.code.toUpperCase()}</Text>
              <Text style={styles.cardTitle}>{item.native}</Text>
              <Text style={styles.muted}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const onboardingSlides = [
  ['Luxury journeys', 'Curated hotels, private vehicles, guides and premium Sri Lanka experiences.'],
  ['AI concierge', 'Plan routes, itineraries, halal-friendly stops and family trips with AI assistance.'],
  ['Marketplace ready', 'Book packages, vehicles and travel services with the tourism team.'],
];

function Onboarding({ index, onNext, onSkip }: { index: number; onNext: () => void; onSkip: () => void }) {
  const [title, body] = onboardingSlides[index];
  return (
    <View style={styles.onboarding}>
      <Text style={styles.kicker}>Welcome</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.bodyText}>{body}</Text>
      <View style={styles.dots}>{onboardingSlides.map((_, idx) => <View key={idx} style={[styles.dot, idx === index && styles.dotActive]} />)}</View>
      <Pressable onPress={onNext} style={styles.primaryButton}><Text style={styles.primaryText}>{index === onboardingSlides.length - 1 ? 'Enter app' : 'Next'}</Text></Pressable>
      <Pressable onPress={onSkip} style={styles.secondaryButton}><Text style={styles.secondaryText}>Skip</Text></Pressable>
    </View>
  );
}

function Home({ setScreen }: { setScreen: (screen: Screen) => void }) {
  const tiles: { label: string; screen: Screen; icon: keyof typeof Ionicons.glyphMap }[] = [
    { label: 'Destinations', screen: 'explore', icon: 'compass' },
    { label: 'Hotels', screen: 'hotels', icon: 'bed' },
    { label: 'Packages', screen: 'packages', icon: 'cube' },
    { label: 'Vehicles', screen: 'vehicles', icon: 'car' },
    { label: 'AI Chat', screen: 'chat', icon: 'sparkles' },
    { label: 'Itinerary', screen: 'itinerary', icon: 'map' },
    { label: 'Map', screen: 'map', icon: 'location' },
    { label: 'Crowd Feed', screen: 'feed', icon: 'radio' },
  ];
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollPadBottom}>
      <Text style={styles.kicker}>Ayubowan</Text>
      <Text style={styles.title}>Discover Sri Lanka in luxury</Text>
      <Text style={styles.bodyText}>Native Android/iOS app starter for the tourism marketplace.</Text>
      <View style={styles.tileGrid}>{tiles.map((tile) => <Pressable key={tile.label} onPress={() => setScreen(tile.screen)} style={styles.tile}><Ionicons name={tile.icon} size={26} color={gold} /><Text style={styles.tileText}>{tile.label}</Text></Pressable>)}</View>
    </ScrollView>
  );
}

function Listing({ title, items }: { title: string; items: CardItem[] }) {
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollPadBottom}>
      <Text style={styles.title}>{title}</Text>
      {items.map((item) => <TravelCard key={item.id} item={item} />)}
    </ScrollView>
  );
}

function TravelCard({ item }: { item: CardItem }) {
  return (
    <View style={styles.travelCard}>
      <ImageBackground source={{ uri: item.image }} style={styles.cardImage} imageStyle={styles.cardImageRadius}>
        <View style={styles.imageOverlay} />
        <View style={styles.tag}><Text style={styles.tagText}>{item.tag}</Text></View>
        {item.rating ? <View style={styles.rating}><Text style={styles.ratingText}>{item.rating}</Text></View> : null}
      </ImageBackground>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.muted}>{item.subtitle}</Text>
        <Pressable style={styles.smallButton}><Text style={styles.smallButtonText}>Request quote</Text></Pressable>
      </View>
    </View>
  );
}

function Itinerary() {
  const days = [
    ['Day 1', 'VIP arrival in Colombo', 'Airport meet, hotel check-in, sunset dining.'],
    ['Day 2', 'Sigiriya and cultural triangle', 'Private guide, heritage climb, boutique stay.'],
    ['Day 3', 'Kandy to tea country', 'Temple visit, scenic drive, tea bungalow.'],
  ];
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollPadBottom}>
      <Text style={styles.title}>AI Sri Lanka Journey</Text>
      <Text style={styles.bodyText}>Preview itinerary. Gemini backend will connect after Firebase config.</Text>
      {days.map(([day, title, body]) => <View key={day} style={styles.dayCard}><Text style={styles.kicker}>{day}</Text><Text style={styles.cardTitle}>{title}</Text><Text style={styles.muted}>{body}</Text></View>)}
    </ScrollView>
  );
}

function SimpleScreen({ title, body, icon }: { title: string; body: string; icon: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={styles.centerScreenPadded}>
      <Ionicons name={icon} size={44} color={gold} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.bodyText}>{body}</Text>
    </View>
  );
}

function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return <View style={styles.header}><Pressable onPress={onBack} style={styles.backButton}><Ionicons name="chevron-back" size={20} color="#fff" /></Pressable><Text style={styles.headerTitle}>{title}</Text></View>;
}

function BottomNav({ active, setScreen }: { active: Screen; setScreen: (screen: Screen) => void }) {
  const nav: { screen: Screen; icon: keyof typeof Ionicons.glyphMap }[] = [
    { screen: 'home', icon: 'home' },
    { screen: 'explore', icon: 'compass' },
    { screen: 'vehicles', icon: 'car' },
    { screen: 'feed', icon: 'radio' },
    { screen: 'profile', icon: 'person' },
  ];
  return <View style={styles.bottomNav}>{nav.map((item) => <Pressable key={item.screen} onPress={() => setScreen(item.screen)} style={styles.navItem}><Ionicons name={item.icon} size={24} color={active === item.screen ? gold : 'rgba(255,255,255,0.35)'} /></Pressable>)}</View>;
}

function screenTitle(screen: Screen) {
  const labels: Record<Screen, string> = {
    splash: 'Splash', language: 'Language', onboarding: 'Onboarding', home: 'Home', explore: 'Destinations', hotels: 'Hotels', packages: 'Packages', vehicles: 'Vehicles', feed: 'Crowd Feed', profile: 'Profile', chat: 'AI Concierge', itinerary: 'Itinerary', map: 'Map',
  };
  return labels[screen];
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: bg },
  centerScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  centerScreenPadded: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, paddingBottom: 110 },
  logoCircle: { width: 118, height: 118, borderRadius: 59, borderWidth: 1, borderColor: gold, backgroundColor: 'rgba(212,175,55,0.12)', alignItems: 'center', justifyContent: 'center', marginBottom: 28 },
  logoText: { color: gold, fontSize: 34, fontWeight: '800' },
  kicker: { color: gold, fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', fontWeight: '700' },
  heroTitle: { color: '#fff', fontSize: 46, fontWeight: '800', marginTop: 14, letterSpacing: 2 },
  heroSub: { color: 'rgba(255,255,255,0.55)', marginTop: 8 },
  title: { color: '#fff', fontSize: 34, lineHeight: 40, fontWeight: '800', marginTop: 10, marginBottom: 12 },
  bodyText: { color: 'rgba(255,255,255,0.62)', fontSize: 15, lineHeight: 24, marginBottom: 22 },
  scroll: { flex: 1 },
  scrollPad: { padding: 22, paddingBottom: 36 },
  scrollPadBottom: { padding: 22, paddingBottom: 125 },
  languageGrid: { gap: 12 },
  languageCard: { backgroundColor: card, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', padding: 18 },
  activeCard: { borderColor: gold, backgroundColor: 'rgba(212,175,55,0.12)' },
  languageCode: { color: gold, fontSize: 12, fontWeight: '800', marginBottom: 8 },
  cardTitle: { color: '#fff', fontSize: 19, fontWeight: '800', marginBottom: 5 },
  muted: { color: 'rgba(255,255,255,0.55)', fontSize: 13, lineHeight: 20 },
  onboarding: { flex: 1, padding: 28, justifyContent: 'center' },
  dots: { flexDirection: 'row', gap: 8, marginVertical: 26 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.18)' },
  dotActive: { width: 26, backgroundColor: gold },
  primaryButton: { backgroundColor: gold, borderRadius: 18, paddingVertical: 16, alignItems: 'center' },
  primaryText: { color: '#000', fontWeight: '900' },
  secondaryButton: { paddingVertical: 16, alignItems: 'center' },
  secondaryText: { color: 'rgba(255,255,255,0.6)', fontWeight: '700' },
  tileGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 12 },
  tile: { width: '47.8%', minHeight: 118, backgroundColor: card, borderRadius: 26, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', padding: 18, justifyContent: 'space-between' },
  tileText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  travelCard: { backgroundColor: card, borderRadius: 28, overflow: 'hidden', marginBottom: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  cardImage: { height: 210, justifyContent: 'space-between' },
  cardImageRadius: { borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  imageOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.22)' },
  tag: { alignSelf: 'flex-start', margin: 14, backgroundColor: gold, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  tagText: { color: '#000', fontWeight: '800', fontSize: 11 },
  rating: { alignSelf: 'flex-end', margin: 14, backgroundColor: 'rgba(0,0,0,0.65)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  ratingText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  cardContent: { padding: 18 },
  smallButton: { marginTop: 14, borderWidth: 1, borderColor: 'rgba(212,175,55,0.35)', borderRadius: 16, paddingVertical: 12, alignItems: 'center' },
  smallButtonText: { color: gold, fontWeight: '800' },
  dayCard: { backgroundColor: card, borderRadius: 24, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 10 },
  backButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: '#fff', fontWeight: '800', fontSize: 16 },
  bottomNav: { position: 'absolute', left: 18, right: 18, bottom: 22, height: 66, borderRadius: 28, backgroundColor: 'rgba(18,16,13,0.96)', borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  navItem: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  toast: { position: 'absolute', left: 22, right: 22, bottom: 100, borderRadius: 18, backgroundColor: 'rgba(212,175,55,0.95)', padding: 14 },
  toastText: { color: '#000', fontWeight: '800', textAlign: 'center' },
});
