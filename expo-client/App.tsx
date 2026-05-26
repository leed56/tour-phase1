import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ImageBackground, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AIConciergeScreen } from './src/AIConciergeScreen';
import { ItineraryGeneratorPreview } from './src/ItineraryGeneratorPreview';
import { LuxuryHomeScreen } from './src/LuxuryHomeScreen';
import { MapPreviewScreen } from './src/MapPreviewScreen';
import { MobileDetail } from './src/MobileDetail';
import { MobileSkeletonList } from './src/MobileSkeleton';
import { POIScreen } from './src/POIScreen';
import { loadMobileFavorites, saveMobileFavorites } from './src/MobileStorage';
import { MobileFavorite, isSaved, toggleSaved } from './src/favorites';
import { getSafeImageUri } from './src/mobileImages';
import { loadFirebaseMobileInventory } from './src/mobileFirebaseContent';
import { MobileLanguage, MobileTranslationKey, createMobileTranslator } from './src/mobileI18n';
import { getFeedCopy } from './src/mobileScreenCopy';
import { getProfileCollectionText, getSavedCountLabel } from './src/profileLabels';
import { getPublicMobileCards, type MobileCardItem } from './src/publicMobileAdapters';

type Screen = 'home' | 'destinations' | 'hotels' | 'packages' | 'vehicles' | 'pois' | 'itinerary' | 'feed' | 'map' | 'ai' | 'profile';
type ItemType = 'destination' | 'hotel' | 'package' | 'vehicle' | 'poi';
type Item = { id: string; type: ItemType; title: string; subtitle: string; rating: string; image: string; status?: 'draft' | 'published' | 'hidden'; featured?: boolean };
type T = (key: MobileTranslationKey) => string;

const heroImage = 'https://images.unsplash.com/photo-1588256556820-a51e0c80fca7?q=80&w=1200&auto=format&fit=crop';
const beachImage = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop';
const hotelImage = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop';
const villaImage = 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=1200&auto=format&fit=crop';
const safariImage = 'https://images.unsplash.com/photo-1549366021-9f761d040a94?q=80&w=1200&auto=format&fit=crop';
const carImage = 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=1200&auto=format&fit=crop';

const items: Item[] = [
  { id: 'sigiriya', type: 'destination', title: 'Sigiriya', subtitle: 'Central Province', rating: '4.9', image: heroImage, featured: true },
  { id: 'mirissa', type: 'destination', title: 'Mirissa', subtitle: 'Southern Province', rating: '4.8', image: beachImage },
  { id: 'galle-fort', type: 'destination', title: 'Galle', subtitle: 'Southern Province', rating: '4.7', image: beachImage },
  { id: 'ella-hills', type: 'destination', title: 'Ella', subtitle: 'Uva Province', rating: '4.8', image: villaImage },
  { id: 'resort', type: 'hotel', title: 'Royal Coast Resort', subtitle: 'Bentota · Private pool villas · From $280', rating: '4.9', image: hotelImage, featured: true },
  { id: 'tea-bungalow', type: 'hotel', title: 'Ceylon Tea Bungalow', subtitle: 'Hatton · Butler service · From $420', rating: '5.0', image: villaImage },
  { id: 'royal7', type: 'package', title: '7-Day Royal Ceylon', subtitle: 'Colombo · Sigiriya · Kandy · Galle', rating: '4.9', image: heroImage, featured: true },
  { id: 'safari-coast', type: 'package', title: 'Wildlife & Coast Luxury', subtitle: 'Yala safari · South coast · Chauffeur', rating: '4.8', image: safariImage },
  { id: 'alphard', type: 'vehicle', title: 'Toyota Alphard VIP', subtitle: 'Luxury van · 6 seats · Chauffeur', rating: '4.9', image: carImage, featured: true },
  { id: 'prado', type: 'vehicle', title: 'Land Cruiser Prado', subtitle: 'Premium SUV · Hill country comfort', rating: '4.8', image: carImage },
];

function mergeRemoteCards(localCards: Item[], remoteCards: Item[]) {
  if (!remoteCards.length) return localCards;
  const remoteKeys = new Set(remoteCards.map((item) => `${item.type}:${item.id}`));
  const remainingLocal = localCards.filter((item) => !remoteKeys.has(`${item.type}:${item.id}`));
  return getPublicMobileCards([...remoteCards, ...remainingLocal]);
}

export default function App() {
  const [language] = useState<MobileLanguage>('en');
  const t = useMemo(() => createMobileTranslator(language), [language]);
  const [screen, setScreen] = useState<Screen>('home');
  const [selected, setSelected] = useState<Item | null>(null);
  const [favorites, setFavorites] = useState<MobileFavorite[]>([]);
  const [remoteCards, setRemoteCards] = useState<Item[]>([]);
  const [remotePois, setRemotePois] = useState<MobileCardItem[]>([]);
  const publicCards = useMemo(() => mergeRemoteCards(getPublicMobileCards(items), remoteCards), [remoteCards]);

  useEffect(() => {
    loadMobileFavorites('device_guest').then(setFavorites).catch(() => undefined);
    loadFirebaseMobileInventory().then((inventory) => {
      const loadedCards = [...inventory.hotels, ...inventory.packages, ...inventory.vehicles].filter((item) => item.title).map((item) => ({ ...item, type: item.type as ItemType }));
      setRemoteCards(loadedCards as Item[]);
      setRemotePois(inventory.pois.filter((item) => item.title));
    }).catch((error) => console.warn('Using local Expo inventory fallback', error));
  }, []);

  useEffect(() => { saveMobileFavorites(favorites, 'device_guest').catch(() => undefined); }, [favorites]);

  const save = (item: Item) => setFavorites((list) => toggleSaved(list, { id: item.id, title: item.title, type: item.type }));

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <View style={styles.app}>
        <ScrollView style={styles.scrollArea} contentContainerStyle={screen === 'home' && !selected ? styles.homeContent : styles.content} showsVerticalScrollIndicator={false}>
          {screen !== 'home' && <Header title={selected ? 'Premium Detail' : titleFor(screen)} />}
          {selected ? (
            <MobileDetail item={selected} saved={isSaved(favorites, selected.id)} onBack={() => setSelected(null)} onSave={() => save(selected)} />
          ) : screen === 'home' ? (
            <LuxuryHomeScreen setScreen={setScreen} />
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
            <Profile favorites={favorites} t={t} />
          ) : (
            <CardList data={publicCards.filter((item) => item.type === typeFor(screen))} favorites={favorites} onOpen={setSelected} onSave={save} />
          )}
          {!selected && <View style={styles.bottomSafeSpacer} />}
        </ScrollView>
        {!selected && <Bottom active={screen} setScreen={setScreen} />}
      </View>
    </SafeAreaView>
  );
}

function titleFor(screen: Screen) {
  if (screen === 'destinations') return 'Destinations';
  if (screen === 'hotels') return 'Hotels';
  if (screen === 'packages') return 'Packages';
  if (screen === 'vehicles') return 'Vehicles';
  if (screen === 'pois') return 'Points of Interest';
  if (screen === 'itinerary') return 'AI Itinerary';
  if (screen === 'feed') return 'Crowd Feed';
  if (screen === 'map') return 'Map';
  if (screen === 'ai') return 'AI Concierge';
  return 'Profile';
}

function typeFor(screen: Screen): ItemType { if (screen === 'destinations') return 'destination'; if (screen === 'hotels') return 'hotel'; if (screen === 'packages') return 'package'; return 'vehicle'; }
function Header({ title }: { title: string }) { return <View style={styles.header}><View style={{ flex: 1 }}><Text style={styles.kicker}>Ceylon Royal Travels</Text><Text style={styles.title}>{title}</Text></View><Text style={styles.logo}>♛</Text></View>; }
function CardList({ data, favorites, onOpen, onSave }: { data: Item[]; favorites: MobileFavorite[]; onOpen: (item: Item) => void; onSave: (item: Item) => void }) { if (!data.length) return <MobileSkeletonList count={2} />; return <View style={styles.cards}>{data.map((item) => <Pressable key={item.id} style={styles.card} onPress={() => onOpen(item)}><ImageBackground source={{ uri: getSafeImageUri(item.image) }} style={styles.cardImg} imageStyle={styles.cardImgRadius}><View style={styles.dark} /><Pressable style={styles.heart} onPress={() => onSave(item)}><Ionicons name="heart" size={18} color={isSaved(favorites, item.id) ? '#d4af37' : '#fff'} /></Pressable><View style={styles.rating}><Text style={styles.ratingText}>{item.rating} ★</Text></View></ImageBackground><View style={styles.cardBody}><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.cardSub}>{item.subtitle}</Text></View></Pressable>)}</View>; }
function Profile({ favorites, t }: { favorites: MobileFavorite[]; t: T }) { const counts = (['destination', 'hotel', 'package', 'vehicle', 'poi'] as ItemType[]).map((type) => ({ type, count: favorites.filter((item) => item.type === type).length })); return <Panel icon="heart" title="My Profile" text={getProfileCollectionText(favorites.length, t)}><View style={styles.summaryRow}>{counts.map((item) => <SummaryPill key={item.type} value={String(item.count)} label={getSavedCountLabel(item.type)} />)}</View></Panel>; }
function SummaryPill({ value, label }: { value: string; label: string }) { return <View style={styles.summaryPill}><Text style={styles.summaryPillValue}>{value}</Text><Text style={styles.summaryPillLabel}>{label}</Text></View>; }
function Panel({ icon, title, text, children }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string; children?: ReactNode }) { return <View style={styles.panel}><Ionicons name={icon} size={32} color="#d4af37" /><Text style={styles.panelTitle}>{title}</Text><Text style={styles.panelText}>{text}</Text>{children}</View>; }
function CrowdFeed({ language }: { language: MobileLanguage }) { const copy = getFeedCopy(language); return <Panel icon="radio" title={copy.title} text={copy.text}>{copy.posts.map((post) => <View key={post} style={styles.saved}><Text style={styles.savedTitle}>{post}</Text><Text style={styles.savedType}>LIVE TIP</Text></View>)}</Panel>; }
function iconFor(screen: Screen): keyof typeof Ionicons.glyphMap { if (screen === 'home') return 'home'; if (screen === 'vehicles') return 'car-outline'; if (screen === 'feed') return 'people-outline'; if (screen === 'profile') return 'person-outline'; return 'navigate-outline'; }
function Bottom({ active, setScreen }: { active: Screen; setScreen: (screen: Screen) => void }) { const nav: { screen: Screen; label: string }[] = [{ screen: 'home', label: 'Home' }, { screen: 'destinations', label: 'Explore' }, { screen: 'vehicles', label: 'Vehicles' }, { screen: 'feed', label: 'Crowd' }, { screen: 'profile', label: 'Profile' }]; return <View style={styles.tab}>{nav.map((item) => <Pressable key={item.screen} onPress={() => setScreen(item.screen)} style={styles.tabItem}><Ionicons name={iconFor(item.screen)} size={28} color={active === item.screen ? '#f4b744' : 'rgba(255,255,255,0.72)'} /><Text style={[styles.tabText, active === item.screen && styles.tabActive]}>{item.label}</Text></Pressable>)}</View>; }

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#00120f' }, app: { flex: 1, backgroundColor: '#00120f' }, scrollArea: { flex: 1, marginBottom: 92 }, content: { padding: 22, paddingBottom: 70 }, homeContent: { padding: 0 }, bottomSafeSpacer: { height: 20 },
  header: { flexDirection: 'row', gap: 12 }, kicker: { color: '#d4af37', fontSize: 11, textTransform: 'uppercase', letterSpacing: 3, marginTop: 16 }, title: { color: '#fff', fontSize: 34, lineHeight: 40, fontWeight: '900', marginTop: 12, marginBottom: 22 }, logo: { fontSize: 24, marginTop: 18, color: '#d4af37' }, dark: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.28)' },
  cards: { gap: 20, paddingBottom: 70 }, card: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(255,255,255,0.055)', overflow: 'hidden' }, cardImg: { height: 230 }, cardImgRadius: { borderTopLeftRadius: 30, borderTopRightRadius: 30 }, heart: { position: 'absolute', top: 14, left: 14, width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(0,0,0,0.62)', alignItems: 'center', justifyContent: 'center' }, rating: { position: 'absolute', top: 14, right: 14, borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.64)', paddingHorizontal: 10, paddingVertical: 6 }, ratingText: { color: '#fff', fontWeight: '900' }, cardBody: { padding: 18 }, cardTitle: { color: '#fff', fontSize: 21, fontWeight: '900' }, cardSub: { color: 'rgba(255,255,255,0.64)', fontSize: 13, lineHeight: 20, marginTop: 5 },
  panel: { borderRadius: 28, borderWidth: 1, borderColor: 'rgba(212,175,55,0.20)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 20 }, panelTitle: { color: '#fff', fontSize: 24, fontWeight: '900', marginTop: 10 }, panelText: { color: 'rgba(255,255,255,0.68)', lineHeight: 21, marginTop: 8 }, summaryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 18 }, summaryPill: { borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.08)', padding: 12, minWidth: 74 }, summaryPillValue: { color: '#fff', fontSize: 22, fontWeight: '900' }, summaryPillLabel: { color: 'rgba(255,255,255,0.58)', fontSize: 11 }, saved: { borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.08)', padding: 14, marginTop: 12 }, savedTitle: { color: '#fff', fontWeight: '900' }, savedType: { color: '#d4af37', fontSize: 11, marginTop: 4 },
  tab: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 92, borderTopWidth: 1, borderTopColor: 'rgba(244,183,68,0.17)', backgroundColor: 'rgba(0,28,22,0.98)', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingBottom: 12 }, tabItem: { alignItems: 'center', gap: 4, minWidth: 62 }, tabText: { color: 'rgba(255,255,255,0.78)', fontSize: 13 }, tabActive: { color: '#f4b744' },
});
