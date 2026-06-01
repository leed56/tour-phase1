import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, ImageBackground, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { saveBookingRequest } from './BookingStorage';
import { canUsePremiumHotelAi, findCheapestHotelsNearPoi, pois, vehicles } from './PoiHotelVehicleData';
import { getVerifiedPoiCoverImage, getVerifiedPoiImages } from './VerifiedPoiImageRegistry';
import { getVehicleImages } from './VehicleImageRegistry';
import { getSubscriptionStatus, setSubscriptionStatus, type SubStatus } from './SubscriptionState';
import { BlurView } from 'expo-blur';
import { SubscriptionPaywallScreen } from './SubscriptionPaywallScreen';

type Screen = 'home' | 'destinations' | 'hotels' | 'packages' | 'vehicles' | 'pois' | 'itinerary' | 'feed' | 'map' | 'ai' | 'profile';
type Cat = 'destinations' | 'hotels' | 'packages' | 'vehicles';
type VehicleFilter = 'all' | 'suv' | 'luxury' | 'van' | 'budget';
type Item = { id: string; poiId?: string; vehicleType?: string; cat: Cat; title: string; sub: string; price?: string; rating: string; image: any; desc: string; tags: string[]; imageVerified?: boolean; isSecret?: boolean };

const currentPlanId = 'explorer';

const img = {
  pendingPoi: require('../assets/home/ai-itinerary.png'),
  hero: require('../assets/home/hero-sigiriya.png'),
  car: require('../assets/home/vehicle-rentals.png'),
  package: require('../assets/home/ai-itinerary.png'),
};

const vehicleCategoryImages: Record<string, any> = {
  car: require('../assets/vehicles/car-category.png'),
  suv: require('../assets/vehicles/suv-category.png'),
  van: require('../assets/vehicles/van-category.png'),
  luxury: require('../assets/vehicles/luxury-category.png'),
};

function descriptionForPoi(name: string, category: string, area: string) {
  return `${name} is a curated ${category} experience around ${area}, selected for premium Sri Lanka travel planning, local stays, guided experiences, and nearby hotel discovery.`;
}

const destinationItems: Item[] = pois.map((poi, index) => {
  const verifiedCover = getVerifiedPoiCoverImage(poi.id);
  return {
    id: poi.id,
    poiId: poi.id,
    cat: 'destinations',
    title: poi.name,
    sub: `${poi.area}, ${poi.province} Province`,
    rating: (4.5 + ((index % 5) * 0.1)).toFixed(1),
    image: verifiedCover?.source || img.pendingPoi,
    imageVerified: Boolean(verifiedCover),
    desc: descriptionForPoi(poi.name, poi.category, poi.area),
    tags: poi.tags,
    isSecret: poi.isSecret,
  };
});

const hotelItems: Item[] = [
  { id: 'kandalama', cat: 'hotels', title: 'Heritance Kandalama', sub: 'Dambulla', price: 'LKR 45,000 / night', rating: '4.8', image: img.hero, desc: 'Nature-integrated luxury hotel close to Sigiriya and Dambulla.', tags: ['Lake View', 'Infinity Pool', 'Fine Dining', 'Near Sigiriya'] },
  { id: 'shangri-la', cat: 'hotels', title: 'Shangri-La Colombo', sub: 'Colombo', price: 'LKR 85,000 / night', rating: '4.9', image: img.hero, desc: 'Oceanfront city luxury with premium rooms, dining and spa experiences.', tags: ['Ocean View', 'Pool', 'Spa', 'Gym'] },
];

const packageItems: Item[] = [
  { id: 'six-days', cat: 'packages', title: '6D Best of Sri Lanka', sub: '6 Days / 5 Nights', price: 'LKR 125,000 / person', rating: '4.9', image: img.package, desc: 'Curated cultural triangle, hill country and beach route with private vehicle.', tags: ['Hotels', 'Breakfast', 'Private Vehicle', 'Activities'] },
  { id: 'beach-escape', cat: 'packages', title: '4D Beach Escape', sub: '4 Days / 3 Nights', price: 'LKR 95,000 / person', rating: '4.8', image: img.package, desc: 'Short premium south-coast escape with boutique stay and private transfers.', tags: ['Beach Resort', 'Transfers', 'Sunset Cruise', 'Seafood'] },
];

const vehicleItems: Item[] = vehicles.map((vehicle, index) => ({
  id: vehicle.id,
  vehicleType: vehicle.type,
  cat: 'vehicles',
  title: vehicle.name,
  sub: `${vehicle.type.toUpperCase()} · ${vehicle.seats} seats`,
  price: `LKR ${vehicle.pricePerDayLkr.toLocaleString()} / day`,
  rating: (4.5 + ((index % 5) * 0.1)).toFixed(1),
  image: vehicleCategoryImages[vehicle.type] || img.car,
  imageVerified: true,
  desc: `Premium ${vehicle.type} rental for Sri Lanka airport transfers, city rides, hill-country trips, and custom tours.`,
  tags: vehicle.features,
}));

const DATA: Item[] = [...destinationItems, ...hotelItems, ...packageItems, ...vehicleItems];
const vehicleFilters: { id: VehicleFilter; label: string }[] = [{ id: 'all', label: 'All' }, { id: 'suv', label: 'SUV' }, { id: 'luxury', label: 'Luxury' }, { id: 'van', label: 'Van' }, { id: 'budget', label: 'Budget' }];

export function PremiumFlow({ screen, setScreen }: { screen: Cat; setScreen: (screen: Screen) => void }) {
  const [selected, setSelected] = useState<Item | null>(null);
  const [booking, setBooking] = useState<Item | null>(null);
  const items = DATA.filter((x) => x.cat === screen);
  if (booking) return <Booking item={booking} onBack={() => setBooking(null)} onDone={() => { setBooking(null); setSelected(null); }} />;
  if (selected) return <Detail item={selected} onBack={() => setSelected(null)} onBook={() => setBooking(selected)} />;
  return <Catalogue cat={screen} items={items} onBack={() => setScreen('home')} onOpen={setSelected} />;
}

function Catalogue({ cat, items, onBack, onOpen }: { cat: Cat; items: Item[]; onBack: () => void; onOpen: (item: Item) => void }) {
  const [vehicleFilter, setVehicleFilter] = useState<VehicleFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [subStatus, setSubStatus] = useState<SubStatus>('free');
  const [showPaywall, setShowPaywall] = useState(false);
  
  import('react').then(React => {
    React.useEffect(() => { getSubscriptionStatus().then(setSubStatus); }, []);
  });

  const title = cat === 'destinations' ? 'Destinations' : cat === 'hotels' ? 'Hotels' : cat === 'packages' ? 'Packages' : 'Vehicles';
  const visibleItems = cat === 'vehicles' ? items.filter((item) => vehicleFilter === 'all' || (vehicleFilter === 'budget' ? Number(item.price?.replace(/[^0-9]/g, '') || 0) <= 22000 : item.vehicleType === vehicleFilter)) : items;
  
  const filteredItems = visibleItems.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.sub.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (showPaywall) {
    return (
      <SubscriptionPaywallScreen
        onSubscribe={async () => { await setSubscriptionStatus('royal'); setSubStatus('royal'); setShowPaywall(false); }}
        onSkip={() => setShowPaywall(false)}
        onRestore={async () => { await setSubscriptionStatus('royal'); setSubStatus('royal'); setShowPaywall(false); }}
      />
    );
  }

  return (
    <View style={s.page}>
      <Top title={title} onBack={onBack} />
      <View style={s.search}>
        <Ionicons name="search-outline" size={18} color="#aaa" />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={`Search ${title.toLowerCase()}...`}
          placeholderTextColor="rgba(255,255,255,0.4)"
          style={s.searchInput}
          autoCapitalize="none"
        />
        <Ionicons name="options-outline" size={18} color="#f4b744" />
      </View>
      {cat === 'destinations' ? (
        <View style={s.catalogueNote}>
          <Ionicons name="shield-checkmark-outline" size={18} color="#f4b744" />
          <Text style={s.aiText}>{filteredItems.length} POIs loaded. Images show only after exact assets are verified.</Text>
        </View>
      ) : null}
      {cat === 'vehicles' ? (
        <View>
          <View style={s.catalogueNote}>
            <Ionicons name="car-sport-outline" size={18} color="#f4b744" />
            <Text style={s.aiText}>{filteredItems.length} of {items.length} rental options loaded from the production mock vehicle layer.</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filterRow}>
            {vehicleFilters.map((filter) => (
              <Pressable key={filter.id} onPress={() => setVehicleFilter(filter.id)} style={[s.filterChip, vehicleFilter === filter.id && s.filterChipActive]}>
                <Text style={[s.filterText, vehicleFilter === filter.id && s.filterTextActive]}>{filter.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}
      {filteredItems.map((item) => {
        const isSecretLocked = item.isSecret && subStatus === 'free';
        const handlePress = () => {
          if (subStatus === 'free') {
            setShowPaywall(true);
          } else {
            onOpen(item);
          }
        };
        return (
          <Pressable key={item.id} onPress={handlePress} style={s.row}>
            <View style={s.thumbWrap}>
              <Image source={item.image} style={[s.thumb, isSecretLocked && { tintColor: 'gray', opacity: 0.5 }]} resizeMode="cover" />
              {isSecretLocked && (
                <View style={StyleSheet.absoluteFill}>
                  <BlurView intensity={20} style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
                    <Ionicons name="lock-closed" size={24} color="#f4b744" />
                  </BlurView>
                </View>
              )}
              {item.cat === 'destinations' && !item.imageVerified && !isSecretLocked ? (
                <View style={s.pendingBadge}>
                  <Ionicons name="image-outline" size={14} color="#f4b744" />
                </View>
              ) : null}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.rowTitle}>{isSecretLocked ? 'Secret Location' : item.title}</Text>
              <Text style={s.rowSub}>{isSecretLocked ? 'Royal Members Only' : item.sub}</Text>
              {item.price && !isSecretLocked && <Text style={s.price}>{item.price}</Text>}
              {item.cat === 'destinations' && !item.imageVerified && !isSecretLocked ? <Text style={s.pendingText}>Exact image pending</Text> : null}
            </View>
            {!isSecretLocked && <Text style={s.rate}>★ {item.rating}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

function Detail({ item, onBack, onBook }: { item: Item; onBack: () => void; onBook: () => void }) {
  const verifiedPoiImages = item.poiId ? getVerifiedPoiImages(item.poiId) : [];
  const vehicleImages = item.cat === 'vehicles' ? getVehicleImages(item.id) : [];
  const hasPremiumHotelAi = canUsePremiumHotelAi(currentPlanId);
  const nearbyHotels = item.poiId ? findCheapestHotelsNearPoi(item.poiId, hasPremiumHotelAi ? 5 : 3, hasPremiumHotelAi) : [];
  return <View style={s.noPad}><ImageBackground source={item.image} style={s.hero}><LinearGradient colors={['rgba(0,0,0,0.1)', 'rgba(0,18,15,0.95)']} style={StyleSheet.absoluteFill} /><View style={s.heroTop}><Round icon="chevron-back" onPress={onBack} /><View style={s.heroActions}><Round icon="heart-outline" onPress={() => {}} /><Round icon="share-social-outline" onPress={() => {}} /></View></View><View style={s.heroText}><Text style={s.heroTitle}>{item.title}</Text><Text style={s.heroSub}>⌖ {item.sub}</Text><Text style={s.heroRate}>★ {item.rating}</Text>{item.cat === 'destinations' && !item.imageVerified ? <Text style={s.heroPending}>Official image pending verification</Text> : null}</View></ImageBackground><View style={s.body}>{item.price && <Text style={s.bigPrice}>{item.price}</Text>}<Text style={s.h2}>Overview</Text><Text style={s.p}>{item.desc}</Text>{item.cat === 'destinations' ? <View><View style={s.sectionHeader}><Text style={s.h2}>Destination gallery</Text><Text style={s.galleryCount}>{verifiedPoiImages.length ? `${verifiedPoiImages.length} verified` : 'pending'}</Text></View>{verifiedPoiImages.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.gallery}>{verifiedPoiImages.map((image) => <View key={image.key} style={s.galleryCard}><Image source={image.source} style={s.galleryImage} resizeMode="cover" /><Text style={s.galleryLabel}>{image.label}</Text></View>)}</ScrollView> : <View style={s.pendingPanel}><Ionicons name="shield-checkmark-outline" size={26} color="#f4b744" /><Text style={s.pendingTitle}>Exact POI images pending</Text><Text style={s.pendingBody}>No image is shown here until a real local file is verified to match {item.title}. This prevents wrong destination photos.</Text></View>}</View> : null}{vehicleImages.length ? <View><View style={s.sectionHeader}><Text style={s.h2}>Vehicle gallery</Text><Text style={s.galleryCount}>{vehicleImages.length} mapped assets</Text></View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.gallery}>{vehicleImages.map((image) => <View key={image.key} style={s.galleryCard}><Image source={image.source as any} style={s.galleryImage} resizeMode="cover" /><Text style={s.galleryLabel}>{image.label}</Text></View>)}</ScrollView></View> : null}{nearbyHotels.length ? <View><View style={s.sectionHeader}><Text style={s.h2}>Cheapest nearby hotels</Text><Text style={s.galleryCount}>{hasPremiumHotelAi ? 'Royal AI unlocked' : 'Free plan preview'}</Text></View><View style={hasPremiumHotelAi ? s.aiUnlocked : s.aiLocked}><Ionicons name={hasPremiumHotelAi ? 'sparkles-outline' : 'lock-closed-outline'} size={18} color="#f4b744" /><Text style={s.aiText}>{hasPremiumHotelAi ? 'Premium AI can compare more hotel options, traveler style, and itinerary fit.' : 'Upgrade to Royal to unlock deeper AI hotel matching beyond the cheapest preview.'}</Text></View>{nearbyHotels.map((hotel) => <View key={hotel.id} style={s.hotelCard}><View style={s.hotelIcon}><Ionicons name="bed-outline" size={22} color="#f4b744" /></View><View style={{ flex: 1 }}><Text style={s.rowTitle}>{hotel.name}</Text><Text style={s.rowSub}>{hotel.area} · ★ {hotel.rating}</Text><Text style={s.price}>From USD {hotel.nightlyPriceUsd} / night</Text></View><Pressable onPress={() => Linking.openURL(hotel.bookingUrl)} style={s.hotelButton}><Text style={s.hotelButtonText}>Open</Text></Pressable></View>)}<Text style={s.disclaimer}>Prices are mock estimates. Final rates and availability open through the Booking.com affiliate search.</Text></View> : <View style={s.aiLocked}><Ionicons name="bed-outline" size={18} color="#f4b744" /><Text style={s.aiText}>Nearby hotel affiliate results are being prepared for this POI.</Text></View>}<Text style={s.h2}>Highlights</Text><View style={s.tags}>{item.tags.map((tag) => <View key={tag} style={s.tag}><Ionicons name="checkmark" size={14} color="#f4b744" /><Text style={s.tagText}>{tag}</Text></View>)}</View><Pressable onPress={onBook} style={s.cta}><Text style={s.ctaText}>{item.cat === 'destinations' ? 'Explore Experiences' : 'Book Now'}</Text></Pressable></View></View>;
}

function Booking({ item, onBack, onDone }: { item: Item; onBack: () => void; onDone: () => void }) {
  const [sent, setSent] = useState(false);
  const [name, setName] = useState('Yasiru');
  const [date, setDate] = useState('2026-06-15');
  const [travelers, setTravelers] = useState(item.cat === 'vehicles' ? '1 vehicle · 1 day' : '2 travelers');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const submit = async () => {
    await saveBookingRequest({ itemId: item.id, itemTitle: item.title, category: item.cat, price: item.price, name, date, travelers, phone, note });
    setSent(true);
  };
  if (sent) return <View style={s.page}><Top title="Request Sent" onBack={onDone} /><View style={s.done}><View style={s.doneIcon}><Ionicons name="checkmark" size={34} color="#071512" /></View><Text style={s.doneTitle}>Booking request saved</Text><Text style={s.doneText}>Your premium request for {item.title} is saved in My Bookings.</Text><Pressable onPress={onDone} style={s.cta}><Text style={s.ctaText}>Back to Explore</Text></Pressable></View></View>;
  return <View style={s.page}><Top title="Booking Request" sub={item.title} onBack={onBack} /><View style={s.summary}><Image source={item.image} style={s.sumImg} /><View style={{ flex: 1 }}><Text style={s.rowTitle}>{item.title}</Text><Text style={s.rowSub}>{item.sub}</Text>{item.price && <Text style={s.price}>{item.price}</Text>}</View></View><Field label="Full name" value={name} onChangeText={setName} /><Field label="Preferred date" value={date} onChangeText={setDate} /><Field label={item.cat === 'vehicles' ? 'Vehicle / days' : 'Travelers'} value={travelers} onChangeText={setTravelers} /><Field label="Phone or WhatsApp" value={phone} onChangeText={setPhone} placeholder="Add contact number" /><Field label="Special requests" value={note} onChangeText={setNote} placeholder="Airport pickup, room type, halal meals..." large /><Pressable onPress={submit} style={s.cta}><Text style={s.ctaText}>Submit Request</Text></Pressable></View>;
}

function Top({ title, sub, onBack }: { title: string; sub?: string; onBack: () => void }) { return <View style={s.top}><Round icon="chevron-back" onPress={onBack} /><View style={{ flex: 1, alignItems: 'center' }}><Text style={s.topTitle}>{title}</Text>{sub && <Text style={s.topSub}>{sub}</Text>}</View><View style={{ width: 38 }} /></View>; }
function Round({ icon, onPress }: { icon: keyof typeof Ionicons.glyphMap; onPress: () => void }) { return <Pressable onPress={onPress} style={s.round}><Ionicons name={icon} size={20} color="#fff" /></Pressable>; }
function Field({ label, value, onChangeText, placeholder, large }: { label: string; value: string; onChangeText: (value: string) => void; placeholder?: string; large?: boolean }) { return <View style={s.field}><Text style={s.label}>{label}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="rgba(255,255,255,0.35)" multiline={large} style={[s.input, large && s.inputLarge]} /></View>; }

const s = StyleSheet.create({
  page: { padding: 18, paddingBottom: 120 },
  noPad: { paddingBottom: 120 },
  top: { height: 44, flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  topTitle: { color: '#fff', fontSize: 17, fontWeight: '900' },
  topSub: { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginTop: 2 },
  round: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  search: { height: 44, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.055)', flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 13, marginBottom: 14 },
  searchInput: { color: '#fff', flex: 1, fontSize: 12, padding: 0 },
  catalogueNote: { borderRadius: 15, borderWidth: 1, borderColor: 'rgba(244,183,68,0.18)', backgroundColor: 'rgba(244,183,68,0.06)', flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, marginBottom: 12 },
  filterRow: { gap: 9, paddingBottom: 12 },
  filterChip: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.055)', paddingHorizontal: 14, paddingVertical: 8 },
  filterChipActive: { borderColor: 'rgba(244,183,68,0.55)', backgroundColor: 'rgba(244,183,68,0.16)' },
  filterText: { color: 'rgba(255,255,255,0.72)', fontSize: 12, fontWeight: '800' },
  filterTextActive: { color: '#f4b744' },
  row: { minHeight: 94, borderRadius: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.055)', flexDirection: 'row', alignItems: 'center', gap: 12, padding: 9, marginBottom: 10 },
  thumbWrap: { width: 88, height: 74, borderRadius: 12, overflow: 'hidden', position: 'relative' },
  thumb: { width: '100%', height: '100%' },
  pendingBadge: { position: 'absolute', right: 6, bottom: 6, width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(0,18,15,0.82)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(244,183,68,0.35)' },
  pendingText: { color: 'rgba(244,183,68,0.82)', fontSize: 10, fontWeight: '800', marginTop: 5 },
  rowTitle: { color: '#fff', fontSize: 14, fontWeight: '900' },
  rowSub: { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginTop: 4 },
  price: { color: '#f4b744', fontSize: 12, fontWeight: '900', marginTop: 5 },
  rate: { color: '#f4b744', fontSize: 11, fontWeight: '900' },
  hero: { height: 410 },
  heroTop: { paddingHorizontal: 18, paddingTop: 14, flexDirection: 'row', justifyContent: 'space-between' },
  heroActions: { flexDirection: 'row', gap: 10 },
  heroText: { position: 'absolute', left: 22, right: 22, bottom: 30 },
  heroTitle: { color: '#fff', fontSize: 27, fontWeight: '900' },
  heroSub: { color: 'rgba(255,255,255,0.8)', marginTop: 7 },
  heroRate: { color: '#f4b744', marginTop: 10, fontWeight: '900' },
  heroPending: { color: 'rgba(244,183,68,0.9)', marginTop: 8, fontSize: 12, fontWeight: '900' },
  body: { padding: 22 },
  bigPrice: { color: '#f4b744', fontSize: 21, fontWeight: '900', marginBottom: 16 },
  h2: { color: '#fff', fontSize: 17, fontWeight: '900', marginTop: 12 },
  p: { color: 'rgba(255,255,255,0.68)', lineHeight: 21, marginTop: 8 },
  sectionHeader: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 8 },
  galleryCount: { color: 'rgba(255,255,255,0.5)', fontSize: 11, fontWeight: '800' },
  gallery: { gap: 12, paddingTop: 12, paddingRight: 18 },
  galleryCard: { width: 190, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(244,183,68,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', overflow: 'hidden' },
  galleryImage: { height: 118, width: '100%' },
  galleryLabel: { color: '#fff', fontSize: 12, fontWeight: '800', lineHeight: 17, padding: 12 },
  pendingPanel: { borderRadius: 17, borderWidth: 1, borderColor: 'rgba(244,183,68,0.22)', backgroundColor: 'rgba(244,183,68,0.07)', padding: 16, marginTop: 12 },
  pendingTitle: { color: '#fff', fontSize: 15, fontWeight: '900', marginTop: 10 },
  pendingBody: { color: 'rgba(255,255,255,0.66)', fontSize: 12, lineHeight: 18, marginTop: 7 },
  aiLocked: { borderRadius: 15, borderWidth: 1, borderColor: 'rgba(244,183,68,0.18)', backgroundColor: 'rgba(244,183,68,0.06)', flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, marginTop: 10 },
  aiUnlocked: { borderRadius: 15, borderWidth: 1, borderColor: 'rgba(244,183,68,0.36)', backgroundColor: 'rgba(244,183,68,0.12)', flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, marginTop: 10 },
  aiText: { color: 'rgba(255,255,255,0.76)', flex: 1, fontSize: 12, lineHeight: 17, fontWeight: '700' },
  hotelCard: { minHeight: 86, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(244,183,68,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, marginTop: 10 },
  hotelIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(244,183,68,0.1)', alignItems: 'center', justifyContent: 'center' },
  hotelButton: { minWidth: 58, height: 34, borderRadius: 17, backgroundColor: '#f4b744', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  hotelButtonText: { color: '#071512', fontSize: 12, fontWeight: '900' },
  disclaimer: { color: 'rgba(255,255,255,0.45)', fontSize: 11, lineHeight: 16, marginTop: 9 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  tag: { width: '47%', flexDirection: 'row', gap: 7, alignItems: 'center' },
  tagText: { color: 'rgba(255,255,255,0.78)', fontSize: 12 },
  cta: { height: 52, borderRadius: 14, backgroundColor: '#f4b744', alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  ctaText: { color: '#071512', fontWeight: '900' },
  summary: { borderRadius: 17, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.055)', flexDirection: 'row', gap: 12, padding: 10, alignItems: 'center', marginBottom: 16 },
  sumImg: { width: 92, height: 82, borderRadius: 13 },
  field: { gap: 6, marginBottom: 12 },
  label: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: '800' },
  input: { minHeight: 47, borderRadius: 13, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.055)', color: '#fff', paddingHorizontal: 14 },
  inputLarge: { minHeight: 88, paddingTop: 12, textAlignVertical: 'top' },
  done: { marginTop: 70, alignItems: 'center', borderRadius: 22, borderWidth: 1, borderColor: 'rgba(244,183,68,0.2)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 24 },
  doneIcon: { width: 68, height: 68, borderRadius: 34, backgroundColor: '#f4b744', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  doneTitle: { color: '#fff', fontSize: 20, fontWeight: '900' },
  doneText: { color: 'rgba(255,255,255,0.65)', textAlign: 'center', lineHeight: 20, marginTop: 8 },
});
