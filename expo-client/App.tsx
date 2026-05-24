import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { ImageBackground, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

type Screen = 'home' | 'destinations' | 'hotels' | 'packages' | 'ai' | 'profile';

type CardItem = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  rating: string;
};

const destinations: CardItem[] = [
  {
    id: 'sigiriya',
    title: 'Sigiriya Sky Palace',
    subtitle: 'Heritage · Private guide · Sunrise climb',
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'ella',
    title: 'Ella Hill Country',
    subtitle: 'Tea trails · Luxury train · Mountain villas',
    rating: '4.8',
    image: 'https://images.unsplash.com/photo-1580881977107-bf99903c0e08?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'galle',
    title: 'Galle Fort Escape',
    subtitle: 'Boutique hotels · Dutch heritage · Ocean dining',
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1566296314736-6eaac1ca0cb9?q=80&w=1200&auto=format&fit=crop',
  },
];

const hotels: CardItem[] = [
  {
    id: 'resort',
    title: 'Royal Coast Resort',
    subtitle: 'Bentota · Private pool villas · From $280',
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'tea',
    title: 'Ceylon Tea Trails',
    subtitle: 'Hatton · Butler service · From $420',
    rating: '5.0',
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?q=80&w=1200&auto=format&fit=crop',
  },
];

const packages: CardItem[] = [
  {
    id: 'luxury-7',
    title: '7-Day Royal Ceylon',
    subtitle: 'Colombo · Sigiriya · Kandy · Galle',
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'safari',
    title: 'Wildlife & Coast Luxury',
    subtitle: 'Yala safari · South coast · Private chauffeur',
    rating: '4.8',
    image: 'https://images.unsplash.com/photo-1549366021-9f761d040a94?q=80&w=1200&auto=format&fit=crop',
  },
];

const tabs: { key: Screen; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'home', label: 'Home', icon: 'sparkles' },
  { key: 'destinations', label: 'Explore', icon: 'compass' },
  { key: 'packages', label: 'Trips', icon: 'briefcase' },
  { key: 'ai', label: 'AI', icon: 'chatbubbles' },
  { key: 'profile', label: 'Profile', icon: 'heart' },
];

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');

  const title = useMemo(() => {
    if (screen === 'home') return 'Plan your royal Sri Lanka journey';
    if (screen === 'destinations') return 'Luxury Destinations';
    if (screen === 'hotels') return 'Handpicked Hotels';
    if (screen === 'packages') return 'Curated Packages';
    if (screen === 'ai') return 'AI Concierge';
    return 'Your Luxury Profile';
  }, [screen]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <View style={styles.phone}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <Text style={styles.kicker}>Ceylon Royal Travels</Text>
          <Text style={styles.title}>{title}</Text>

          {screen === 'home' && <Home onNavigate={setScreen} />}
          {screen === 'destinations' && <CardList items={destinations} />}
          {screen === 'hotels' && <CardList items={hotels} />}
          {screen === 'packages' && <CardList items={packages} />}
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
  const tiles: { label: string; screen: Screen; icon: keyof typeof Ionicons.glyphMap }[] = [
    { label: 'Destinations', screen: 'destinations', icon: 'compass' },
    { label: 'Hotels', screen: 'hotels', icon: 'bed' },
    { label: 'Packages', screen: 'packages', icon: 'briefcase' },
    { label: 'AI Concierge', screen: 'ai', icon: 'chatbubbles' },
  ];

  return (
    <View>
      <ImageBackground source={{ uri: destinations[0].image }} style={styles.hero} imageStyle={styles.heroImage}>
        <View style={styles.heroOverlay} />
        <View style={styles.heroTextWrap}>
          <Text style={styles.heroSmall}>Sri Lanka luxury super app</Text>
          <Text style={styles.heroTitle}>Private journeys, royal comfort</Text>
        </View>
      </ImageBackground>

      <View style={styles.grid}>
        {tiles.map((tile) => (
          <Pressable key={tile.label} style={styles.tile} onPress={() => onNavigate(tile.screen)}>
            <Ionicons name={tile.icon} color="#d4af37" size={26} />
            <Text style={styles.tileText}>{tile.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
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
  content: { padding: 22, paddingBottom: 110 },
  kicker: { color: '#d4af37', fontSize: 11, textTransform: 'uppercase', letterSpacing: 3, marginTop: 16 },
  title: { color: '#fff', fontSize: 36, lineHeight: 42, fontWeight: '800', marginTop: 12, marginBottom: 22 },
  hero: { height: 310, overflow: 'hidden', borderRadius: 32, marginBottom: 18 },
  heroImage: { borderRadius: 32 },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.35)' },
  heroTextWrap: { flex: 1, justifyContent: 'flex-end', padding: 22 },
  heroSmall: { color: '#d4af37', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 2 },
  heroTitle: { color: '#fff', fontSize: 32, lineHeight: 36, fontWeight: '800', marginTop: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: '48%', minHeight: 112, borderRadius: 26, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 18, justifyContent: 'space-between' },
  tileText: { color: '#fff', fontSize: 15, fontWeight: '700' },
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
