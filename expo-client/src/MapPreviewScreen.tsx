import { Ionicons } from '@expo/vector-icons';
import { useMemo, useRef, useState } from 'react';
import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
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

type Coordinate = { latitude: number; longitude: number };
type MapCategory = { value: string; label: string };
type RouteStop = { label: string; key: string; coordinate: Coordinate };

const categories: MapCategory[] = [
  { value: 'All', label: 'All' },
  { value: 'Heritage', label: 'Heritage' },
  { value: 'Beach', label: 'Beach' },
  { value: 'Wildlife', label: 'Wildlife / Animals' },
  { value: 'Hill Country', label: 'Hill Country' },
  { value: 'Family', label: 'Family' },
];

const sriLankaRegion = {
  latitude: 7.8731,
  longitude: 80.7718,
  latitudeDelta: 3.9,
  longitudeDelta: 2.6,
};

const coordinates: Record<string, Coordinate> = {
  colombo: { latitude: 6.9271, longitude: 79.8612 },
  negombo: { latitude: 7.2083, longitude: 79.8358 },
  sigiriya: { latitude: 7.9570, longitude: 80.7603 },
  dambulla: { latitude: 7.8731, longitude: 80.6510 },
  kandy: { latitude: 7.2906, longitude: 80.6337 },
  ella: { latitude: 6.8667, longitude: 81.0466 },
  nuwara: { latitude: 6.9497, longitude: 80.7891 },
  galle: { latitude: 6.0535, longitude: 80.2210 },
  bentota: { latitude: 6.4214, longitude: 80.0054 },
  mirissa: { latitude: 5.9483, longitude: 80.4716 },
  yala: { latitude: 6.3725, longitude: 81.5207 },
  anuradhapura: { latitude: 8.3114, longitude: 80.4037 },
  polonnaruwa: { latitude: 7.9403, longitude: 81.0188 },
  ritigala: { latitude: 8.1195, longitude: 80.6530 },
  unawatuna: { latitude: 6.0108, longitude: 80.2495 },
  arugam: { latitude: 6.8404, longitude: 81.8368 },
  pasikuda: { latitude: 7.9296, longitude: 81.5612 },
  hikkaduwa: { latitude: 6.1407, longitude: 80.1012 },
  horton: { latitude: 6.8021, longitude: 80.8072 },
  adams: { latitude: 6.8096, longitude: 80.4994 },
  lipton: { latitude: 6.7876, longitude: 81.0417 },
  udawalawe: { latitude: 6.4386, longitude: 80.8887 },
  wilpattu: { latitude: 8.4564, longitude: 80.0010 },
  minneriya: { latitude: 8.0390, longitude: 80.9030 },
  sinharaja: { latitude: 6.4167, longitude: 80.4167 },
  pinnawala: { latitude: 7.3008, longitude: 80.3889 },
};

const routeStops: RouteStop[] = [
  { label: 'Colombo', key: 'colombo', coordinate: coordinates.colombo },
  { label: 'Negombo', key: 'negombo', coordinate: coordinates.negombo },
  { label: 'Sigiriya', key: 'sigiriya', coordinate: coordinates.sigiriya },
  { label: 'Dambulla', key: 'dambulla', coordinate: coordinates.dambulla },
  { label: 'Kandy', key: 'kandy', coordinate: coordinates.kandy },
  { label: 'Nuwara Eliya', key: 'nuwara', coordinate: coordinates.nuwara },
  { label: 'Ella', key: 'ella', coordinate: coordinates.ella },
  { label: 'Yala', key: 'yala', coordinate: coordinates.yala },
  { label: 'Galle', key: 'galle', coordinate: coordinates.galle },
  { label: 'Bentota', key: 'bentota', coordinate: coordinates.bentota },
];

const fallbackPins = Object.values(coordinates);

function categoryFor(item: MobileCardItem) {
  const text = `${item.title} ${item.subtitle}`.toLowerCase();
  if (text.includes('beach') || text.includes('coast') || text.includes('galle') || text.includes('bentota') || text.includes('mirissa') || text.includes('unawatuna') || text.includes('pasikuda') || text.includes('hikkaduwa') || text.includes('arugam')) return 'Beach';
  if (text.includes('wildlife') || text.includes('animal') || text.includes('safari') || text.includes('yala') || text.includes('udawalawe') || text.includes('wilpattu') || text.includes('minneriya') || text.includes('sinharaja') || text.includes('pinnawala')) return 'Wildlife';
  if (text.includes('ella') || text.includes('tea') || text.includes('hill') || text.includes('nuwara') || text.includes('horton') || text.includes('adam') || text.includes('lipton')) return 'Hill Country';
  if (text.includes('family')) return 'Family';
  return 'Heritage';
}

function hasExactCoordinate(item: MobileCardItem) {
  return typeof item.latitude === 'number' && typeof item.longitude === 'number' && !Number.isNaN(item.latitude) && !Number.isNaN(item.longitude);
}

function coordinateFor(item: MobileCardItem, index: number): Coordinate {
  if (hasExactCoordinate(item)) {
    return { latitude: item.latitude as number, longitude: item.longitude as number };
  }
  const text = `${item.id} ${item.title} ${item.subtitle}`.toLowerCase();
  const match = Object.entries(coordinates).find(([key]) => text.includes(key));
  return match?.[1] || fallbackPins[index % fallbackPins.length];
}

export function MapPreviewScreen({ language, favorites, extraPOIs = [], onOpen, onSave }: MapPreviewProps) {
  const mapRef = useRef<MapView | null>(null);
  const copy = getMapCopy(language);
  const isRTL = language === 'ar';
  const textAlign = isRTL ? 'right' : 'left';
  const rowDirection = isRTL ? 'row-reverse' : 'row';
  const [activeCategory, setActiveCategory] = useState('All');
  const [activePOI, setActivePOI] = useState<MobileCardItem | null>(null);
  const [activeStop, setActiveStop] = useState<string | null>(null);

  const pois = useMemo(() => {
    const merged = [...extraPOIs, ...getPublicMobilePOICards()];
    const seen = new Set<string>();
    return merged.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return Boolean(item.title);
    });
  }, [extraPOIs]);

  const mappedPOIs = useMemo(
    () => pois.map((item, index) => ({
      ...item,
      source: item.source || 'local',
      coordinate: coordinateFor(item, index),
      category: categoryFor(item),
      exactCoordinate: hasExactCoordinate(item),
    })),
    [pois]
  );

  const filteredPOIs = useMemo(() => {
    if (activeCategory === 'All') return mappedPOIs;
    return mappedPOIs.filter((item) => item.category === activeCategory);
  }, [activeCategory, mappedPOIs]);

  const sourceStats = useMemo(() => {
    const firebase = filteredPOIs.filter((item) => item.source === 'firebase').length;
    const local = filteredPOIs.length - firebase;
    return { firebase, local };
  }, [filteredPOIs]);

  const selected = activePOI || filteredPOIs[0] || mappedPOIs[0];

  const focusRouteStop = (stop: RouteStop) => {
    setActiveStop(stop.key);
    const matchedPOI = mappedPOIs.find((item) => `${item.id} ${item.title} ${item.subtitle}`.toLowerCase().includes(stop.key));
    if (matchedPOI) setActivePOI(matchedPOI);
    mapRef.current?.animateToRegion({ ...stop.coordinate, latitudeDelta: 0.55, longitudeDelta: 0.45 }, 550);
  };

  return (
    <View style={styles.panel}>
      <View style={[styles.topRow, { flexDirection: rowDirection }]}>
        <View style={styles.iconCircle}><Ionicons name="map" size={30} color="#d4af37" /></View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { textAlign }]}>{copy.title}</Text>
          <Text style={[styles.text, { textAlign }]}>{copy.text}</Text>
        </View>
      </View>

      <Text style={[styles.routeTitle, { textAlign }]}>{isRTL ? 'أماكن سريعة' : 'Quick Sri Lanka stops'}</Text>
      <View style={[styles.routeStrip, { flexDirection: rowDirection }]}>
        {routeStops.map((stop, index) => (
          <Pressable key={stop.key} onPress={() => focusRouteStop(stop)} style={[styles.routeStop, activeStop === stop.key && styles.routeStopActive]}>
            <View style={styles.routeDot}><Text style={styles.routeDotText}>{index + 1}</Text></View>
            <Text style={styles.routeStopText}>{stop.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={[styles.chips, { flexDirection: rowDirection }]}>
        {categories.map((category) => (
          <Pressable key={category.value} onPress={() => { setActiveCategory(category.value); setActivePOI(null); setActiveStop(null); }} style={[styles.chip, activeCategory === category.value && styles.chipActive]}>
            <Text style={[styles.chipText, activeCategory === category.value && styles.chipTextActive]}>{category.label}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={[styles.countText, { textAlign }]}>{filteredPOIs.length} POIs shown · Firebase {sourceStats.firebase} · Local {sourceStats.local}</Text>

      <View style={styles.mapFrame}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={sriLankaRegion}
          mapType="terrain"
          showsCompass={false}
          showsUserLocation={false}
          showsMyLocationButton={false}
          toolbarEnabled={false}
        >
          {filteredPOIs.map((poi) => {
            const saved = isSaved(favorites, poi.id);
            const isActive = selected?.id === poi.id;
            return (
              <Marker key={poi.id} coordinate={poi.coordinate} title={`${poi.title} · ${poi.source === 'firebase' ? 'Firebase' : 'Local'}`} description={poi.subtitle} onPress={() => setActivePOI(poi)}>
                <View style={[styles.marker, isActive && styles.markerActive, saved && styles.markerSaved, poi.exactCoordinate && styles.markerExact, poi.source === 'firebase' && styles.markerFirebase]}>
                  <Ionicons name={saved ? 'heart' : 'location'} size={isActive ? 18 : 14} color={isActive ? '#080705' : '#d4af37'} />
                </View>
              </Marker>
            );
          })}
        </MapView>
        <View pointerEvents="none" style={styles.mapLuxuryOverlay} />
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
            <Text style={[styles.kicker, { textAlign }]}>{categoryFor(selected)} · {selected.rating} ★ · {selected.source === 'firebase' ? 'Firebase' : 'Local'}</Text>
            <Text style={[styles.poiTitle, { textAlign }]}>{selected.title}</Text>
            <Text style={[styles.poiText, { textAlign }]}>{selected.subtitle}</Text>
            <Pressable onPress={() => onOpen(selected)} style={[styles.openButton, { flexDirection: rowDirection }]}>
              <Ionicons name="navigate" size={16} color="#080705" />
              <Text style={styles.openButtonText}>{isRTL ? 'فتح التفاصيل' : 'Open POI detail'}</Text>
            </Pressable>
          </View>
        </View>
      )}

      <Text style={[styles.note, { textAlign }]}>
        {isRTL ? 'Firebase تظهر أولاً إذا كانت منشورة. العناصر المحلية تظهر كنسخة احتياطية.' : 'Firebase pins are loaded first when published. Local pins remain as fallback.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 20 },
  topRow: { gap: 14, alignItems: 'flex-start' },
  iconCircle: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, borderColor: 'rgba(212,175,55,0.28)', backgroundColor: 'rgba(212,175,55,0.08)', alignItems: 'center', justifyContent: 'center' },
  title: { color: '#fff', fontSize: 26, fontWeight: '900' },
  text: { color: 'rgba(255,255,255,0.62)', fontSize: 13, lineHeight: 21, marginTop: 8 },
  routeTitle: { color: '#d4af37', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.3, fontWeight: '900', marginTop: 18 },
  routeStrip: { flexWrap: 'wrap', gap: 8, marginTop: 10 },
  routeStop: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, backgroundColor: 'rgba(212,175,55,0.08)', borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', paddingHorizontal: 9, paddingVertical: 7 },
  routeStopActive: { borderColor: 'rgba(212,175,55,0.80)', backgroundColor: 'rgba(212,175,55,0.18)' },
  routeDot: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#d4af37', alignItems: 'center', justifyContent: 'center' },
  routeDotText: { color: '#080705', fontSize: 10, fontWeight: '900' },
  routeStopText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  chips: { flexWrap: 'wrap', gap: 8, marginTop: 18 },
  chip: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 12, paddingVertical: 9 },
  chipActive: { borderColor: 'rgba(212,175,55,0.70)', backgroundColor: 'rgba(212,175,55,0.14)' },
  chipText: { color: 'rgba(255,255,255,0.60)', fontSize: 11, fontWeight: '900' },
  chipTextActive: { color: '#d4af37' },
  countText: { color: 'rgba(255,255,255,0.44)', fontSize: 11, marginTop: 10, fontWeight: '800' },
  mapFrame: { height: 430, borderRadius: 28, borderWidth: 1, borderColor: 'rgba(212,175,55,0.20)', marginTop: 12, overflow: 'hidden', backgroundColor: '#111' },
  map: { flex: 1 },
  mapLuxuryOverlay: { ...StyleSheet.absoluteFillObject, borderRadius: 28, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)' },
  marker: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: 'rgba(212,175,55,0.65)', backgroundColor: 'rgba(0,0,0,0.76)', alignItems: 'center', justifyContent: 'center' },
  markerActive: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#d4af37', borderColor: '#d4af37' },
  markerSaved: { borderColor: '#d4af37' },
  markerExact: { borderColor: '#f5d76e' },
  markerFirebase: { backgroundColor: 'rgba(12,60,34,0.88)', borderColor: '#5ef0a8' },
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
