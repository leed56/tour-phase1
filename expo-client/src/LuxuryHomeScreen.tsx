import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type Screen = 'home' | 'destinations' | 'hotels' | 'packages' | 'vehicles' | 'pois' | 'itinerary' | 'feed' | 'map' | 'ai' | 'profile';

type Props = { setScreen: (screen: Screen) => void };

const sigiriya = 'https://images.unsplash.com/photo-1588256556820-a51e0c80fca7?q=80&w=1400&auto=format&fit=crop';
const beach = 'https://images.unsplash.com/photo-1519046904884-53103b34b206?q=80&w=900&auto=format&fit=crop';
const mirissa = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=900&auto=format&fit=crop';
const galle = 'https://images.unsplash.com/photo-1571501679680-de32f1e7aad4?q=80&w=900&auto=format&fit=crop';
const ella = 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?q=80&w=900&auto=format&fit=crop';
const vehicle = 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=900&auto=format&fit=crop';
const crowd = 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?q=80&w=900&auto=format&fit=crop';
const avatar = 'https://i.pravatar.cc/120?img=12';

export function LuxuryHomeScreen({ setScreen }: Props) {
  return (
    <View style={styles.root}>
      <LinearGradient colors={['#001916', '#002d26', '#00110f']} style={StyleSheet.absoluteFill} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <Text style={styles.logoMark}>♛</Text>
            <View><Text style={styles.logoMain}>CEYLON</Text><Text style={styles.logoSub}>ROYAL TRAVELS</Text><Text style={styles.logoTiny}>SRI LANKA</Text></View>
          </View>
          <View style={styles.headerIcons}><Badge name="heart-outline" count="3" /><Badge name="notifications-outline" count="2" /><Image source={{ uri: avatar }} style={styles.avatar} /></View>
        </View>

        <Text style={styles.hello}>Hello Yasiru 👋</Text>
        <Text style={styles.sub}>Where shall we take you today?</Text>

        <View style={styles.search}><Ionicons name="search-outline" size={25} color="#fff" /><Text style={styles.searchText}>Search destinations, hotels, packages...</Text><Ionicons name="options-outline" size={23} color="#f6b544" /></View>

        <ImageBackground source={{ uri: sigiriya }} style={styles.hero} imageStyle={styles.heroImg}>
          <LinearGradient colors={['rgba(1,22,18,0.55)', 'rgba(1,22,18,0.12)', 'rgba(1,22,18,0.72)']} style={StyleSheet.absoluteFill} />
          <View style={styles.heroBody}><Text style={styles.kicker}>DISCOVER SRI LANKA</Text><Text style={styles.heroTitle}>Luxury Experiences,{`\n`}Timeless Memories</Text><Text style={styles.heroSub}>Handpicked journeys for{`\n`}discerning travelers.</Text><View style={styles.heroBottom}><Pressable onPress={() => setScreen('packages')} style={styles.heroBtn}><Text style={styles.heroBtnText}>Explore Now</Text><View style={styles.btnCircle}><Ionicons name="arrow-forward" size={21} color="#ffc86b" /></View></Pressable><View style={styles.dots}><View style={styles.dotActive} /><View style={styles.dot} /><View style={styles.dot} /><View style={styles.dot} /></View></View></View>
        </ImageBackground>

        <View style={styles.categories}>
          <Category icon="mosque" label="Destinations" colors={['#045848', '#06382f']} onPress={() => setScreen('destinations')} />
          <Category icon="office-building" label="Hotels" colors={['#9a7a2d', '#604817']} onPress={() => setScreen('hotels')} />
          <Category icon="bag-suitcase-outline" label="Packages" colors={['#64267b', '#351041']} onPress={() => setScreen('packages')} />
          <Category icon="car" label="Vehicles" colors={['#087a70', '#03493f']} onPress={() => setScreen('vehicles')} />
          <Category icon="robot-excited-outline" label="AI Concierge" colors={['#35402b', '#151f15']} onPress={() => setScreen('ai')} />
          <Category icon="map-marker-outline" label="Map" colors={['#d56a12', '#873507']} onPress={() => setScreen('map')} />
        </View>

        <View style={styles.grid}>
          <Feature title="AI Itinerary" text={'Plan your perfect\nSri Lanka trip with AI'} image={beach} onPress={() => setScreen('itinerary')} />
          <Feature title="Crowd Feed" text={'Share & discover\ntravel moments'} image={crowd} onPress={() => setScreen('feed')} />
          <Feature title="Vehicle Rentals" text={'Luxury cars, vans\n& chauffeur services'} image={vehicle} onPress={() => setScreen('vehicles')} />
          <Feature title="Travel Concierge" text={'Chat with our AI\ntravel expert'} robot onPress={() => setScreen('ai')} />
        </View>

        <View style={styles.section}><Text style={styles.sectionTitle}>Popular Destinations</Text><Pressable onPress={() => setScreen('destinations')} style={styles.viewAll}><Text style={styles.viewAllText}>View all</Text><Ionicons name="chevron-forward" color="#f6b544" size={17} /></Pressable></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.destList}>
          <Destination title="Sigiriya" location="Central Province" rating="4.9" image={sigiriya} onPress={() => setScreen('destinations')} />
          <Destination title="Mirissa" location="Southern Province" rating="4.8" image={mirissa} onPress={() => setScreen('destinations')} />
          <Destination title="Galle" location="Southern Province" rating="4.7" image={galle} onPress={() => setScreen('destinations')} />
          <Destination title="Ella" location="Uva Province" rating="4.8" image={ella} onPress={() => setScreen('destinations')} />
        </ScrollView>
      </ScrollView>
    </View>
  );
}

function Badge({ name, count }: { name: keyof typeof Ionicons.glyphMap; count: string }) { return <View><Ionicons name={name} size={29} color="#fff" /><View style={styles.badge}><Text style={styles.badgeText}>{count}</Text></View></View>; }
function Category({ icon, label, colors, onPress }: { icon: keyof typeof MaterialCommunityIcons.glyphMap; label: string; colors: [string, string]; onPress: () => void }) { return <Pressable onPress={onPress} style={styles.catWrap}><LinearGradient colors={colors} style={styles.catBox}><MaterialCommunityIcons name={icon} size={31} color="#fff" /></LinearGradient><Text style={styles.catText}>{label}</Text></Pressable>; }
function Feature({ title, text, image, robot, onPress }: { title: string; text: string; image?: string; robot?: boolean; onPress: () => void }) { const inner = <><LinearGradient colors={['rgba(0,0,0,0.10)', 'rgba(0,0,0,0.74)']} style={StyleSheet.absoluteFill} /><Text style={styles.featureTitle}>{title}</Text><Text style={styles.featureText}>{text}</Text>{robot && <View style={styles.robot}><MaterialCommunityIcons name="robot-excited-outline" size={82} color="#f5d39a" /></View>}<View style={styles.featureArrow}><Ionicons name="arrow-forward" color="#fff" size={20} /></View></>; return <Pressable onPress={onPress} style={styles.feature}>{image ? <ImageBackground source={{ uri: image }} style={styles.featureBg} imageStyle={styles.featureImg}>{inner}</ImageBackground> : <LinearGradient colors={['#13241e', '#07120f']} style={styles.featureBg}>{inner}</LinearGradient>}</Pressable>; }
function Destination({ title, location, rating, image, onPress }: { title: string; location: string; rating: string; image: string; onPress: () => void }) { return <Pressable onPress={onPress} style={styles.dest}><ImageBackground source={{ uri: image }} style={styles.destBg} imageStyle={styles.destImg}><LinearGradient colors={['rgba(0,0,0,0.02)', 'rgba(0,0,0,0.72)']} style={StyleSheet.absoluteFill} /><View style={styles.rating}><Text style={styles.ratingText}>★ {rating}</Text></View><View style={styles.destCopy}><Text style={styles.destTitle}>{title}</Text><Text style={styles.destLoc}>⌖  {location}</Text></View></ImageBackground></Pressable>; }

const styles = StyleSheet.create({
  root: { flex: 1, marginHorizontal: -22, marginTop: -18 },
  content: { paddingHorizontal: 31, paddingTop: 22, paddingBottom: 126 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 26 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoMark: { color: '#f3b84d', fontSize: 34, lineHeight: 35 },
  logoMain: { color: '#ffc15b', fontFamily: 'serif', fontSize: 28, letterSpacing: 1.2 },
  logoSub: { color: '#ffc15b', fontSize: 11, letterSpacing: 1.7, fontWeight: '800' },
  logoTiny: { color: '#ffc15b', fontSize: 8, letterSpacing: 3.2, textAlign: 'center', marginTop: 1 },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  badge: { position: 'absolute', right: -9, top: -8, width: 23, height: 23, borderRadius: 12, backgroundColor: '#efba54', alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#140e07', fontSize: 12, fontWeight: '900' },
  avatar: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.75)' },
  hello: { color: '#fff', fontSize: 30, lineHeight: 36, fontFamily: 'serif', fontWeight: '700' },
  sub: { color: 'rgba(255,255,255,0.78)', fontSize: 19, marginTop: 4, marginBottom: 22 },
  search: { height: 76, borderRadius: 17, borderWidth: 1, borderColor: 'rgba(43,143,114,0.58)', backgroundColor: 'rgba(3,56,47,0.57)', paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 20 },
  searchText: { color: 'rgba(255,255,255,0.86)', fontSize: 20, flex: 1 },
  hero: { height: 369, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#c98c2f', marginBottom: 24 },
  heroImg: { borderRadius: 16 },
  heroBody: { flex: 1, padding: 31, justifyContent: 'center' },
  kicker: { color: '#ffc247', fontSize: 15, fontWeight: '900', letterSpacing: 2 },
  heroTitle: { color: '#fff', fontFamily: 'serif', fontSize: 37, lineHeight: 47, marginTop: 12, fontWeight: '700' },
  heroSub: { color: '#fff', fontSize: 18, lineHeight: 27, marginTop: 15 },
  heroBottom: { marginTop: 26, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  heroBtn: { height: 58, borderRadius: 29, backgroundColor: '#ffc86b', paddingLeft: 22, paddingRight: 7, flexDirection: 'row', alignItems: 'center', gap: 18 },
  heroBtnText: { color: '#140d06', fontSize: 17, fontWeight: '800' },
  btnCircle: { width: 45, height: 45, borderRadius: 23, backgroundColor: '#082019', alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', gap: 8, marginRight: 326, marginBottom: 5 },
  dotActive: { width: 15, height: 9, borderRadius: 5, backgroundColor: '#ffc86b' },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.33)' },
  categories: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 28 },
  catWrap: { width: '15.5%', alignItems: 'center' },
  catBox: { width: 102, height: 91, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(255,194,71,0.55)', alignItems: 'center', justifyContent: 'center' },
  catText: { color: '#fff', fontSize: 16, marginTop: 8, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  feature: { width: '48%', height: 201, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,218,141,0.35)' },
  featureBg: { flex: 1, padding: 22 },
  featureImg: { borderRadius: 16 },
  featureTitle: { color: '#fff', fontFamily: 'serif', fontSize: 28, lineHeight: 34, fontWeight: '700' },
  featureText: { color: '#fff', fontSize: 17, lineHeight: 23, marginTop: 8 },
  featureArrow: { position: 'absolute', left: 20, bottom: 20, width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(255,255,255,0.82)', alignItems: 'center', justifyContent: 'center' },
  robot: { position: 'absolute', right: 12, bottom: 12 },
  section: { marginTop: 30, marginBottom: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { color: '#fff', fontFamily: 'serif', fontSize: 29, lineHeight: 36, fontWeight: '700' },
  viewAll: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  viewAllText: { color: '#f6b544', fontSize: 16, fontWeight: '800' },
  destList: { gap: 14, paddingRight: 26 },
  dest: { width: 220, height: 204, borderRadius: 13, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)' },
  destBg: { flex: 1 },
  destImg: { borderRadius: 13 },
  rating: { position: 'absolute', right: 13, top: 12, backgroundColor: 'rgba(3,23,20,0.9)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6 },
  ratingText: { color: '#fff', fontSize: 15, fontWeight: '900' },
  destCopy: { position: 'absolute', left: 15, right: 12, bottom: 17 },
  destTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  destLoc: { color: '#fff', fontSize: 14, marginTop: 6 },
});
