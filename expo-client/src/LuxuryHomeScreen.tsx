import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, ImageBackground, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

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
  const { width } = useWindowDimensions();
  const pageWidth = Math.max(320, width);
  const horizontal = 16;
  const categoryGap = 8;
  const categoryWidth = Math.floor((pageWidth - horizontal * 2 - categoryGap * 5) / 6);
  const featureGap = 14;
  const featureWidth = Math.floor((pageWidth - horizontal * 2 - featureGap) / 2);

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#001916', '#002d26', '#00110f']} style={StyleSheet.absoluteFill} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingHorizontal: horizontal }]}>
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <Text style={styles.logoMark}>♛</Text>
            <View><Text style={styles.logoMain}>CEYLON</Text><Text style={styles.logoSub}>ROYAL TRAVELS</Text><Text style={styles.logoTiny}>SRI LANKA</Text></View>
          </View>
          <View style={styles.headerIcons}><Badge name="heart-outline" count="3" /><Badge name="notifications-outline" count="2" /><Image source={{ uri: avatar }} style={styles.avatar} /></View>
        </View>

        <Text style={styles.hello}>Hello Yasiru 👋</Text>
        <Text style={styles.sub}>Where shall we take you today?</Text>

        <View style={styles.search}><Ionicons name="search-outline" size={23} color="#fff" /><Text numberOfLines={1} style={styles.searchText}>Search destinations, hotels, packages...</Text><Ionicons name="options-outline" size={22} color="#f6b544" /></View>

        <ImageBackground source={{ uri: sigiriya }} style={styles.hero} imageStyle={styles.heroImg}>
          <LinearGradient colors={['rgba(1,22,18,0.72)', 'rgba(1,22,18,0.24)', 'rgba(1,22,18,0.82)']} style={StyleSheet.absoluteFill} />
          <View style={styles.heroBody}>
            <Text style={styles.kicker}>DISCOVER SRI LANKA</Text>
            <Text style={styles.heroTitle}>Luxury Experiences,{`\n`}Timeless Memories</Text>
            <Text style={styles.heroSub}>Handpicked journeys for{`\n`}discerning travelers.</Text>
            <View style={styles.heroBottom}>
              <Pressable onPress={() => setScreen('packages')} style={styles.heroBtn}><Text style={styles.heroBtnText}>Explore Now</Text><View style={styles.btnCircle}><Ionicons name="arrow-forward" size={19} color="#ffc86b" /></View></Pressable>
              <View style={styles.dots}><View style={styles.dotActive} /><View style={styles.dot} /><View style={styles.dot} /><View style={styles.dot} /></View>
            </View>
          </View>
        </ImageBackground>

        <View style={[styles.categories, { gap: categoryGap }]}> 
          <Category width={categoryWidth} icon="mosque" label="Destinations" colors={['#045848', '#06382f']} onPress={() => setScreen('destinations')} />
          <Category width={categoryWidth} icon="office-building" label="Hotels" colors={['#9a7a2d', '#604817']} onPress={() => setScreen('hotels')} />
          <Category width={categoryWidth} icon="bag-suitcase-outline" label="Packages" colors={['#64267b', '#351041']} onPress={() => setScreen('packages')} />
          <Category width={categoryWidth} icon="car" label="Vehicles" colors={['#087a70', '#03493f']} onPress={() => setScreen('vehicles')} />
          <Category width={categoryWidth} icon="robot-excited-outline" label="AI Concierge" colors={['#35402b', '#151f15']} onPress={() => setScreen('ai')} />
          <Category width={categoryWidth} icon="map-marker-outline" label="Map" colors={['#d56a12', '#873507']} onPress={() => setScreen('map')} />
        </View>

        <View style={[styles.grid, { gap: featureGap }]}> 
          <Feature width={featureWidth} title="AI Itinerary" text={'Plan your perfect\nSri Lanka trip with AI'} image={beach} onPress={() => setScreen('itinerary')} />
          <Feature width={featureWidth} title="Crowd Feed" text={'Share & discover\ntravel moments'} image={crowd} onPress={() => setScreen('feed')} />
          <Feature width={featureWidth} title="Vehicle Rentals" text={'Luxury cars, vans\n& chauffeur services'} image={vehicle} onPress={() => setScreen('vehicles')} />
          <Feature width={featureWidth} title="Travel Concierge" text={'Chat with our AI\ntravel expert'} robot onPress={() => setScreen('ai')} />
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

function Badge({ name, count }: { name: keyof typeof Ionicons.glyphMap; count: string }) { return <View style={styles.badgeWrap}><Ionicons name={name} size={27} color="#fff" /><View style={styles.badge}><Text style={styles.badgeText}>{count}</Text></View></View>; }
function Category({ icon, label, colors, onPress, width }: { icon: keyof typeof MaterialCommunityIcons.glyphMap; label: string; colors: [string, string]; onPress: () => void; width: number }) { return <Pressable onPress={onPress} style={[styles.catWrap, { width }]}><LinearGradient colors={colors} style={[styles.catBox, { width, height: width }]}><MaterialCommunityIcons name={icon} size={Math.max(22, Math.min(30, width * 0.44))} color="#fff" /></LinearGradient><Text numberOfLines={2} style={styles.catText}>{label}</Text></Pressable>; }
function Feature({ title, text, image, robot, onPress, width }: { title: string; text: string; image?: string; robot?: boolean; onPress: () => void; width: number }) { const inner = <><LinearGradient colors={['rgba(0,0,0,0.16)', 'rgba(0,0,0,0.76)']} style={StyleSheet.absoluteFill} /><Text style={styles.featureTitle}>{title}</Text><Text style={styles.featureText}>{text}</Text>{robot && <View style={styles.robot}><MaterialCommunityIcons name="robot-excited-outline" size={70} color="#f5d39a" /></View>}<View style={styles.featureArrow}><Ionicons name="arrow-forward" color="#fff" size={18} /></View></>; return <Pressable onPress={onPress} style={[styles.feature, { width }]}>{image ? <ImageBackground source={{ uri: image }} style={styles.featureBg} imageStyle={styles.featureImg}>{inner}</ImageBackground> : <LinearGradient colors={['#13241e', '#07120f']} style={styles.featureBg}>{inner}</LinearGradient>}</Pressable>; }
function Destination({ title, location, rating, image, onPress }: { title: string; location: string; rating: string; image: string; onPress: () => void }) { return <Pressable onPress={onPress} style={styles.dest}><ImageBackground source={{ uri: image }} style={styles.destBg} imageStyle={styles.destImg}><LinearGradient colors={['rgba(0,0,0,0.02)', 'rgba(0,0,0,0.72)']} style={StyleSheet.absoluteFill} /><View style={styles.rating}><Text style={styles.ratingText}>★ {rating}</Text></View><View style={styles.destCopy}><Text style={styles.destTitle}>{title}</Text><Text style={styles.destLoc}>⌖  {location}</Text></View></ImageBackground></Pressable>; }

const styles = StyleSheet.create({
  root: { flex: 1, marginHorizontal: 0, marginTop: 0 },
  content: { paddingTop: 22, paddingBottom: 126 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  logoMark: { color: '#f3b84d', fontSize: 31, lineHeight: 33 },
  logoMain: { color: '#ffc15b', fontFamily: 'serif', fontSize: 25, letterSpacing: 1.1 },
  logoSub: { color: '#ffc15b', fontSize: 10, letterSpacing: 1.5, fontWeight: '800' },
  logoTiny: { color: '#ffc15b', fontSize: 7, letterSpacing: 2.8, textAlign: 'center', marginTop: 1 },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  badgeWrap: { position: 'relative' },
  badge: { position: 'absolute', right: -8, top: -8, width: 21, height: 21, borderRadius: 11, backgroundColor: '#efba54', alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#140e07', fontSize: 11, fontWeight: '900' },
  avatar: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(255,255,255,0.75)' },
  hello: { color: '#fff', fontSize: 29, lineHeight: 35, fontFamily: 'serif', fontWeight: '700' },
  sub: { color: 'rgba(255,255,255,0.78)', fontSize: 17, marginTop: 4, marginBottom: 18 },
  search: { height: 64, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(43,143,114,0.58)', backgroundColor: 'rgba(3,56,47,0.57)', paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  searchText: { color: 'rgba(255,255,255,0.86)', fontSize: 16, flex: 1 },
  hero: { height: 260, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#c98c2f', marginBottom: 22 },
  heroImg: { borderRadius: 16 },
  heroBody: { flex: 1, padding: 20, justifyContent: 'center' },
  kicker: { color: '#ffc247', fontSize: 12, fontWeight: '900', letterSpacing: 1.8 },
  heroTitle: { color: '#fff', fontFamily: 'serif', fontSize: 28, lineHeight: 35, marginTop: 9, fontWeight: '700' },
  heroSub: { color: '#fff', fontSize: 15, lineHeight: 22, marginTop: 11 },
  heroBottom: { marginTop: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroBtn: { height: 49, borderRadius: 25, backgroundColor: '#ffc86b', paddingLeft: 18, paddingRight: 6, flexDirection: 'row', alignItems: 'center', gap: 13 },
  heroBtnText: { color: '#140d06', fontSize: 15, fontWeight: '800' },
  btnCircle: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#082019', alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', gap: 7 },
  dotActive: { width: 15, height: 8, borderRadius: 5, backgroundColor: '#ffc86b' },
  dot: { width: 8, height: 8, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.33)' },
  categories: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 },
  catWrap: { alignItems: 'center', flexShrink: 0 },
  catBox: { borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,194,71,0.55)', alignItems: 'center', justifyContent: 'center' },
  catText: { color: '#fff', fontSize: 11, lineHeight: 13, marginTop: 7, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  feature: { height: 154, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,218,141,0.35)', marginBottom: 14 },
  featureBg: { flex: 1, padding: 15 },
  featureImg: { borderRadius: 16 },
  featureTitle: { color: '#fff', fontFamily: 'serif', fontSize: 22, lineHeight: 27, fontWeight: '700' },
  featureText: { color: '#fff', fontSize: 13, lineHeight: 18, marginTop: 6 },
  featureArrow: { position: 'absolute', left: 15, bottom: 15, width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.82)', alignItems: 'center', justifyContent: 'center' },
  robot: { position: 'absolute', right: 8, bottom: 8 },
  section: { marginTop: 12, marginBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { color: '#fff', fontFamily: 'serif', fontSize: 24, lineHeight: 30, fontWeight: '700' },
  viewAll: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  viewAllText: { color: '#f6b544', fontSize: 15, fontWeight: '800' },
  destList: { gap: 12, paddingRight: 20 },
  dest: { width: 170, height: 178, borderRadius: 13, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)' },
  destBg: { flex: 1 },
  destImg: { borderRadius: 13 },
  rating: { position: 'absolute', right: 10, top: 10, backgroundColor: 'rgba(3,23,20,0.9)', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 5 },
  ratingText: { color: '#fff', fontSize: 13, fontWeight: '900' },
  destCopy: { position: 'absolute', left: 12, right: 10, bottom: 13 },
  destTitle: { color: '#fff', fontSize: 18, fontWeight: '800' },
  destLoc: { color: '#fff', fontSize: 12, marginTop: 5 },
});
