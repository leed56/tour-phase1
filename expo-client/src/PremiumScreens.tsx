import { useState } from 'react';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { rentalVehicles, type RentalVehicle } from './VehicleRentalMock';
import { Image, ImageBackground, ImageSourcePropType, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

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
];

export function PremiumCatalogueScreen({ category, setScreen, onSelectItem }: { category: Category; setScreen: (screen: Screen) => void; onSelectItem?: (itemId: string) => void }) {
  const [searchQuery, setSearchQuery] = useState('');
  const title = category === 'destinations' ? 'Destinations' : category === 'hotels' ? 'Hotels' : category === 'packages' ? 'Packages' : 'Vehicles';
  const placeholder = category === 'destinations' ? 'Search destinations...' : category === 'hotels' ? 'Search hotels...' : category === 'packages' ? 'Search packages...' : 'Search vehicles...';
  
  const data = ITEMS.filter((item) => item.type === category);
  const filteredData = data.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const [featured, ...rest] = filteredData;
  const list = category === 'destinations' ? filteredData : rest.length ? rest : filteredData;

  return (
    <View style={styles.screen}>
      <TopBar title={title} onBack={() => setScreen('home')} />
      <SearchBar placeholder={placeholder} value={searchQuery} onChangeText={setSearchQuery} />
      {category === 'destinations' && <FilterRow filters={['All', 'Popular', 'Beaches', 'Culture', 'Nature']} />}
      {category !== 'destinations' && featured && <HeroCard item={featured} onPress={() => {
        if (onSelectItem) onSelectItem(featured.id);
        setScreen(category);
      }} />}
      <View style={styles.listGap}>
        {list.map((item) => <CompactRow key={item.id} item={item} setScreen={(screenName) => {
          if (onSelectItem) onSelectItem(item.id);
          setScreen(screenName);
        }} />)}
      </View>
    </View>
  );
}

export function PremiumDetailScreen({ category, itemId, setScreen }: { category: Category; itemId?: string; setScreen: (screen: Screen) => void }) {
  const item = ITEMS.find((entry) => entry.id === itemId) || ITEMS.find((entry) => entry.type === category) || ITEMS[0];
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

// ─── Vehicle Category Filter Tabs ─────────────────────────────────────────────
const VEHICLE_FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'luxury', label: '💎 Luxury' },
  { key: 'suv', label: '🏔 SUV' },
  { key: 'van', label: '🚐 Van' },
  { key: 'car', label: '🚗 Sedan' },
  { key: 'minivan', label: '👨‍👩‍👧 Family' },
  { key: 'tuk', label: '🛺 Tuk-Tuk' },
] as const;

type VehicleFilterKey = (typeof VEHICLE_FILTER_TABS)[number]['key'];

const CATEGORY_COLORS: Record<string, string> = {
  luxury: '#c9a227',
  suv: '#2da88e',
  van: '#5c6bc0',
  car: '#26a69a',
  minivan: '#7e57c2',
  tuk: '#e67e22',
};

export function VehicleRentalScreen({ setScreen }: { setScreen: (screen: Screen) => void }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<VehicleFilterKey>('all');
  const [selectedVehicle, setSelectedVehicle] = useState<RentalVehicle | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [favourites, setFavourites] = useState<Set<string>>(new Set());

  const filtered = rentalVehicles.filter((v) => {
    const matchesFilter = activeFilter === 'all' || v.category === activeFilter;
    const matchesSearch =
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.features.some((f) => f.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const toggleFav = (id: string) => {
    setFavourites((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  if (selectedVehicle) {
    return (
      <ScrollView style={{ backgroundColor: '#071512' }} contentContainerStyle={{ paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        {/* Hero Image Gallery */}
        <View style={{ height: 320, backgroundColor: '#000' }}>
          <Image source={{ uri: selectedVehicle.galleryImages[galleryIndex] }} style={{ width: '100%', height: 320 }} resizeMode="cover" />
          <LinearGradient colors={['rgba(0,0,0,0.05)', 'rgba(7,21,18,0.95)']} style={StyleSheet.absoluteFill} />
          {/* Back */}
          <View style={{ position: 'absolute', top: 14, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
            <CircleButton icon="chevron-back" onPress={() => { setSelectedVehicle(null); setGalleryIndex(0); }} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <CircleButton icon={favourites.has(selectedVehicle.id) ? 'heart' : 'heart-outline'} onPress={() => toggleFav(selectedVehicle.id)} />
              <CircleButton icon="share-social-outline" onPress={() => undefined} />
            </View>
          </View>
          {/* Gallery dots */}
          <View style={{ position: 'absolute', bottom: 60, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
            {selectedVehicle.galleryImages.map((_, i) => (
              <Pressable key={i} onPress={() => setGalleryIndex(i)}>
                <View style={{ width: i === galleryIndex ? 22 : 8, height: 8, borderRadius: 4, backgroundColor: i === galleryIndex ? '#f4b744' : 'rgba(255,255,255,0.35)' }} />
              </Pressable>
            ))}
          </View>
          {/* Title overlay */}
          <View style={{ position: 'absolute', bottom: 18, left: 18, right: 18 }}>
            {selectedVehicle.badge && (
              <View style={{ backgroundColor: '#f4b744', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 6 }}>
                <Text style={{ color: '#071512', fontSize: 10, fontWeight: '900' }}>{selectedVehicle.badge}</Text>
              </View>
            )}
            <Text style={{ color: '#fff', fontSize: 24, fontWeight: '900' }}>{selectedVehicle.name}</Text>
          </View>
        </View>

        {/* Gallery thumbnails */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 18, paddingVertical: 12 }}>
          {selectedVehicle.galleryImages.map((uri, i) => (
            <Pressable key={i} onPress={() => setGalleryIndex(i)}>
              <Image source={{ uri }} style={{ width: 80, height: 60, borderRadius: 10, borderWidth: i === galleryIndex ? 2 : 0, borderColor: '#f4b744' }} resizeMode="cover" />
            </Pressable>
          ))}
        </ScrollView>

        {/* Info cards row */}
        <View style={{ flexDirection: 'row', paddingHorizontal: 18, gap: 10, marginBottom: 16 }}>
          <View style={styles.vInfoBadge}><Ionicons name="people-outline" size={16} color="#f4b744" /><Text style={styles.vInfoText}>{selectedVehicle.seats} Seats</Text></View>
          <View style={styles.vInfoBadge}><Ionicons name="settings-outline" size={16} color="#f4b744" /><Text style={styles.vInfoText}>{selectedVehicle.transmission}</Text></View>
          <View style={styles.vInfoBadge}><Ionicons name="leaf-outline" size={16} color="#f4b744" /><Text style={styles.vInfoText}>{selectedVehicle.fuel}</Text></View>
          <View style={styles.vInfoBadge}><Ionicons name="person-outline" size={16} color="#f4b744" /><Text style={styles.vInfoText}>{selectedVehicle.includesDriver ? 'Driver' : 'Self-Drive'}</Text></View>
        </View>

        {/* Pricing card */}
        <View style={{ marginHorizontal: 18, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(244,183,68,0.35)', backgroundColor: 'rgba(244,183,68,0.08)', padding: 18, marginBottom: 16 }}>
          <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: '700', marginBottom: 4 }}>RENTAL RATE</Text>
          <Text style={{ color: '#f4b744', fontSize: 26, fontWeight: '900' }}>{selectedVehicle.pricePerDay}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 2 }}>≈ {selectedVehicle.priceUSD} · Includes taxes & fees</Text>
          <View style={{ flexDirection: 'row', marginTop: 14, gap: 10 }}>
            <Pressable style={[styles.primaryButton, { flex: 1, height: 46 }]}>
              <Text style={styles.primaryButtonText}>Reserve Now</Text>
            </Pressable>
            <Pressable style={{ width: 46, height: 46, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(244,183,68,0.5)', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="chatbubble-outline" size={20} color="#f4b744" />
            </Pressable>
          </View>
        </View>

        {/* Description */}
        <View style={{ paddingHorizontal: 18, marginBottom: 16 }}>
          <Text style={styles.detailSectionTitle}>About This Vehicle</Text>
          <Text style={styles.detailText}>{selectedVehicle.description}</Text>
        </View>

        {/* Features */}
        <View style={{ paddingHorizontal: 18 }}>
          <Text style={styles.detailSectionTitle}>What's Included</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {selectedVehicle.features.map((feature) => (
              <View key={feature} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 }}>
                <Ionicons name="checkmark-circle" size={14} color="#f4b744" />
                <Text style={{ color: '#fff', fontSize: 12 }}>{feature}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Rating */}
        <View style={{ paddingHorizontal: 18, marginTop: 20 }}>
          <Text style={styles.detailSectionTitle}>Customer Rating</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 }}>
            <Text style={{ color: '#f4b744', fontSize: 48, fontWeight: '900' }}>{selectedVehicle.rating}</Text>
            <View>
              <Text style={{ color: '#f4b744', fontSize: 18 }}>{'★'.repeat(Math.floor(Number(selectedVehicle.rating)))}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 4 }}>Based on 40+ reviews</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={styles.screen}>
      <TopBar title="Vehicle Rentals" subtitle="Premium fleet · 20 vehicles" onBack={() => setScreen('home')} />

      {/* Search */}
      <SearchBar placeholder="Search by name, type, or feature..." value={searchQuery} onChangeText={setSearchQuery} />

      {/* Filter tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 14 }} style={{ marginBottom: 4 }}>
        {VEHICLE_FILTER_TABS.map((tab) => (
          <Pressable key={tab.key} onPress={() => setActiveFilter(tab.key)}>
            <Text style={activeFilter === tab.key ? styles.filterActive : styles.filter}>{tab.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingBottom: 140 }}>
        {filtered.length === 0 && (
          <View style={{ paddingTop: 40, alignItems: 'center' }}>
            <Ionicons name="car-outline" size={42} color="rgba(255,255,255,0.2)" />
            <Text style={{ color: 'rgba(255,255,255,0.4)', marginTop: 12 }}>No vehicles found</Text>
          </View>
        )}
        {filtered.map((vehicle) => (
          <Pressable key={vehicle.id} onPress={() => { setSelectedVehicle(vehicle); setGalleryIndex(0); }} style={styles.vCard}>
            {/* Main image */}
            <Image source={{ uri: vehicle.image }} style={styles.vCardImage} resizeMode="cover" />
            <LinearGradient
              colors={['rgba(0,0,0,0)', 'rgba(7,21,18,0.88)']}
              style={{ ...StyleSheet.absoluteFillObject, borderRadius: 18 }}
            />

            {/* Badge */}
            {vehicle.badge && (
              <View style={styles.vBadge}>
                <Text style={styles.vBadgeText}>{vehicle.badge}</Text>
              </View>
            )}

            {/* Category chip */}
            <View style={[styles.vCategoryChip, { backgroundColor: CATEGORY_COLORS[vehicle.category] || '#2da88e' }]}>
              <Text style={styles.vCategoryText}>{vehicle.category.toUpperCase()}</Text>
            </View>

            {/* Fav button */}
            <Pressable style={styles.vFavBtn} onPress={(e) => { e.stopPropagation(); toggleFav(vehicle.id); }}>
              <Ionicons name={favourites.has(vehicle.id) ? 'heart' : 'heart-outline'} size={16} color={favourites.has(vehicle.id) ? '#e74c3c' : '#fff'} />
            </Pressable>

            {/* Content */}
            <View style={styles.vCardContent}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View style={{ flex: 1, marginRight: 10 }}>
                  <Text style={styles.vCardName} numberOfLines={1}>{vehicle.name}</Text>
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 4, flexWrap: 'wrap' }}>
                    <View style={styles.vMiniChip}><Ionicons name="people-outline" size={11} color="rgba(255,255,255,0.7)" /><Text style={styles.vMiniChipText}>{vehicle.seats} seats</Text></View>
                    <View style={styles.vMiniChip}><Ionicons name="leaf-outline" size={11} color="rgba(255,255,255,0.7)" /><Text style={styles.vMiniChipText}>{vehicle.fuel}</Text></View>
                    <View style={styles.vMiniChip}><Text style={styles.vMiniChipText}>{vehicle.includesDriver ? '🧑‍✈️ Driver' : '🔑 Self-Drive'}</Text></View>
                  </View>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.vRating}>★ {vehicle.rating}</Text>
                </View>
              </View>

              {/* Features preview */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginTop: 10 }}>
                {vehicle.features.slice(0, 4).map((feature) => (
                  <View key={feature} style={styles.vFeatureChip}>
                    <Text style={styles.vFeatureChipText}>{feature}</Text>
                  </View>
                ))}
              </ScrollView>

              {/* Price row */}
              <View style={styles.vPriceRow}>
                <View>
                  <Text style={styles.vPrice}>{vehicle.pricePerDay}</Text>
                  <Text style={styles.vPriceUSD}>{vehicle.priceUSD}</Text>
                </View>
                <View style={styles.vBookBtn}>
                  <Text style={styles.vBookBtnText}>View & Book</Text>
                  <Ionicons name="arrow-forward" size={14} color="#071512" />
                </View>
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

type FeedPost = {
  id: string;
  avatar: string;
  username: string;
  location: string;
  time: string;
  image: string;
  title: string;
  tags: string;
  likes: number;
  commentsCount: number;
  comments: { user: string; text: string }[];
  isLiked?: boolean;
};

const INITIAL_POSTS: FeedPost[] = [
  {
    id: 'post-1',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    username: 'TravelWithSarah',
    location: 'Mirissa Beach, Southern Province',
    time: '2h ago',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
    title: 'Watching the sky turn into liquid gold over Mirissa! The coconut trees add the absolute perfect silhouette 🌴🇱🇰',
    tags: '#srilanka #mirissa #sunset #beachlife #paradise',
    likes: 382,
    commentsCount: 2,
    comments: [
      { user: 'NomadChris', text: 'This is absolutely stunning Sarah! Is Coconut Tree Hill nearby?' },
      { user: 'ElenaTravels', text: 'Stunning! I am visiting next week, can’t wait!' }
    ]
  },
  {
    id: 'post-2',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    username: 'MaxHeritage',
    location: 'Sigiriya Rock Fortress, Central Province',
    time: '4h ago',
    image: 'https://images.unsplash.com/photo-1578351710492-91307b22a089?w=800',
    title: 'Climbed the 1,200 steps at sunrise. Breathtaking views, ancient frescoes, and engineering from the 5th century that blows your mind!',
    tags: '#sigiriya #unesco #heritage #history #wanderlust',
    likes: 512,
    commentsCount: 2,
    comments: [
      { user: 'LaraCroft', text: 'Incredible engineering! Did you hire a private guide?' },
      { user: 'MaxHeritage', text: '@LaraCroft Yes, Ceylon Royal Travels hooked us up with an elite private guide!' }
    ]
  },
  {
    id: 'post-3',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    username: 'AriaInMist',
    location: 'Nine Arch Bridge, Ella',
    time: '1d ago',
    image: 'https://images.unsplash.com/photo-1542856391-010fb87dcfed?w=800',
    title: 'Caught the iconic blue train crossing the Nine Arch Bridge! A mist rolled in right as the train blew its whistle. Pure magic! ✨🚂',
    tags: '#ella #ninearchbridge #srilankatrains #mistyhills #nature',
    likes: 429,
    commentsCount: 1,
    comments: [
      { user: 'RailFan', text: 'What a perfect shot with the blue train contrast!' }
    ]
  },
  {
    id: 'post-4',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    username: 'OliverSafaris',
    location: 'Yala National Park, Southern Province',
    time: '2d ago',
    image: 'https://images.unsplash.com/photo-1575550959106-5a7defe28b56?w=800',
    title: 'Incredible luck today! Spotted a male leopard resting majestically on a tree limb right before sunset. What a wild island!',
    tags: '#yala #safari #leopard #srilankawildlife #naturephotography',
    likes: 673,
    commentsCount: 1,
    comments: [
      { user: 'WildLens', text: 'This is National Geographic quality! What lens was this?' }
    ]
  }
];

export function PremiumCrowdScreen() {
  const [posts, setPosts] = useState<FeedPost[]>(INITIAL_POSTS);
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [newCommentTexts, setNewCommentTexts] = useState<Record<string, string>>({});
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostLocation, setNewPostLocation] = useState('Colombo');
  const [newPostTags, setNewPostTags] = useState('#srilanka');
  const [newPostImage, setNewPostImage] = useState('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800');

  const handleLike = (postId: string) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId
          ? {
              ...post,
              isLiked: !post.isLiked,
              likes: post.isLiked ? post.likes - 1 : post.likes + 1,
            }
          : post
      )
    );
  };

  const toggleComments = (postId: string) => {
    setExpandedComments((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const submitComment = (postId: string) => {
    const text = newCommentTexts[postId];
    if (!text || !text.trim()) return;

    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id === postId) {
          return {
            ...post,
            commentsCount: post.commentsCount + 1,
            comments: [...post.comments, { user: 'Yasiru', text: text.trim() }],
          };
        }
        return post;
      })
    );
    setNewCommentTexts((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleCreatePost = () => {
    if (!newPostTitle.trim()) return;
    const newPost: FeedPost = {
      id: `post-${Date.now()}`,
      avatar: 'https://i.pravatar.cc/120?img=12',
      username: 'Yasiru',
      location: newPostLocation,
      time: 'Just now',
      image: newPostImage || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
      title: newPostTitle,
      tags: newPostTags.startsWith('#') ? newPostTags : `#${newPostTags}`,
      likes: 1,
      commentsCount: 0,
      comments: [],
      isLiked: true,
    };
    setPosts([newPost, ...posts]);
    setNewPostTitle('');
    setNewPostTags('#srilanka');
    setShowCreateModal(false);
  };

  return (
    <View style={styles.screen}>
      <TopBar title="Crowd Feed" subtitle="Share & discover moments" />
      <View style={styles.feedTabs}>
        <Text style={styles.feedTabActive}>Trending</Text>
        <Text style={styles.feedTab}>Following</Text>
        <Pressable onPress={() => setShowCreateModal(true)}>
          <Text style={styles.postButton}>+ Post</Text>
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 20, paddingBottom: 150 }}>
        {posts.map((post) => (
          <View key={post.id} style={styles.feedCard}>
            <View style={styles.feedUser}>
              <Image source={{ uri: post.avatar }} style={styles.feedAvatar} />
              <View>
                <Text style={styles.feedName}>{post.username}</Text>
                <Text style={styles.feedMeta}>{post.location}</Text>
              </View>
              <Text style={styles.feedTime}>{post.time}</Text>
            </View>

            <ImageBackground source={{ uri: post.image }} style={styles.feedImage} imageStyle={styles.feedImageRadius}>
              <LinearGradient colors={['rgba(0,0,0,0.02)', 'rgba(0,18,15,0.72)']} style={StyleSheet.absoluteFill} />
            </ImageBackground>

            <Text style={styles.feedTitle}>{post.title}</Text>
            <Text style={styles.feedTags}>{post.tags}</Text>

            <View style={styles.feedActions}>
              <Pressable onPress={() => handleLike(post.id)} style={styles.actionItem}>
                <Ionicons name={post.isLiked ? 'heart' : 'heart-outline'} size={18} color={post.isLiked ? '#e74c3c' : '#fff'} />
                <Text style={[styles.feedAction, post.isLiked && { color: '#e74c3c', fontWeight: '800' }]}>{post.likes}</Text>
              </Pressable>
              <Pressable onPress={() => toggleComments(post.id)} style={styles.actionItem}>
                <Ionicons name="chatbubble-outline" size={17} color="#fff" />
                <Text style={styles.feedAction}>{post.commentsCount}</Text>
              </Pressable>
              <Pressable style={styles.actionItem}>
                <Ionicons name="share-social-outline" size={17} color="#fff" />
              </Pressable>
            </View>

            {expandedComments[post.id] && (
              <View style={styles.commentsSection}>
                <View style={styles.commentList}>
                  {post.comments.map((comment, index) => (
                    <View key={index} style={styles.commentRow}>
                      <Text style={styles.commentUser}>{comment.user}: </Text>
                      <Text style={styles.commentText}>{comment.text}</Text>
                    </View>
                  ))}
                  {post.comments.length === 0 && (
                    <Text style={styles.noComments}>No comments yet. Be the first to reply!</Text>
                  )}
                </View>
                <View style={styles.commentInputRow}>
                  <TextInput
                    value={newCommentTexts[post.id] || ''}
                    onChangeText={(text) => setNewCommentTexts({ ...newCommentTexts, [post.id]: text })}
                    placeholder="Write a comment..."
                    placeholderTextColor="rgba(255,255,255,0.4)"
                    style={styles.commentInput}
                  />
                  <Pressable onPress={() => submitComment(post.id)} style={styles.commentSendBtn}>
                    <Text style={styles.commentSendText}>Send</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      {showCreateModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Share Travel Moment</Text>
              <Pressable onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color="#fff" />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={{ gap: 14 }} style={{ maxHeight: 420 }}>
              <View>
                <Text style={styles.label}>Where are you? (Location)</Text>
                <TextInput
                  value={newPostLocation}
                  onChangeText={setNewPostLocation}
                  placeholder="e.g. Ella Nine Arch, Sri Lanka"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  style={styles.modalInput}
                />
              </View>

              <View>
                <Text style={styles.label}>Caption (What’s happening?)</Text>
                <TextInput
                  value={newPostTitle}
                  onChangeText={setNewPostTitle}
                  placeholder="Describe your premium travel moment..."
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  multiline
                  style={[styles.modalInput, { minHeight: 80, textAlignVertical: 'top' }]}
                />
              </View>

              <View>
                <Text style={styles.label}>Tags</Text>
                <TextInput
                  value={newPostTags}
                  onChangeText={setNewPostTags}
                  placeholder="#srilanka #travel #paradise"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  style={styles.modalInput}
                />
              </View>

              <View>
                <Text style={styles.label}>Featured Photo URL</Text>
                <TextInput
                  value={newPostImage}
                  onChangeText={setNewPostImage}
                  placeholder="Paste Unsplash or direct image URL..."
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  style={styles.modalInput}
                />
              </View>
            </ScrollView>

            <Pressable onPress={handleCreatePost} style={styles.modalPostBtn}>
              <Text style={styles.modalPostText}>Share to Royal Feed</Text>
            </Pressable>
          </View>
        </View>
      )}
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

function SearchBar({ placeholder, value, onChangeText }: { placeholder: string; value: string; onChangeText: (text: string) => void }) {
  return (
    <View style={styles.search}>
      <Ionicons name="search-outline" size={18} color="rgba(255,255,255,0.7)" />
      <TextInput
        style={styles.searchInput}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="rgba(255,255,255,0.4)"
        autoCapitalize="none"
      />
      {value ? <Pressable onPress={() => onChangeText('')}><Ionicons name="close-circle" size={16} color="rgba(255,255,255,0.6)" /></Pressable> : null}
      <Ionicons name="options-outline" size={18} color="#f5b84b" />
    </View>
  );
}

function FilterRow({ filters }: { filters: string[] }) {
  const [active, setActive] = useState(filters[0]);
  return (
    <View style={{ marginBottom: 12 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {filters.map((filter) => (
          <Pressable key={filter} onPress={() => setActive(filter)}>
            <Text style={active === filter ? styles.filterActive : styles.filter}>{filter}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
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
  searchInput: { color: '#fff', fontSize: 12, flex: 1, padding: 0 },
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
  feedTitle: { color: '#fff', fontSize: 14, fontWeight: '600', marginTop: 12, lineHeight: 20 },
  feedTags: { color: '#f4b744', fontSize: 12, marginTop: 4 },
  feedActions: { flexDirection: 'row', gap: 24, marginTop: 14 },
  feedAction: { color: 'rgba(255,255,255,0.78)', fontSize: 12, marginLeft: 6 },
  actionItem: { flexDirection: 'row', alignItems: 'center' },
  commentsSection: { marginTop: 14, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)', paddingTop: 12 },
  commentList: { gap: 10, marginBottom: 12 },
  commentRow: { flexDirection: 'row', alignItems: 'flex-start', flexWrap: 'wrap' },
  commentUser: { color: '#f4b744', fontWeight: '800', fontSize: 12 },
  commentText: { color: '#fff', fontSize: 12, flexShrink: 1 },
  noComments: { color: 'rgba(255,255,255,0.4)', fontSize: 11, fontStyle: 'italic' },
  commentInputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  commentInput: { flex: 1, height: 38, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.04)', color: '#fff', paddingHorizontal: 12, fontSize: 12 },
  commentSendBtn: { backgroundColor: '#f4b744', paddingHorizontal: 14, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  commentSendText: { color: '#071512', fontWeight: '900', fontSize: 12 },
  modalOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000, justifyContent: 'center', padding: 18 },
  modalContent: { backgroundColor: '#00251f', borderRadius: 24, borderWidth: 1, borderColor: '#f4b744', padding: 20, gap: 14 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)', paddingBottom: 12 },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: '900' },
  label: { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginBottom: 4, fontWeight: '700' },
  modalInput: { height: 42, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.04)', color: '#fff', paddingHorizontal: 12, fontSize: 13 },
  modalPostBtn: { backgroundColor: '#f4b744', height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  modalPostText: { color: '#071512', fontWeight: '900', fontSize: 14 },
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
  // Vehicle rental styles
  vCard: { borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: '#0a1c19', minHeight: 300 },
  vCardImage: { width: '100%', height: 185, borderRadius: 0 },
  vBadge: { position: 'absolute', top: 12, left: 12, backgroundColor: '#f4b744', borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4 },
  vBadgeText: { color: '#071512', fontSize: 10, fontWeight: '900' },
  vCategoryChip: { position: 'absolute', top: 12, right: 50, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4 },
  vCategoryText: { color: '#fff', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  vFavBtn: { position: 'absolute', top: 10, right: 12, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' },
  vCardContent: { padding: 14, paddingTop: 10 },
  vCardName: { color: '#fff', fontSize: 16, fontWeight: '900' },
  vMiniChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  vMiniChipText: { color: 'rgba(255,255,255,0.75)', fontSize: 10 },
  vRating: { color: '#f4b744', fontWeight: '900', fontSize: 13 },
  vFeatureChip: { backgroundColor: 'rgba(244,183,68,0.12)', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: 'rgba(244,183,68,0.2)' },
  vFeatureChipText: { color: 'rgba(255,255,255,0.85)', fontSize: 11 },
  vPriceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)' },
  vPrice: { color: '#f4b744', fontSize: 17, fontWeight: '900' },
  vPriceUSD: { color: 'rgba(255,255,255,0.5)', fontSize: 10, marginTop: 2 },
  vBookBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#f4b744', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 9 },
  vBookBtnText: { color: '#071512', fontWeight: '900', fontSize: 12 },
  vInfoBadge: { flex: 1, alignItems: 'center', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(244,183,68,0.2)', backgroundColor: 'rgba(244,183,68,0.07)', paddingVertical: 10, gap: 4 },
  vInfoText: { color: 'rgba(255,255,255,0.75)', fontSize: 10, fontWeight: '700', textAlign: 'center' },
});
