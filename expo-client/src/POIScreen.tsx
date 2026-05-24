import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MobileFavorite, isSaved } from './favorites';
import { POICategory, categoryImages, poiCategories, premiumPOIs } from './poiCatalog';

type CategoryFilter = 'All' | POICategory;

type POIListItem = {
  id: string;
  type: 'poi';
  title: string;
  subtitle: string;
  rating: string;
  image: string;
};

export function POIScreen({ favorites, onOpen, onSave }: { favorites: MobileFavorite[]; onOpen: (item: POIListItem) => void; onSave: (item: POIListItem) => void }) {
  const [active, setActive] = useState<CategoryFilter>('All');
  const categories: CategoryFilter[] = ['All', ...poiCategories];
  const visible = active === 'All' ? premiumPOIs : premiumPOIs.filter((poi) => poi.category === active);

  return (
    <View>
      <Text style={styles.intro}>Discover Sri Lanka by premium travel category.</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {categories.map((category) => (
          <Pressable key={category} onPress={() => setActive(category)} style={[styles.chip, active === category && styles.chipActive]}>
            <Text style={[styles.chipText, active === category && styles.chipTextActive]}>{category}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <Text style={styles.count}>{visible.length} curated places</Text>
      <View style={styles.cards}>
        {visible.map((poi) => {
          const item: POIListItem = {
            id: poi.id,
            type: 'poi',
            title: poi.title,
            subtitle: `${poi.location} · ${poi.subtitle}`,
            rating: poi.rating,
            image: categoryImages[poi.category],
          };
          const saved = isSaved(favorites, item.id);
          return (
            <Pressable key={poi.id} style={styles.card} onPress={() => onOpen(item)}>
              <ImageBackground source={{ uri: item.image }} style={styles.image} imageStyle={styles.imageRadius}>
                <View style={styles.overlay} />
                <Pressable style={styles.heart} onPress={() => onSave(item)}>
                  <Ionicons name="heart" size={18} color={saved ? '#d4af37' : '#fff'} />
                </Pressable>
                <View style={styles.rating}><Text style={styles.ratingText}>{poi.rating} ★</Text></View>
              </ImageBackground>
              <View style={styles.body}>
                <Text style={styles.category}>{poi.category}</Text>
                <Text style={styles.title}>{poi.title}</Text>
                <Text style={styles.sub}>{poi.location} · {poi.subtitle}</Text>
                <View style={styles.metaRow}>
                  <Text style={styles.meta}>{poi.bestTime}</Text>
                  <Text style={styles.meta}>{poi.duration}</Text>
                </View>
                <Text style={styles.luxury}>{poi.luxuryTag}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { color: 'rgba(255,255,255,0.62)', fontSize: 14, lineHeight: 22, marginBottom: 14 },
  chips: { gap: 10, paddingBottom: 16 },
  chip: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', paddingHorizontal: 14, paddingVertical: 10 },
  chipActive: { backgroundColor: '#d4af37' },
  chipText: { color: 'rgba(255,255,255,0.72)', fontSize: 12, fontWeight: '900' },
  chipTextActive: { color: '#080705' },
  count: { color: '#d4af37', fontSize: 12, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 14 },
  cards: { gap: 18 },
  card: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(255,255,255,0.055)', overflow: 'hidden' },
  image: { height: 220 },
  imageRadius: { borderTopLeftRadius: 30, borderTopRightRadius: 30 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.24)' },
  heart: { position: 'absolute', top: 14, left: 14, width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(0,0,0,0.62)', alignItems: 'center', justifyContent: 'center' },
  rating: { position: 'absolute', top: 14, right: 14, borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.62)', paddingHorizontal: 10, paddingVertical: 6 },
  ratingText: { color: '#fff', fontSize: 12, fontWeight: '900' },
  body: { padding: 18 },
  category: { color: '#d4af37', fontSize: 11, fontWeight: '900', letterSpacing: 2, textTransform: 'uppercase' },
  title: { color: '#fff', fontSize: 24, fontWeight: '900', marginTop: 8 },
  sub: { color: 'rgba(255,255,255,0.58)', fontSize: 13, lineHeight: 20, marginTop: 6 },
  metaRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  meta: { color: 'rgba(255,255,255,0.70)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6, fontSize: 11, fontWeight: '800' },
  luxury: { color: '#d4af37', fontSize: 12, fontWeight: '900', marginTop: 12 },
});
