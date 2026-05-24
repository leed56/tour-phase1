import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { I18nManager, Pressable, StyleSheet, Text, View } from 'react-native';
import { MobileLanguage } from './mobileI18n';
import { getMapCopy } from './mobileScreenCopy';

const routeStops = [
  { id: 'colombo', title: 'Colombo', subtitle: 'VIP arrival · City hotels', icon: 'business' as const },
  { id: 'sigiriya', title: 'Sigiriya', subtitle: 'Royal heritage · Sunrise climb', icon: 'triangle' as const },
  { id: 'kandy', title: 'Kandy', subtitle: 'Culture · Temple route', icon: 'flower' as const },
  { id: 'ella', title: 'Ella', subtitle: 'Tea country · Viewpoints', icon: 'leaf' as const },
  { id: 'galle', title: 'Galle', subtitle: 'Fort walk · Coast dining', icon: 'sunny' as const },
];

function getLocalizedLabels(language: MobileLanguage) {
  if (language === 'ar') {
    return {
      route: 'طريق فاخر مقترح',
      liveMap: 'الخريطة الحقيقية لاحقاً',
      note: 'هذه معاينة مسار. يمكن ربط الخريطة الحقيقية لاحقاً مع نقاط الاهتمام والفنادق والحجوزات.',
      family: 'مناسب للعائلة',
      halal: 'حلال مناسب',
      privateVan: 'سيارة خاصة',
    };
  }
  if (language === 'ta') {
    return {
      route: 'பரிந்துரைக்கப்பட்ட luxury route',
      liveMap: 'Real map பின்னர் வரும்',
      note: 'இது route preview. பின்னர் POI, hotels, bookings உடன் real map இணைக்கலாம்.',
      family: 'Family friendly',
      halal: 'Halal friendly',
      privateVan: 'Private van',
    };
  }
  if (language === 'si') {
    return {
      route: 'යෝජිත luxury route',
      liveMap: 'Real map පසුව',
      note: 'මෙය route preview එකක්. පසුව POI, hotels සහ bookings සමඟ real map සම්බන්ධ කළ හැක.',
      family: 'Family friendly',
      halal: 'Halal friendly',
      privateVan: 'Private van',
    };
  }
  if (language === 'fr') {
    return {
      route: 'Route de luxe suggérée',
      liveMap: 'Carte réelle plus tard',
      note: 'Aperçu de route. La vraie carte pourra être connectée avec POI, hôtels et réservations.',
      family: 'Famille',
      halal: 'Halal',
      privateVan: 'Van privé',
    };
  }
  return {
    route: 'Suggested luxury route',
    liveMap: 'Real map later',
    note: 'This is a route preview. A real map can connect later with POIs, hotels and booking data.',
    family: 'Family friendly',
    halal: 'Halal friendly',
    privateVan: 'Private van',
  };
}

export function MapPreviewScreen({ language = 'en' }: { language?: MobileLanguage }) {
  const copy = getMapCopy(language);
  const labels = useMemo(() => getLocalizedLabels(language), [language]);
  const isRTL = I18nManager.isRTL || language === 'ar';

  return (
    <View style={styles.panel}>
      <View style={[styles.headerRow, isRTL && styles.rowReverse]}>
        <View style={styles.iconCircle}><Ionicons name="map" size={30} color="#d4af37" /></View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, isRTL && styles.rtlText]}>{copy.title}</Text>
          <Text style={[styles.text, isRTL && styles.rtlText]}>{copy.text}</Text>
        </View>
      </View>

      <View style={styles.mapCard}>
        <View style={styles.mapGrid} />
        <View style={styles.routeLine} />
        {routeStops.map((stop, index) => (
          <View key={stop.id} style={[styles.stopDot, { top: 24 + index * 48, left: 28 + (index % 2) * 145 }]}>
            <Ionicons name={stop.icon} size={16} color="#080705" />
          </View>
        ))}
        <View style={styles.mapBadge}><Text style={styles.mapBadgeText}>{labels.liveMap}</Text></View>
      </View>

      <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>{labels.route}</Text>
      <View style={styles.stops}>
        {routeStops.map((stop, index) => (
          <Pressable key={stop.id} style={[styles.stopCard, isRTL && styles.rowReverse]}>
            <View style={styles.stopNumber}><Text style={styles.stopNumberText}>{index + 1}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.stopTitle, isRTL && styles.rtlText]}>{stop.title}</Text>
              <Text style={[styles.stopSub, isRTL && styles.rtlText]}>{stop.subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.35)" />
          </Pressable>
        ))}
      </View>

      <View style={styles.chips}>
        {[labels.family, labels.halal, labels.privateVan].map((item) => <Text key={item} style={styles.chip}>{item}</Text>)}
      </View>
      <Text style={[styles.note, isRTL && styles.rtlText]}>{labels.note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 20 },
  headerRow: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  rowReverse: { flexDirection: 'row-reverse' },
  iconCircle: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, borderColor: 'rgba(212,175,55,0.28)', backgroundColor: 'rgba(212,175,55,0.08)', alignItems: 'center', justifyContent: 'center' },
  title: { color: '#fff', fontSize: 27, fontWeight: '900' },
  text: { color: 'rgba(255,255,255,0.62)', fontSize: 13, lineHeight: 21, marginTop: 8 },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  mapCard: { height: 270, borderRadius: 28, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(212,175,55,0.20)', backgroundColor: 'rgba(212,175,55,0.08)', marginTop: 20 },
  mapGrid: { ...StyleSheet.absoluteFillObject, opacity: 0.18, backgroundColor: 'rgba(255,255,255,0.08)' },
  routeLine: { position: 'absolute', top: 45, bottom: 45, left: 88, width: 3, borderRadius: 99, backgroundColor: 'rgba(212,175,55,0.52)', transform: [{ rotate: '-18deg' }] },
  stopDot: { position: 'absolute', width: 36, height: 36, borderRadius: 18, backgroundColor: '#d4af37', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#080705' },
  mapBadge: { position: 'absolute', right: 14, bottom: 14, borderRadius: 999, backgroundColor: 'rgba(0,0,0,0.62)', paddingHorizontal: 12, paddingVertical: 8 },
  mapBadgeText: { color: '#d4af37', fontSize: 11, fontWeight: '900' },
  sectionTitle: { color: '#fff', fontSize: 19, fontWeight: '900', marginTop: 20 },
  stops: { gap: 10, marginTop: 12 },
  stopCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.06)', padding: 13 },
  stopNumber: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#d4af37', alignItems: 'center', justifyContent: 'center' },
  stopNumberText: { color: '#080705', fontWeight: '900' },
  stopTitle: { color: '#fff', fontSize: 15, fontWeight: '900' },
  stopSub: { color: 'rgba(255,255,255,0.55)', fontSize: 12, marginTop: 3 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  chip: { overflow: 'hidden', borderRadius: 999, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(212,175,55,0.08)', color: '#d4af37', fontSize: 11, fontWeight: '900', paddingHorizontal: 11, paddingVertical: 7 },
  note: { color: 'rgba(255,255,255,0.45)', fontSize: 12, lineHeight: 19, marginTop: 14 },
});
