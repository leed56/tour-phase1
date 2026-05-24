import { Ionicons } from '@expo/vector-icons';
import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import { getSafeImageUri } from './mobileImages';
import { premiumPOIs } from './poiCatalog';

export type MobileDetailItem = {
  id?: string;
  title: string;
  subtitle: string;
  image: string;
  rating: string;
};

export function MobileDetail({ item, saved, onBack, onSave }: { item: MobileDetailItem; saved: boolean; onBack: () => void; onSave: () => void }) {
  const poi = premiumPOIs.find((entry) => entry.id === item.id || entry.title === item.title);
  const safeImage = getSafeImageUri(item.image);

  return (
    <View style={styles.card}>
      <Pressable onPress={onBack} style={styles.back}>
        <Ionicons name="arrow-back" size={18} color="#fff" />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      <ImageBackground source={{ uri: safeImage }} style={styles.image} imageStyle={styles.imageRadius}>
        <View style={styles.overlay} />
        <Pressable onPress={onSave} style={styles.heart}>
          <Ionicons name="heart" size={20} color={saved ? '#d4af37' : '#fff'} />
        </Pressable>
        <View style={styles.rating}><Ionicons name="star" size={13} color="#d4af37" /><Text style={styles.ratingText}>{item.rating}</Text></View>
      </ImageBackground>

      <Text style={styles.kicker}>{poi?.category || 'Premium Detail'}</Text>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.subtitle}>{item.subtitle}</Text>

      {poi && (
        <View style={styles.metaWrap}>
          <MetaPill icon="location" text={`${poi.location}, ${poi.district}`} />
          <MetaPill icon="time" text={poi.bestTime} />
          <MetaPill icon="hourglass" text={poi.duration} />
          <MetaPill icon="diamond" text={poi.luxuryTag} />
          <MetaPill icon="people" text={poi.familyFriendly ? 'Family Friendly' : 'Adults Preferred'} />
          <MetaPill icon="git-branch" text={`${poi.category} Route`} />
        </View>
      )}

      {['Private travel planning', 'Luxury hotel and route support', 'Vehicle matching available', 'AI itinerary ready'].map((point) => (
        <View key={point} style={styles.bullet}><Ionicons name="checkmark-circle" size={18} color="#d4af37" /><Text style={styles.bulletText}>{point}</Text></View>
      ))}

      <Pressable onPress={onSave} style={styles.goldButton}><Text style={styles.goldText}>{saved ? 'Saved to collection' : 'Save to collection'}</Text></Pressable>
    </View>
  );
}

function MetaPill({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return <View style={styles.metaPill}><Ionicons name={icon} size={12} color="#d4af37" /><Text style={styles.metaText}>{text}</Text></View>;
}

const styles = StyleSheet.create({
  card: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 16 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  backText: { color: '#fff', fontWeight: '800' },
  image: { height: 260, borderRadius: 24, overflow: 'hidden' },
  imageRadius: { borderRadius: 24 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.20)' },
  heart: { position: 'absolute', top: 14, right: 14, width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(0,0,0,0.62)', alignItems: 'center', justifyContent: 'center' },
  rating: { position: 'absolute', top: 14, left: 14, flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.62)', paddingHorizontal: 11, paddingVertical: 7 },
  ratingText: { color: '#fff', fontSize: 12, fontWeight: '900' },
  kicker: { color: '#d4af37', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '900', marginTop: 18 },
  title: { color: '#fff', fontSize: 30, lineHeight: 36, fontWeight: '900', marginTop: 8 },
  subtitle: { color: 'rgba(255,255,255,0.62)', fontSize: 14, lineHeight: 22, marginTop: 8 },
  metaWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  metaPill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(212,175,55,0.14)', backgroundColor: 'rgba(255,255,255,0.04)', paddingHorizontal: 10, paddingVertical: 7 },
  metaText: { color: 'rgba(255,255,255,0.72)', fontSize: 11, fontWeight: '800' },
  bullet: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  bulletText: { color: 'rgba(255,255,255,0.72)', fontSize: 14 },
  goldButton: { marginTop: 20, borderRadius: 18, backgroundColor: '#d4af37', paddingVertical: 14, alignItems: 'center' },
  goldText: { color: '#0b0905', fontWeight: '900' },
});
