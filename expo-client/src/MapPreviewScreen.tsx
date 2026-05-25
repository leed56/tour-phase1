import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Image, ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import { MobileFavorite, isSaved } from './favorites';
import { MobileLanguage } from './mobileI18n';
import { getMapCopy } from './mobileScreenCopy';
import { getPublicMobilePOICards, type MobileCardItem } from './publicMobileAdapters';

type MapPreviewProps = {
  language: MobileLanguage;
  favorites: MobileFavorite[];
  extraPOIs?: MobileCardItem[];
  onOpen: (item: MobileCardItem) => void;
  onSave: (item: MobileCardItem) => void;
};

const categories = ['All', 'Heritage', 'Beach', 'Wildlife', 'Hill Country', 'Family'];
const routeStops = ['Colombo', 'Sigiriya', 'Kandy', 'Ella', 'Galle'];
const sriLankaMapImage = 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/Sri_Lanka_location_map.svg/501px-Sri_Lanka_location_map.svg.png';

const pinPositions = [
  { top: '71%', left: '37%' }, // Colombo / west coast
  { top: '34%', left: '49%' }, // Sigiriya / cultural triangle
  { top: '52%', left: '47%' }, // Kandy
  { top: '61%', left: '58%' }, // Ella / hill country
  { top: '82%', left: '42%' }, // Galle / south coast
  { top: '69%', left: '68%' }, // Yala / wildlife
  { top: '48%', left: '39%' }, // west/central
  { top: '25%', left: '55%' }, // north central
];

function categoryFor(item: MobileCardItem) {
  const text = `${item.title} ${item.subtitle}`.toLowerCase();
  if (text.includes('beach') || text.includes('coast') || text.includes('galle') || text.includes('bentota')) return 'Beach';
  if (text.includes('wildlife') || text.includes('safari') || text.includes('yala')) return 'Wildlife';
  if (text.includes('ella') || text.includes('tea') || text.includes('hill')) return 'Hill Country';
  if (text.includes('family')) return 'Family';
  return 'Heritage';
}

export function MapPreviewScreen({ language, favorites, extraPOIs = [], onOpen, onSave }: MapPreviewProps) {
  const copy = getMapCopy(language);
  const isRTL = language === 'ar';
  const textAlign = isRTL ? 'right' : 'left';
  const rowDirection = isRTL ? 'row-reverse' : 'row';
  const [activeCategory, setActiveCategory] = useState('All');
  const [activePOI, setActivePOI] = useState<MobileCardItem | null>(null);

  const pois = useMemo(() => {
    const merged = [...extraPOIs, ...getPublicMobilePOICards(8)];
    const seen = new Set<string>();
    return merged.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return Boolean(item.title);
    }).slice(0, 8);
  }, [extraPOIs]);

  const filteredPOIs = useMemo(() => {
    if (activeCategory === 'All') return pois;
    return pois.filter((item) => categoryFor(item) === activeCategory);
  }, [activeCategory, pois]);

  const selected = activePOI || filteredPOIs[0] || pois[0];

  return (
    <View style={styles.panel}>
      <View style={[styles.topRow, { flexDirection: rowDirection }]}>
        <View style={styles.iconCircle}><Ionicons name="map" size={30} color="#d4af37" /></View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { textAlign }]}>{copy.title}</Text>
          <Text style={[styles.text, { textAlign }]}>{copy.text}</Text>
        </View>
      </View>

      <View style={[styles.routeStrip, { flexDirection: rowDirection }]}>
        {routeStops.map((stop, index) => (
          <View key={stop} style={styles.routeStop}>
            <View style={styles.routeDot}><Text style={styles.routeDotText}>{index + 1}</Text></View>
            <Text style={styles.routeStopText}>{stop}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.chips, { flexDirection: rowDirection }]}>
        {categories.map((category) => (
          <Pressable key={category} onPress={() => { setActiveCategory(category); setActivePOI(null); }} style={[styles.chip, activeCategory === category && styles.chipActive]}>
            <Text style={[styles.chipText, activeCategory === category && styles.chipTextActive]}>{category}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.mapCanvas}>
        <View style={styles.mapGlow} />
        <Image source={{ uri: sriLankaMapImage }} style={styles.realMap} resizeMode="contain" />
        <View style={styles.mapOverlay} />
        <Text style={styles.mapCredit}>Sri Lanka map preview</Text>
        {filteredPOIs.map((poi, index) => {
          const pos = pinPositions[index % pinPositions.length];
          const saved = isSaved(favorites, poi.id);
          const isActive = selected?.id === poi.id;
          return (
            <Pressable key={poi.id} onPress={() => setActivePOI(poi)} style={[styles.pin, pos, isActive && styles.pinActive, saved && styles.pinSaved]}>
              <Ionicons name={saved ? 'heart' : 'location'} size={isActive ? 18 : 14} color={isActive ? '#080705' : '#d4af37'} />
            </Pressable>
          );
        })}
      </View>

      {selected && (
        <View style={styles.poiCard}>
          <ImageBackground source={{ uri: selected.image }} style={styles.poiImage} imageStyle={styles.poiImageRadius}>
            <View style={styles.imageOverlay} />
            <Pressable style={styles.savePin} onPress={() => onSave(selected)}>
              <Ionicons name="heart" size={18} color={isSaved(favorites, selected.id) ? '#d4af37' : '#fff'} />
            </Pressable>
          </ImageBackground>
          <View style={styles.poiBody}>
            <Text style={[styles.kicker, { textAlign }]}>{categoryFor(selected)} · {selected.rating} ★</Text>
            <Text style={[styles.poiTitle, { textAlign }]}>{selected.title}</Text>
            <Text style={[styles.poiText, { textAlign }]}>{selected.subtitle}</Text>
            <Pressable onPress={() => onOpen(selected)} style={[styles.openButton, { flexDirection: rowDirection }]}>
              <Ionicons name="navigate" size={16} color="#080705" />
              <Text style={styles.openButtonText}>{isRTL ? 'فتح التفاصيل' : 'Open POI detail'}</Text>
            </Pressable>
          </View>
        </View>
      )}

      <Text style={[styles.note, { textAlign }]}>{isRTL ? 'هذه خريطة سريلانكا حقيقية للمعاينة. يمكن ربط Google Maps لاحقاً.' : 'This uses a real Sri Lanka map image for preview. Google Maps live pins can connect in the next production phase.'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 20 },
  topRow: { gap: 14, alignItems: 'flex-start' },
  iconCircle: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, borderColor: 'rgba(212,175,55,0.28)', backgroundColor: 'rgba(212,175,55,0.08)', alignItems: 'center', justifyContent: 'center' },
  title: { color: '#fff', fontSize: 26, fontWeight: '900' },
  text: { color: 'rgba(255,255,255,0.62)', fontSize: 13, lineHeight: 21, marginTop: 8 },
  routeStrip: { flexWrap: 'wrap', gap: 8, marginTop: 18 },
  routeStop: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, backgroundColor: 'rgba(212,175,55,0.08)', borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', paddingHorizontal: 9, paddingVertical: 7 },
  routeDot: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#d4af37', alignItems: 'center', justifyContent: 'center' },
  routeDotText: { color: '#080705', fontSize: 10, fontWeight: '900' },
  routeStopText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  chips: { flexWrap: 'wrap', gap: 8, marginTop: 18 },
  chip: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 12, paddingVertical: 9 },
  chipActive: { borderColor: 'rgba(212,175,55,0.70)', backgroundColor: 'rgba(212,175,55,0.14)' },
  chipText: { color: 'rgba(255,255,255,0.60)', fontSize: 11, fontWeight: '900' },
  chipTextActive: { color: '#d4af37' },
  mapCanvas: { height: 430, borderRadius: 28, borderWidth: 1, borderColor: 'rgba(212,175,55,0.20)', backgroundColor: 'rgba(0,0,0,0.28)', marginTop: 18, overflow: 'hidden' },
  mapGlow: { position: 'absolute', width: 230, height: 310, borderRadius: 115, backgroundColor: 'rgba(212,175,55,0.10)', top: 50, left: 82, transform: [{ rotate: '-8deg' }] },
  realMap: { position: 'absolute', top: 18, bottom: 18, left: 18, right: 18, opacity: 0.72, tintColor: '#d4af37' },
  mapOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.18)' },
  mapCredit: { position: 'absolute', bottom: 14, right: 16, color: 'rgba(255,255,255,0.34)', fontSize: 11, fontWeight: '800' },
  pin: { position: 'absolute', width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: 'rgba(212,175,55,0.45)', backgroundColor: 'rgba(0,0,0,0.70)', alignItems: 'center', justifyContent: 'center' },
  pinActive: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#d4af37', borderColor: '#d4af37' },
  pinSaved: { borderColor: '#d4af37' },
  poiCard: { marginTop: 16, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(255,255,255,0.05)', overflow: 'hidden' },
  poiImage: { height: 150 },
  poiImageRadius: { borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  imageOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.22)' },
  savePin: { position: 'absolute', top: 12, right: 12, width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(0,0,0,0.62)', alignItems: 'center', justifyContent: 'center' },
  poiBody: { padding: 15 },
  kicker: { color: '#d4af37', fontSize: 10, letterSpacing: 1.6, textTransform: 'uppercase', fontWeight: '900' },
  poiTitle: { color: '#fff', fontSize: 20, fontWeight: '900', marginTop: 7 },
  poiText: { color: 'rgba(255,255,255,0.58)', fontSize: 12, lineHeight: 19, marginTop: 5 },
  openButton: { marginTop: 13, alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 16, backgroundColor: '#d4af37', paddingVertical: 12 },
  openButtonText: { color: '#080705', fontWeight: '900', fontSize: 12 },
  note: { color: 'rgba(255,255,255,0.40)', fontSize: 11, lineHeight: 17, marginTop: 14 },
});
