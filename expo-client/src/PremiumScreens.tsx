import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, ImageBackground, ImageSourcePropType, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type Screen = 'home' | 'destinations' | 'hotels' | 'packages' | 'vehicles' | 'pois' | 'itinerary' | 'feed' | 'map' | 'ai' | 'profile';
type Category = 'destinations' | 'hotels' | 'packages' | 'vehicles';

type PremiumItem = {
  id: string;
  type: Category;
  title: string;
  subtitle: string;
  meta: string;
  price?: string;
  rating: string;
  reviews?: string;
  image: ImageSourcePropType;
  highlights: string[];
  description: string;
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
const avatar = 'https://i.pravatar.cc/120?img=12';

const ITEMS: PremiumItem[] = [
  {
    id: 'sigiriya-rock',
    type: 'destinations',
    title: 'Sigiriya Rock Fortress',
    subtitle: 'Sigiriya, Central Province',
    meta: 'UNESCO World Heritage',
    rating: '4.9',
    reviews: '1.2k',
    image: sigiriya,
    highlights: ['UNESCO World Heritage', 'Historic Royal Palace', 'Panoramic Views', 'Nearby Attractions'],
    description: 'An ancient rock fortress and UNESCO World Heritage Site with breathtaking views and historic significance.',
  },
  {
    id: 'mirissa-beach',
    type: 'destinations',
    title: 'Mirissa Beach',
    subtitle: 'Southern Province',
    meta: 'Beach · Whale watching',
    rating: '4.8',
    image: mirissa,
    highlights: ['Golden Beach', 'Whale Watching', 'Sunset Viewpoints', 'Luxury Villas'],
    description: 'A premium south-coast beach escape with turquoise water, palm-lined bays, and relaxed luxury stays.',
  },
  {
    id: 'ella-hills',
    type: 'destinations',
    title: 'Ella',
    subtitle: 'Uva Province',
    meta: 'Tea hills · Scenic train',
    rating: '4.7',
    image: ella,
    highlights: ['Tea Country', 'Nine Arch Bridge', 'Mountain Views', 'Cool Climate'],
    description: 'Lush hill-country landscapes, tea estates, boutique stays, and scenic railway experiences.',
  },
  {
    id: 'galle-fort',
    type: 'destinations',
    title: 'Galle',
    subtitle: 'Southern Province',
    meta: 'Fort · Lighthouse',
    rating: '4.7',
    image: galle,
    highlights: ['Colonial Fort', 'Lighthouse', 'Boutique Dining', 'Ocean Walks'],
    description: 'A coastal heritage city with refined boutique hotels, colonial lanes, and golden sunset walks.',
  },
  {
    id: 'heritance-kandalama',
    type: 'hotels',
    title: 'Heritance Kandalama',
    subtitle: 'Dambulla',
    meta: 'Luxury eco hotel',
    price: 'LKR 45,000 / night',
    rating: '4.8',
    image: heroSigiriya,
    highlights: ['Lake View', 'Infinity Pool', 'Fine Dining', 'Near Sigiriya'],
    description: 'A premium nature-integrated hotel experience close to Sigiriya and Dambulla cultural sites.',
  },
  {
    id: 'shangri-la-colombo',
    type: 'hotels',
    title: 'Shangri-La Colombo',
    subtitle: 'Colombo',
    meta: 'Oceanfront city luxury',
    price: 'LKR 85,000 / night',
    rating: '4.9',
    image: galle,
    highlights: ['Free WiFi', 'Pool', 'Spa', 'Gym'],
    description: 'Overlooking the Indian Ocean, Shangri-La Colombo offers luxury rooms, excellent dining, and world-class hospitality.',
  },
  {
    id: 'cape-weligama',
    type: 'hotels',
    title: 'Cape Weligama',
    subtitle: 'Weligama',
    meta: 'Clifftop resort',
    price: 'LKR 95,000 / night',
    rating: '4.8',
    image: mirissa,
    highlights: ['Ocean Villas', 'Private Pool', 'Spa', 'Beach Access'],
    description: 'A clifftop luxury resort on Sri Lanka’s south coast with refined villas and panoramic ocean views.',
  },
  {
    id: 'six-day-best',
    type: 'packages',
    title: '6D Best of Sri Lanka',
    subtitle: '6 Days / 5 Nights',
    meta: 'Culture · Beach · Hill country',
    price: 'LKR 125,000 / person',
    rating: '4.9',
    image: aiItinerary,
    highlights: ['Accommodation', 'Private Vehicle', 'Daily Breakfast', 'Sightseeing & Activities'],
    description: 'Explore the cultural triangle, scenic hills and stunning beaches in this perfectly curated Sri Lanka tour.',
  },
  {
    id: 'eight-day-culture',
    type: 'packages',
    title: '8D Culture & Nature',
    subtitle: '8 Days / 7 Nights',
    meta: 'Nature · Heritage',
    price: 'LKR 165,000 / person',
    rating: '4.8',
    image: ella,
    highlights: ['Heritage Route', 'Tea Country', 'Private Guide', 'Boutique Hotels'],
    description: 'A slower luxury journey through temples, tea hills, scenic routes and boutique stays.',
  },
  {
    id: 'land-cruiser',
    type: 'vehicles',
    title: 'Toyota Land Cruiser',
    subtitle: 'SUV · 7 Seats',
    meta: 'Luxury SUV',
    price: 'LKR 40,000 / day',
    rating: '4.9',
    image: vehicleRentals,
    highlights: ['AC', 'Diesel', 'Automatic', 'Insurance'],
    description: 'Powerful and reliable SUV perfect for city drives, hill country routes, and comfortable long-distance tours.',
  },
  {
    id: 'hiace',
    type: 'vehicles',
    title: 'Toyota Hiace',
    subtitle: 'Van · 12 Seats',
    meta: 'Group travel',
    price: 'LKR 25,000 / day',
    rating: '4.8',
    image: vehicleRentals,
    highlights: ['AC', 'Driver', 'Large Luggage', 'Family Friendly'],
    description: 'A comfortable premium van for families and groups exploring Sri Lanka with a chauffeur.',
  },
];

export function PremiumCatalogueScreen({ category, setScreen }: { category: Category; setScreen: (screen: Screen) => void }) {
  const title = category === 'destinations' ? 'Destinations' : category === 'hotels' ? 'Hotels' : category === 'packages' ? 'Packages' : 'Vehicles';
  const placeholder = category === 'destinations' ? 'Search destinations...' : category === 'hotels' ? 'Search hotels...' : category === 'packages' ? 'Search packages...' : 'Search vehicles...';
  const data = ITEMS.filter((item) => item.type === category);
  const [featured, ...rest] = data;
  const list = category === 'destinations' ? data : rest.length ? rest : data;

  return (
    <View style={styles.screen}>
      <TopBar title={title} onBack={() => setScreen('home')} />
      <SearchBar placeholder={placeholder} />
      {category === 'destinations' && <FilterRow filters={['All', 'Popular', 'Beaches', 'Culture', 'Nature']} />}
      {category !== 'destinations' && featured && <HeroCard item={featured} onPress={() => setScreen(category)} />}
      <View style={styles.listGap}>
        {list.map((item) => <CompactRow key={item.id} item={item} setScreen={setScreen} />)}
      </View>
    </View>
  );
}

export function PremiumDetailScreen({ category, setScreen }: { category: Category; setScreen: (screen: Screen) => void }) {
  const item = ITEMS.find((entry) => entry.type === category) || ITEMS[0];
  return (
    <View style={styles.screenNoPad}>
      <ImageBackground source={item.image} style={styles.detailHero} imageStyle={styles.detailHeroImage}>
        <LinearGradient colors={['rgba(0,0,0,0.15)', 'rgba(0,20,17,0.9)']} style={StyleSheet.absoluteFill} />
        <View style={styles.detailTop}><CircleButton icon="chevron-back" onPress={() => setScreen(category)} /><View style={styles.detailTopRight}><CircleButton icon="heart-outline" onPress={() => undefined} /><CircleButton icon="share-social-outline" onPress={() => undefined} /></View></View>
        <View style={styles.detailCopy}>
          <Text style={styles.detailTitle}>{item.title}</Text>
          <Text style={styles.detailSub}><Ionicons name="location-outline" size={14} /> {item.subtitle}</Text>
          <Text style={styles.detailRating}>★ {item.rating} {item.reviews ? `(${item.reviews})` : ''}</Text>
        </View>
      </ImageBackground>
      <View style={styles.detailPanel}>
        {item.price && <Text style={styles.priceBig}>{item.price}</Text>}
        <Text style={styles.detailSectionTitle}>Overview</Text>
        <Text style={styles.detailText}>{item.description}</Text>
        <Text style={styles.detailSectionTitle}>Highlights</Text>
        <View style={styles.highlights}>{item.highlights.map((highlight) => <View key={highlight} style={styles.highlight}><Ionicons name="checkmark" size={14} color="#f5b84b" /><Text style={styles.highlightText}>{highlight}</Text></View>)}</View>
        <Pressable style={styles.primaryButton}><Text style={styles.primaryButtonText}>{category === 'vehicles' || category === 'hotels' ? 'Book Now' : 'Explore Experiences'}</Text></Pressable>
      </View>
    </View>
  );
}

export function PremiumCrowdScreen() {
  return (
    <View style={styles.screen}>
      <TopBar title="Crowd Feed" subtitle="Share & discover moments" />
      <View style={styles.feedTabs}><Text style={styles.feedTabActive}>Trending</Text><Text style={styles.feedTab}>Following</Text><Text style={styles.postButton}>+ Post</Text></View>
      <View style={styles.feedCard}>
        <View style={styles.feedUser}><Image source={{ uri: avatar }} style={styles.feedAvatar} /><View><Text style={styles.feedName}>TravelWithSarah</Text><Text style={styles.feedMeta}>Mirissa Beach, Sri Lanka</Text></View><Text style={styles.feedTime}>2h</Text></View>
        <ImageBackground source={crowdFeed} style={styles.feedImage} imageStyle={styles.feedImageRadius} />
        <Text style={styles.feedTitle}>Sunset views in paradise 🇱🇰</Text>
        <Text style={styles.feedTags}>#srilanka #mirissa</Text>
        <View style={styles.feedActions}><Text style={styles.feedAction}>♡ 124</Text><Text style={styles.feedAction}>💬 12</Text><Text style={styles.feedAction}>↗</Text></View>
      </View>
    </View>
  );
}

export function PremiumProfileScreen() {
  return (
    <View style={styles.screen}>
      <View style={styles.profileHeader}>
        <Image source={{ uri: avatar }} style={styles.profileAvatar} />
        <View style={{ flex: 1 }}><Text style={styles.profileName}>Yasiru</Text><Text style={styles.member}>Premium Member</Text></View>
        <Ionicons name="settings-outline" size={22} color="#fff" />
      </View>
      <View style={styles.stats}><Stat value="23" label="Trips" /><Stat value="47" label="Favorites" /><Stat value="12" label="Reviews" /></View>
      <View style={styles.menuBox}>{['My Bookings', 'Favorites', 'Payment Methods', 'Notifications', 'Settings', 'Help & Support'].map((item, index) => <View key={item} style={[styles.menuRow, index === 5 && { borderBottomWidth: 0 }]}><Text style={styles.menuText}>{item}</Text><Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.55)" /></View>)}</View>
    </View>
  );
}

export function PremiumMapScreen({ setScreen }: { setScreen: (screen: Screen) => void }) {
  return (
    <View style={styles.screen}>
      <TopBar title="Sri Lanka Map" onBack={() => setScreen('home')} />
      <FilterRow filters={['All', 'Attractions', 'Beaches', 'Hotels']} />
      <ImageBackground source={ella} style={styles.mapCard} imageStyle={styles.mapImage}>
        <LinearGradient colors={['rgba(0,0,0,0.05)', 'rgba(0,25,21,0.55)']} style={StyleSheet.absoluteFill} />
        {['9', '6', '14', '10', '7'].map((pin, index) => <View key={pin} style={[styles.mapPin, { top: 60 + index * 58, left: 42 + (index % 2) * 190 }]}><Text style={styles.mapPinText}>{pin}</Text></View>)}
      </ImageBackground>
      <View style={styles.mapPreview}><Image source={mirissa} style={styles.mapThumb} /><View style={{ flex: 1 }}><Text style={styles.mapTitle}>Mirissa Beach</Text><Text style={styles.mapSub}>Beach · Southern Province</Text></View><Text style={styles.mapRating}>★ 4.8</Text></View>
    </View>
  );
}

function TopBar({ title, subtitle, onBack }: { title: string; subtitle?: string; onBack?: () => void }) {
  return <View style={styles.topBar}>{onBack ? <CircleButton icon="chevron-back" onPress={onBack} /> : <View style={{ width: 38 }} />}<View style={{ flex: 1, alignItems: 'center' }}><Text style={styles.topTitle}>{title}</Text>{subtitle && <Text style={styles.topSub}>{subtitle}</Text>}</View><View style={{ width: 38 }} /></View>;
}

function SearchBar({ placeholder }: { placeholder: string }) {
  return <View style={styles.search}><Ionicons name="search-outline" size={18} color="rgba(255,255,255,0.7)" /><Text style={styles.searchText}>{placeholder}</Text><Ionicons name="options-outline" size={18} color="#f5b84b" /></View>;
}

function FilterRow({ filters }: { filters: string[] }) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>{filters.map((filter, index) => <Text key={filter} style={index === 0 ? styles.filterActive : styles.filter}>{filter}</Text>)}</ScrollView>;
}

function HeroCard({ item, onPress }: { item: PremiumItem; onPress: () => void }) {
  return <Pressable onPress={onPress} style={styles.heroCard}><ImageBackground source={item.image} style={styles.heroCardImage} imageStyle={styles.heroCardRadius}><LinearGradient colors={['rgba(0,0,0,0.05)', 'rgba(0,20,17,0.78)']} style={StyleSheet.absoluteFill} /><View style={styles.heroCardCopy}><Text style={styles.heroCardTitle}>{item.title}</Text><Text style={styles.heroCardMeta}>{item.subtitle}</Text>{item.price && <Text style={styles.price}>{item.price}</Text>}</View></ImageBackground></Pressable>;
}

function CompactRow({ item, setScreen }: { item: PremiumItem; setScreen: (screen: Screen) => void }) {
  return <Pressable onPress={() => setScreen(item.type)} style={styles.rowCard}><Image source={item.image} style={styles.rowImage} /><View style={{ flex: 1 }}><Text style={styles.rowTitle}>{item.title}</Text><Text style={styles.rowSub}>{item.subtitle}</Text>{item.price && <Text style={styles.rowPrice}>{item.price}</Text>}</View><View style={styles.rowRating}><Text style={styles.rowRatingText}>★ {item.rating}</Text></View></Pressable>;
}

function CircleButton({ icon, onPress }: { icon: keyof typeof Ionicons.glyphMap; onPress: () => void }) {
  return <Pressable onPress={onPress} style={styles.circleButton}><Ionicons name={icon} size={20} color="#fff" /></Pressable>;
}

function Stat({ value, label }: { value: string; label: string }) {
  return <View style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 120 },
  screenNoPad: { paddingBottom: 120 },
  topBar: { height: 44, flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  topTitle: { color: '#fff', fontSize: 17, fontWeight: '800' },
  topSub: { color: 'rgba(255,255,255,0.62)', fontSize: 11, marginTop: 2 },
  circleButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.10)', alignItems: 'center', justifyContent: 'center' },
  search: { height: 44, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(255,255,255,0.055)', paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 12 },
  searchText: { color: 'rgba(255,255,255,0.55)', fontSize: 12, flex: 1 },
  filters: { gap: 8, paddingBottom: 14 },
  filter: { color: '#fff', fontSize: 11, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  filterActive: { color: '#071512', fontSize: 11, fontWeight: '900', paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999, backgroundColor: '#f4b744', overflow: 'hidden' },
  heroCard: { height: 190, borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(244,183,68,0.32)', marginBottom: 14 },
  heroCardImage: { flex: 1 },
  heroCardRadius: { borderRadius: 18 },
  heroCardCopy: { position: 'absolute', left: 16, right: 16, bottom: 16 },
  heroCardTitle: { color: '#fff', fontSize: 26, fontFamily: 'serif', fontWeight: '700' },
  heroCardMeta: { color: 'rgba(255,255,255,0.75)', marginTop: 4, fontSize: 12 },
  price: { color: '#f4b744', marginTop: 8, fontSize: 16, fontWeight: '900' },
  listGap: { gap: 10 },
  rowCard: { minHeight: 94, borderRadius: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 9, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowImage: { width: 88, height: 74, borderRadius: 12 },
  rowTitle: { color: '#fff', fontSize: 14, fontWeight: '800' },
  rowSub: { color: 'rgba(255,255,255,0.62)', fontSize: 11, marginTop: 4 },
  rowPrice: { color: '#f4b744', fontSize: 12, marginTop: 5, fontWeight: '800' },
  rowRating: { alignSelf: 'flex-start', backgroundColor: 'rgba(0,0,0,0.35)', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 5 },
  rowRatingText: { color: '#f4b744', fontSize: 11, fontWeight: '900' },
  detailHero: { height: 410 },
  detailHeroImage: { borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  detailTop: { paddingHorizontal: 18, paddingTop: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  detailTopRight: { flexDirection: 'row', gap: 10 },
  detailCopy: { position: 'absolute', left: 22, right: 22, bottom: 30 },
  detailTitle: { color: '#fff', fontSize: 27, fontWeight: '800' },
  detailSub: { color: 'rgba(255,255,255,0.80)', marginTop: 7, fontSize: 13 },
  detailRating: { color: '#f4b744', marginTop: 10, fontWeight: '900' },
  detailPanel: { paddingHorizontal: 22, paddingTop: 18 },
  priceBig: { color: '#f4b744', fontSize: 21, fontWeight: '900', marginBottom: 18 },
  detailSectionTitle: { color: '#fff', fontSize: 17, fontWeight: '800', marginTop: 12 },
  detailText: { color: 'rgba(255,255,255,0.68)', lineHeight: 21, marginTop: 8, fontSize: 13 },
  highlights: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  highlight: { width: '47%', flexDirection: 'row', alignItems: 'center', gap: 7 },
  highlightText: { color: 'rgba(255,255,255,0.78)', fontSize: 12 },
  primaryButton: { height: 52, borderRadius: 14, backgroundColor: '#f4b744', alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  primaryButtonText: { color: '#071512', fontWeight: '900' },
  feedTabs: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  feedTabActive: { color: '#071512', backgroundColor: '#f4b744', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9, overflow: 'hidden', fontWeight: '900' },
  feedTab: { color: '#fff', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9, overflow: 'hidden' },
  postButton: { marginLeft: 'auto', color: '#071512', backgroundColor: '#f4b744', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9, overflow: 'hidden', fontWeight: '900' },
  feedCard: { borderRadius: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 12 },
  feedUser: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  feedAvatar: { width: 34, height: 34, borderRadius: 17 },
  feedName: { color: '#fff', fontWeight: '800', fontSize: 13 },
  feedMeta: { color: 'rgba(255,255,255,0.55)', fontSize: 10 },
  feedTime: { marginLeft: 'auto', color: '#f4b744', fontSize: 11 },
  feedImage: { height: 220, borderRadius: 15, overflow: 'hidden' },
  feedImageRadius: { borderRadius: 15 },
  feedTitle: { color: '#fff', fontSize: 15, fontWeight: '800', marginTop: 12 },
  feedTags: { color: '#f4b744', fontSize: 12, marginTop: 4 },
  feedActions: { flexDirection: 'row', gap: 24, marginTop: 14 },
  feedAction: { color: 'rgba(255,255,255,0.78)' },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 10 },
  profileAvatar: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: '#f4b744' },
  profileName: { color: '#fff', fontSize: 20, fontWeight: '900' },
  member: { color: '#f4b744', marginTop: 3, fontSize: 12 },
  stats: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 28 },
  stat: { alignItems: 'center' },
  statValue: { color: '#fff', fontSize: 19, fontWeight: '900' },
  statLabel: { color: 'rgba(255,255,255,0.55)', fontSize: 11, marginTop: 4 },
  menuBox: { borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(255,255,255,0.055)' },
  menuRow: { minHeight: 49, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  menuText: { color: '#fff', flex: 1 },
  mapCard: { height: 455, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(244,183,68,0.22)' },
  mapImage: { borderRadius: 20 },
  mapPin: { position: 'absolute', width: 33, height: 33, borderRadius: 17, backgroundColor: 'rgba(0,26,22,0.90)', borderWidth: 1, borderColor: '#f4b744', alignItems: 'center', justifyContent: 'center' },
  mapPinText: { color: '#fff', fontWeight: '900' },
  mapPreview: { marginTop: -86, marginHorizontal: 14, borderRadius: 16, backgroundColor: 'rgba(0,20,17,0.92)', borderWidth: 1, borderColor: 'rgba(244,183,68,0.22)', padding: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
  mapThumb: { width: 64, height: 54, borderRadius: 11 },
  mapTitle: { color: '#fff', fontWeight: '900' },
  mapSub: { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginTop: 4 },
  mapRating: { color: '#f4b744', fontWeight: '900' },
});
