import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { ImageBackground, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LoginPreviewScreen, OnboardingScreen, SplashScreen } from './src/IntroScreens';

type Screen = 'home' | 'destinations' | 'hotels' | 'packages' | 'vehicles' | 'map' | 'ai' | 'profile';
type AppStage = 'splash' | 'onboarding' | 'login' | 'app';

type CardItem = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  rating: string;
};

const destinations: CardItem[] = [
  { id: 'sigiriya', title: 'Sigiriya Sky Palace', subtitle: 'Heritage · Private guide · Sunrise climb', rating: '4.9', image: 'https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?q=80&w=1200&auto=format&fit=crop' },
  { id: 'ella', title: 'Ella Hill Country', subtitle: 'Tea trails · Luxury train · Mountain villas', rating: '4.8', image: 'https://images.unsplash.com/photo-1546708973-b339540b5162?q=80&w=1200&auto=format&fit=crop' },
  { id: 'galle', title: 'Galle Fort Escape', subtitle: 'Boutique hotels · Dutch heritage · Ocean dining', rating: '4.9', image: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?q=80&w=1200&auto=format&fit=crop' },
];

const hotels: CardItem[] = [
  { id: 'resort', title: 'Royal Coast Resort', subtitle: 'Bentota · Private pool villas · From $280', rating: '4.9', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop' },
  { id: 'tea', title: 'Ceylon Tea Trails', subtitle: 'Hatton · Butler service · From $420', rating: '5.0', image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=1200&auto=format&fit=crop' },
];

const packages: CardItem[] = [
  { id: 'luxury-7', title: '7-Day Royal Ceylon', subtitle: 'Colombo · Sigiriya · Kandy · Galle', rating: '4.9', image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop' },
  { id: 'safari', title: 'Wildlife & Coast Luxury', subtitle: 'Yala safari · South coast · Private chauffeur', rating: '4.8', image: 'https://images.unsplash.com/photo-1549366021-9f761d040a94?q=80&w=1200&auto=format&fit=crop' },
];

const vehicles: CardItem[] = [
  { id: 'alphard', title: 'Toyota Alphard VIP', subtitle: 'Luxury van · 6 seats · Chauffeur · $145/day', rating: '4.9', image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=1200&auto=format&fit=crop' },
  { id: 'prado', title: 'Land Cruiser Prado', subtitle: 'Premium SUV · Hill country comfort · $170/day', rating: '4.8', image: 'https://images.unsplash.com/photo-1549927681-0b673b8243ab?q=80&w=1200&auto=format&fit=crop' },
];

const tabs: { key: Screen; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'home', label: 'Home', icon: 'sparkles' },
  { key: 'destinations', label: 'Explore', icon: 'compass' },
  { key: 'packages', label: 'Trips', icon: 'briefcase' },
  { key: 'ai', label: 'AI', icon: 'chatbubbles' },
  { key: 'profile', label: 'Profile', icon: 'heart' },
];

export default function App() {
  const [stage, setStage] = useState<AppStage>('splash');
  const [onboardingIndex, setOnboardingIndex] = useState(0);
  const [screen, setScreen] = useState<Screen>('home');

  useEffect(() => {
    if (stage !== 'splash') return;
    const timer = setTimeout(() => setStage('onboarding'), 1300);
    return () => clearTimeout(timer);
  }, [stage]);

  const title = useMemo(() => {
    if (screen === 'home') return 'Plan your royal Sri Lanka journey';
    if (screen === 'destinations') return 'Luxury Destinations';
    if (screen === 'hotels') return 'Handpicked Hotels';
    if (screen === 'packages') return 'Curated Packages';
    if (screen === 'vehicles') return 'Private Chauffeur Fleet';
    if (screen === 'map') return 'Sri Lanka Journey Map';
    if (screen === 'ai') return 'AI Concierge';
    return 'Your Luxury Profile';
  }, [screen]);

  if (stage === 'splash') return <SplashScreen />;
  if (stage === 'onboarding') {
    return (
      <OnboardingScreen
        index={onboardingIndex}
        onSkip={() => setStage('login')}
        onNext={() => onboardingIndex >= 2 ? setStage('login') : setOnboardingIndex((value) => value + 1)}
      />
    );
  }
  if (stage === 'login') return <LoginPreviewScreen onContinue={() => setStage('app')} />;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <View style={styles.phone}>
        <View style={styles.goldAura} />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>Ceylon Royal Travels</Text>
              <Text style={styles.title}>{title}</Text>
            </View>
            <View style={styles.lionBadge}><Text style={styles.lionText}>🦁</Text></View>
          </View>

          {screen === 'home' && <Home onNavigate={setScreen} />}
          {screen === 'destinations' && <CardList items={destinations} />}
          {screen === 'hotels' && <CardList items={hotels} />}
          {screen === 'packages' && <CardList items={packages} />}
          {screen === 'vehicles' && <CardList items={vehicles} />}
          {screen === 'map' && <MapPreview />}
          {screen === 'ai' && <AiPreview />}
          {screen === 'profile' && <ProfilePreview />}
        </ScrollView>

        <View style={styles.tabBar}>
          {tabs.map((tab) => (
            <Pressable key={tab.key} onPress={() => setScreen(tab.key)} style={styles.tabButton}>
              <Ionicons name={tab.icon} size={22} color={screen === tab.key ? '#d4af37' : 'rgba(255,255,255,0.35)'} />
              <Text style={[styles.tabText, screen === tab.key && styles.tabTextActive]}>{tab.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

function Home({ onNavigate }: { onNavigate: (screen: Screen) => void }) {
  const tiles: { label: string; screen: Screen; icon: keyof typeof Ionicons.glyphMap; sub: string }[] = [
    { label: 'Destinations', screen: 'destinations', icon: 'compass', sub: 'Heritage, coast, hills' },
    { label: 'Hotels', screen: 'hotels', icon: 'bed', sub: 'Luxury stays' },
    { label: 'Packages', screen: 'packages', icon: 'briefcase', sub: 'Curated routes' },
    { label: 'Vehicles', screen: 'vehicles', icon: 'car-sport', sub: 'Private chauffeur' },
    { label: 'Map', screen: 'map', icon: 'map', sub: 'Journey view' },
    { label: 'AI Concierge', screen: 'ai', icon: 'chatbubbles', sub: 'Smart planning' },
  ];

  return (
    <View>
      <ImageBackground source={{ uri: packages[0].image }} style={styles.hero} imageStyle={styles.heroImage}>
        <View style={styles.heroOverlay} />
        <View style={styles.heroPillRow}>
          <View style={styles.heroPill}><Text style={styles.heroPillText}>VIP</Text></View>
          <View style={styles.heroPill}><Text style={styles.heroPillText}>4.9 ★</Text></View>
        </View>
        <View style={styles.heroTextWrap}>
          <Text style={styles.heroSmall}>Sri Lanka luxury super app</Text>
          <Text style={styles.heroTitle}>Private journeys, royal comfort</Text>
          <Pressable style={styles.goldButton} onPress={() => onNavigate('packages')}><Text style={styles.goldButtonText}>Explore premium trips</Text></Pressable>
        </View>
      </ImageBackground>

      <View style={styles.statRowTop}>
        <MiniStat value="24/7" label="Concierge" />
        <MiniStat value="5★" label="Hotels" />
        <MiniStat value="VIP" label="Fleet" />
      </View>

      <Text style={styles.sectionTitle}>Choose your experience</Text>
      <View style={styles.grid}>
        {tiles.map((tile) => (
          <Pressable key={tile.label} style={styles.tile} onPress={() => onNavigate(tile.screen)}>
            <Ionicons name={tile.icon} color="#d4af37" size={26} />
            <View>
              <Text style={styles.tileText}>{tile.label}</Text>
              <Text style={styles.tileSub}>{tile.sub}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function MiniStat({ value, label }: { value: string; label: string }) {
  return <View style={styles.miniStat}><Text style={styles.miniValue}>{value}</Text><Text style={styles.miniLabel}>{label}</Text></View>;
}

function CardList({ items }: { items: CardItem[] }) {
  return (
    <View style={styles.cards}>
      {items.map((item) => (
        <Pressable key={item.id} style={styles.card}>
          <ImageBackground source={{ uri: item.image }} style={styles.cardImage} imageStyle={styles.cardImageRadius}>
            <View style={styles.cardOverlay} />
            <View style={styles.ratingPill}>
              <Ionicons name="star" size={12} color="#d4af37" />
              <Text style={styles.ratingText}>{item.rating}</Text>
            </View>
          </ImageBackground>
          <View style={styles.cardBody}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

function MapPreview() {
  return (
    <View style={styles.panel}>
      <Ionicons name="map" size={32} color="#d4af37" />
      <Text style={styles.panelTitle}>Luxury Route Map</Text>
      <Text style={styles.panelText}>Preview your premium Sri Lanka route before booking.</Text>
      {['Colombo', 'Sigiriya', 'Kandy', 'Ella', 'Galle'].map((city, index) => (
        <View key={city} style={styles.routeRow}><View style={styles.routeDot}><Text style={styles.routeDotText}>{index + 1}</Text></View><Text style={styles.routeText}>{city}</Text></View>
      ))}
    </View>
  );
}

function AiPreview() {
  return (
    <View style={styles.panel}>
      <Ionicons name="sparkles" size={32} color="#d4af37" />
      <Text style={styles.panelTitle}>Luxury AI Concierge</Text>
      <Text style={styles.panelText}>Ask for beach stays, chauffeur tours, halal-friendly routes, family trips, or premium itineraries.</Text>
      <View style={styles.chatBubble}><Text style={styles.chatText}>“Plan 5 days in Sri Lanka with beach, safari and tea country.”</Text></View>
      <View style={[styles.chatBubble, styles.chatBubbleGold]}><Text style={styles.chatTextGold}>I can design a private luxury route with hotels, vehicle and daily plan.</Text></View>
    </View>
  );
}

function ProfilePreview() {
  return (
    <View style={styles.panel}>
      <Ionicons name="heart" size={32} color="#d4af37" />
      <Text style={styles.panelTitle}>Your Collection</Text>
      <Text style={styles.panelText}>Saved hotels, packages, destinations and AI trips will appear here in the full mobile client.</Text>
      <View style={styles.statRow}>
        <View style={styles.statBox}><Text style={styles.statNumber}>0</Text><Text style={styles.statLabel}>Saved</Text></View>
        <View style={styles.statBox}><Text style={styles.statNumber}>VIP</Text><Text style={styles.statLabel}>Mode</Text></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#000' },
  phone: { flex: 1, backgroundColor: '#080705' },
  goldAura: { position: 'absolute', top: -120, right: -90, width: 260, height: 260, borderRadius: 260, backgroundColor: 'rgba(212,175,55,0.15)' },
  content: { padding: 22, paddingBottom: 110 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  lionBadge: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(212,175,55,0.13)', borderWidth: 1, borderColor: 'rgba(212,175,55,0.32)', alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  lionText: { fontSize: 23 },
  kicker: { color: '#d4af37', fontSize: 11, textTransform: 'uppercase', letterSpacing: 3, marginTop: 16 },
  title: { color: '#fff', fontSize: 35, lineHeight: 41, fontWeight: '900', marginTop: 12, marginBottom: 22 },
  hero: { height: 335, overflow: 'hidden', borderRadius: 34, marginBottom: 18, borderWidth: 1, borderColor: 'rgba(212,175,55,0.20)' },
  heroImage: { borderRadius: 34 },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.28)' },
  heroPillRow: { position: 'absolute', top: 16, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  heroPill: { borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.62)', paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)' },
  heroPillText: { color: '#fff', fontSize: 11, fontWeight: '900' },
  heroTextWrap: { flex: 1, justifyContent: 'flex-end', padding: 22 },
  heroSmall: { color: '#d4af37', fontSize: 12, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 2 },
  heroTitle: { color: '#fff', fontSize: 32, lineHeight: 36, fontWeight: '900', marginTop: 8 },
  goldButton: { marginTop: 18, borderRadius: 18, backgroundColor: '#d4af37', paddingVertical: 14, alignItems: 'center' },
  goldButtonText: { color: '#0b0905', fontWeight: '900' },
  statRowTop: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  miniStat: { flex: 1, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(212,175,55,0.14)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 14 },
  miniValue: { color: '#fff', fontSize: 20, fontWeight: '900' },
  miniLabel: { color: 'rgba(255,255,255,0.46)', fontSize: 11, marginTop: 4 },
  sectionTitle: { color: '#fff', fontSize: 19, fontWeight: '900', marginTop: 20, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: '48%', minHeight: 124, borderRadius: 26, borderWidth: 1, borderColor: 'rgba(212,175,55,0.20)', backgroundColor: 'rgba(255,255,255,0.060)', padding: 18, justifyContent: 'space-between' },
  tileText: { color: '#fff', fontSize: 15, fontWeight: '900' },
  tileSub: { color: 'rgba(255,255,255,0.46)', fontSize: 11, marginTop: 5 },
  cards: { gap: 18 },
  card: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(255,255,255,0.055)', overflow: 'hidden' },
  cardImage: { height: 230 },
  cardImageRadius: { borderTopLeftRadius: 30, borderTopRightRadius: 30 },
  cardOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.18)' },
  ratingPill: { position: 'absolute', top: 14, right: 14, flexDirection: 'row', gap: 4, alignItems: 'center', borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.62)', paddingHorizontal: 10, paddingVertical: 6 },
  ratingText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  cardBody: { padding: 18 },
  cardTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  cardSubtitle: { color: 'rgba(255,255,255,0.58)', fontSize: 13, lineHeight: 20, marginTop: 6 },
  panel: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 22 },
  panelTitle: { color: '#fff', fontSize: 28, fontWeight: '800', marginTop: 16 },
  panelText: { color: 'rgba(255,255,255,0.62)', fontSize: 14, lineHeight: 22, marginTop: 10 },
  routeRow: { flexDirection: 'row', gap: 12, alignItems: 'center', borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.06)', padding: 14, marginTop: 12 },
  routeDot: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#d4af37', alignItems: 'center', justifyContent: 'center' },
  routeDotText: { color: '#0b0905', fontWeight: '900' },
  routeText: { color: '#fff', fontWeight: '800' },
  chatBubble: { marginTop: 18, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.08)', padding: 14 },
  chatBubbleGold: { backgroundColor: 'rgba(212,175,55,0.16)' },
  chatText: { color: '#fff', lineHeight: 20 },
  chatTextGold: { color: '#f4df93', lineHeight: 20 },
  statRow: { flexDirection: 'row', gap: 12, marginTop: 22 },
  statBox: { flex: 1, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.26)', padding: 18 },
  statNumber: { color: '#fff', fontSize: 26, fontWeight: '800' },
  statLabel: { color: 'rgba(255,255,255,0.45)', marginTop: 4 },
  tabBar: { position: 'absolute', left: 18, right: 18, bottom: 18, borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(8,7,5,0.96)', flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 12 },
  tabButton: { alignItems: 'center', gap: 3, minWidth: 54 },
  tabText: { color: 'rgba(255,255,255,0.35)', fontSize: 10 },
  tabTextActive: { color: '#d4af37' },
});
