import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, ImageBackground, ImageSourcePropType, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { RoyalButton } from './components/RoyalButton';
import { RoyalCard } from './components/RoyalCard';
import { royalTheme } from './theme/royalTheme';

type Screen = 'home' | 'destinations' | 'hotels' | 'packages' | 'vehicles' | 'pois' | 'itinerary' | 'feed' | 'map' | 'ai' | 'profile' | 'antiscam';
type Props = { setScreen: (screen: Screen) => void };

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

export function LuxuryHomeScreen({ setScreen }: Props) {
  const { width, height } = useWindowDimensions();
  const pageWidth = Math.max(320, width);
  const compact = height < 760;
  const horizontal = 16;
  const categoryGap = 8;
  const categoryWidth = Math.floor((pageWidth - horizontal * 2 - categoryGap * 5) / 6);
  const featureGap = 14;
  const featureWidth = Math.floor((pageWidth - horizontal * 2 - featureGap) / 2);

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#000c0a', '#00352d', '#00110f']} style={StyleSheet.absoluteFill} />
      <View style={styles.ambientGlow} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, compact && styles.contentCompact, { paddingHorizontal: horizontal }]}> 
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <Text style={styles.logoMark}>♛</Text>
            <View>
              <Text style={styles.logoMain}>CEYLON</Text>
              <Text style={styles.logoSub}>ROYAL TRAVELS</Text>
              <Text style={styles.logoTiny}>SRI LANKA</Text>
            </View>
          </View>
          <View style={styles.headerIcons}>
            <Badge name="heart-outline" count="3" />
            <Badge name="notifications-outline" count="2" />
            <Image source={{ uri: avatar }} style={styles.avatar} />
          </View>
        </View>

        <RoyalCard variant="emerald" style={styles.memberCard} contentStyle={styles.memberContent}>
          <View style={styles.memberCopy}>
            <Text style={styles.memberEyebrow}>ROYAL MEMBER PREVIEW</Text>
            <Text style={styles.memberTitle}>Private journeys, AI concierge and verified local intelligence.</Text>
          </View>
          <View style={styles.memberIcon}><Ionicons name="sparkles" size={21} color={royalTheme.colors.goldSoft} /></View>
        </RoyalCard>

        <Text style={styles.hello}>Hello Yasiru 👋</Text>
        <Text style={styles.sub}>Where shall we take you today?</Text>

        <View style={styles.search}>
          <Ionicons name="search-outline" size={23} color="#fff" />
          <Text numberOfLines={1} style={styles.searchText}>Search destinations, hotels, packages...</Text>
          <Ionicons name="options-outline" size={22} color={royalTheme.colors.gold} />
        </View>

        <ImageBackground source={heroSigiriya} style={[styles.hero, compact && styles.heroCompact]} imageStyle={styles.heroImg}>
          <LinearGradient colors={['rgba(0,12,10,0.78)', 'rgba(0,28,22,0.28)', 'rgba(0,12,10,0.9)']} style={StyleSheet.absoluteFill} />
          <View style={styles.heroBody}>
            <Text style={styles.kicker}>DISCOVER SRI LANKA</Text>
            <Text style={[styles.heroTitle, compact && styles.heroTitleCompact]}>Luxury Experiences,{`\n`}Timeless Memories</Text>
            <Text style={styles.heroSub}>Handpicked journeys for{`\n`}discerning travelers.</Text>
            <View style={styles.heroBottom}>
              <RoyalButton label="Explore Now" icon="arrow-forward" onPress={() => setScreen('packages')} style={styles.heroRoyalButton} />
              <View style={styles.dots}><View style={styles.dotActive} /><View style={styles.dot} /><View style={styles.dot} /><View style={styles.dot} /></View>
            </View>
          </View>
        </ImageBackground>

        <View style={styles.statsRow}>
          <RoyalStat value="24/7" label="Concierge" />
          <RoyalStat value="12" label="Languages" />
          <RoyalStat value="VIP" label="Routes" />
        </View>

        <View style={[styles.categories, { gap: categoryGap }]}> 
          <Category width={categoryWidth} icon="mosque" label="Destinations" colors={['#045848', '#06382f']} onPress={() => setScreen('destinations')} />
          <Category width={categoryWidth} icon="office-building" label="Hotels" colors={['#9a7a2d', '#604817']} onPress={() => setScreen('hotels')} />
          <Category width={categoryWidth} icon="bag-suitcase-outline" label="Packages" colors={['#64267b', '#351041']} onPress={() => setScreen('packages')} />
          <Category width={categoryWidth} icon="car" label="Vehicles" colors={['#087a70', '#03493f']} onPress={() => setScreen('vehicles')} />
          <Category width={categoryWidth} icon="robot-excited-outline" label="AI Concierge" colors={['#35402b', '#151f15']} onPress={() => setScreen('ai')} />
          <Category width={categoryWidth} icon="map-marker-outline" label="Map" colors={['#d56a12', '#873507']} onPress={() => setScreen('map')} />
        </View>

        <View style={[styles.grid, { gap: featureGap }]}> 
          <Feature width={featureWidth} title="AI Itinerary" text={'Plan your perfect\nSri Lanka trip with AI'} image={aiItinerary} onPress={() => setScreen('itinerary')} />
          <Feature width={featureWidth} title="Crowd Feed" text={'Share & discover\ntravel moments'} image={crowdFeed} onPress={() => setScreen('feed')} />
          <Feature width={featureWidth} title="Vehicle Rentals" text={'Luxury cars, vans\n& chauffeur services'} image={vehicleRentals} onPress={() => setScreen('vehicles')} />
          <Feature width={featureWidth} title="Travel Intelligence" text={'Anti-Scam Guide\n& Fares'} image={travelConcierge} onPress={() => setScreen('antiscam')} />
        </View>

        <RoyalCard variant="emerald" style={styles.conciergeBanner} contentStyle={styles.conciergeContent} onPress={() => setScreen('ai')}>
          <View style={styles.conciergeIcon}><Ionicons name="chatbubbles" size={23} color={royalTheme.colors.goldSoft} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.conciergeTitle}>Ask the Royal Concierge</Text>
            <Text style={styles.conciergeText}>Get a premium route, hotel mix, chauffeur notes and safety tips.</Text>
          </View>
          <Ionicons name="chevron-forward" color={royalTheme.colors.gold} size={22} />
        </RoyalCard>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Popular Destinations</Text>
          <Pressable onPress={() => setScreen('destinations')} style={styles.viewAll}>
            <Text style={styles.viewAllText}>View all</Text>
            <Ionicons name="chevron-forward" color={royalTheme.colors.gold} size={17} />
          </Pressable>
        </View>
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

function Badge({ name, count }: { name: keyof typeof Ionicons.glyphMap; count: string }) {
  return <View style={styles.badgeWrap}><Ionicons name={name} size={27} color="#fff" /><View style={styles.badge}><Text style={styles.badgeText}>{count}</Text></View></View>;
}

function RoyalStat({ value, label }: { value: string; label: string }) {
  return <RoyalCard style={styles.statCard} contentStyle={styles.statContent}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></RoyalCard>;
}

function Category({ icon, label, colors, onPress, width }: { icon: keyof typeof MaterialCommunityIcons.glyphMap; label: string; colors: [string, string]; onPress: () => void; width: number }) {
  return <Pressable onPress={onPress} style={[styles.catWrap, { width }]}><LinearGradient colors={colors} style={[styles.catBox, { width, height: width }]}><MaterialCommunityIcons name={icon} size={Math.max(22, Math.min(30, width * 0.44))} color="#fff" /></LinearGradient><Text numberOfLines={2} style={styles.catText}>{label}</Text></Pressable>;
}

function Feature({ title, text, image, onPress, width }: { title: string; text: string; image: ImageSourcePropType; onPress: () => void; width: number }) {
  return (
    <RoyalCard onPress={onPress} style={[styles.feature, { width }]} contentStyle={styles.featureContent}>
      <ImageBackground source={image} style={styles.featureBg} imageStyle={styles.featureImg}>
        <LinearGradient colors={['rgba(0,0,0,0.10)', 'rgba(0,0,0,0.78)']} style={StyleSheet.absoluteFill} />
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureText}>{text}</Text>
        <View style={styles.featureArrow}><Ionicons name="arrow-forward" color="#fff" size={18} /></View>
      </ImageBackground>
    </RoyalCard>
  );
}

function Destination({ title, location, rating, image, onPress }: { title: string; location: string; rating: string; image: ImageSourcePropType; onPress: () => void }) {
  return <Pressable onPress={onPress} style={styles.dest}><ImageBackground source={image} style={styles.destBg} imageStyle={styles.destImg}><LinearGradient colors={['rgba(0,0,0,0.02)', 'rgba(0,0,0,0.72)']} style={StyleSheet.absoluteFill} /><View style={styles.rating}><Text style={styles.ratingText}>★ {rating}</Text></View><View style={styles.destCopy}><Text style={styles.destTitle}>{title}</Text><Text style={styles.destLoc}>⌖  {location}</Text></View></ImageBackground></Pressable>;
}

const styles = StyleSheet.create({
  root: { flex: 1, marginHorizontal: 0, marginTop: 0 },
  ambientGlow: { position: 'absolute', top: 88, right: -92, width: 210, height: 210, borderRadius: 105, backgroundColor: 'rgba(244,183,68,0.10)' },
  content: { paddingTop: 30, paddingBottom: 178 },
  contentCompact: { paddingTop: 22, paddingBottom: 188 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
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
  memberCard: { marginBottom: 18, borderColor: 'rgba(244,183,68,0.28)' },
  memberContent: { padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  memberCopy: { flex: 1 },
  memberEyebrow: { color: royalTheme.colors.goldSoft, fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  memberTitle: { color: 'rgba(255,255,255,0.86)', fontSize: 13, lineHeight: 18, fontWeight: '800', marginTop: 3 },
  memberIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(244,183,68,0.14)', alignItems: 'center', justifyContent: 'center' },
  hello: { color: '#fff', fontSize: 29, lineHeight: 35, fontFamily: 'serif', fontWeight: '700' },
  sub: { color: 'rgba(255,255,255,0.78)', fontSize: 17, marginTop: 4, marginBottom: 18 },
  search: { height: 62, borderRadius: 20, borderWidth: 1, borderColor: royalTheme.colors.borderStrong, backgroundColor: 'rgba(3,56,47,0.57)', paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  searchText: { color: 'rgba(255,255,255,0.86)', fontSize: 16, flex: 1 },
  hero: { height: 252, borderRadius: 26, overflow: 'hidden', borderWidth: 1, borderColor: '#c98c2f', marginBottom: 14, ...royalTheme.shadow },
  heroCompact: { height: 226 },
  heroImg: { borderRadius: 26 },
  heroBody: { flex: 1, padding: 20, justifyContent: 'center' },
  kicker: { color: '#ffc247', fontSize: 12, fontWeight: '900', letterSpacing: 1.8 },
  heroTitle: { color: '#fff', fontFamily: 'serif', fontSize: 28, lineHeight: 35, marginTop: 9, fontWeight: '700' },
  heroTitleCompact: { fontSize: 25, lineHeight: 31 },
  heroSub: { color: '#fff', fontSize: 15, lineHeight: 22, marginTop: 11 },
  heroBottom: { marginTop: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroRoyalButton: { width: 174 },
  dots: { flexDirection: 'row', gap: 7 },
  dotActive: { width: 15, height: 8, borderRadius: 5, backgroundColor: '#ffc86b' },
  dot: { width: 8, height: 8, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.33)' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 22 },
  statCard: { flex: 1, borderRadius: 20 },
  statContent: { paddingVertical: 12, paddingHorizontal: 8, alignItems: 'center' },
  statValue: { color: '#fff', fontFamily: 'serif', fontSize: 20, fontWeight: '900' },
  statLabel: { color: royalTheme.colors.textFaint, fontSize: 10, fontWeight: '800', textTransform: 'uppercase', marginTop: 3 },
  categories: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 },
  catWrap: { alignItems: 'center', flexShrink: 0 },
  catBox: { borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,194,71,0.55)', alignItems: 'center', justifyContent: 'center' },
  catText: { color: '#fff', fontSize: 11, lineHeight: 13, marginTop: 7, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  feature: { height: 158, borderRadius: 22, marginBottom: 14 },
  featureContent: { padding: 0, flex: 1 },
  featureBg: { flex: 1, padding: 15 },
  featureImg: { borderRadius: 22 },
  featureTitle: { color: '#fff', fontFamily: 'serif', fontSize: 22, lineHeight: 27, fontWeight: '700' },
  featureText: { color: '#fff', fontSize: 13, lineHeight: 18, marginTop: 6 },
  featureArrow: { position: 'absolute', left: 15, bottom: 15, width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.82)', alignItems: 'center', justifyContent: 'center' },
  conciergeBanner: { marginTop: 4, marginBottom: 16, borderColor: 'rgba(244,183,68,0.26)' },
  conciergeContent: { padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  conciergeIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(244,183,68,0.12)', alignItems: 'center', justifyContent: 'center' },
  conciergeTitle: { color: '#fff', fontSize: 16, fontWeight: '900' },
  conciergeText: { color: royalTheme.colors.textMuted, fontSize: 12, lineHeight: 17, marginTop: 3 },
  section: { marginTop: 12, marginBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { color: '#fff', fontFamily: 'serif', fontSize: 24, lineHeight: 30, fontWeight: '700' },
  viewAll: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  viewAllText: { color: royalTheme.colors.gold, fontSize: 15, fontWeight: '800' },
  destList: { gap: 12, paddingRight: 20 },
  dest: { width: 170, height: 178, borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)' },
  destBg: { flex: 1 },
  destImg: { borderRadius: 18 },
  rating: { position: 'absolute', right: 10, top: 10, backgroundColor: 'rgba(3,23,20,0.9)', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 5 },
  ratingText: { color: '#fff', fontSize: 13, fontWeight: '900' },
  destCopy: { position: 'absolute', left: 12, right: 10, bottom: 13 },
  destTitle: { color: '#fff', fontSize: 18, fontWeight: '800' },
  destLoc: { color: '#fff', fontSize: 12, marginTop: 5 },
});
