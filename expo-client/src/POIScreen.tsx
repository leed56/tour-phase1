import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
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

const categoryGuides: Record<CategoryFilter, string> = {
  All: 'A curated island-wide collection across culture, coast, hills, wildlife, food, shopping and spiritual routes.',
  Heritage: 'Ancient kingdoms, UNESCO sites, forts, ruins and royal history experiences.',
  Beach: 'Luxury coastlines, family swimming beaches, surf bays and sunset villa routes.',
  'Hill Country': 'Tea estates, misty mountain viewpoints, railway icons and cool-climate escapes.',
  Wildlife: 'Safari parks, elephants, leopards, rainforest trails and nature-focused route stops.',
  Adventure: 'Soft adventure, rafting, whale watching, surfing, boat trips and scenic hikes.',
  Religious: 'Sacred temples, mosques, churches and multi-faith pilgrimage places.',
  Food: 'Local food trails, tea tasting, seafood dining, markets and cultural cuisine.',
  Shopping: 'Premium malls, gem stops, souvenirs, crafts, city precincts and boutique shopping.',
};

export function POIScreen({ favorites, onOpen, onSave }: { favorites: MobileFavorite[]; onOpen: (item: POIListItem) => void; onSave: (item: POIListItem) => void }) {
  const [active, setActive] = useState<CategoryFilter>('All');
  const [query, setQuery] = useState('');
  const categories: CategoryFilter[] = ['All', ...poiCategories];

  const visible = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return premiumPOIs.filter((poi) => {
      const categoryMatch = active === 'All' || poi.category === active;
      const queryMatch = !keyword || [poi.title, poi.category, poi.location, poi.district, poi.subtitle, poi.luxuryTag].join(' ').toLowerCase().includes(keyword);
      return categoryMatch && queryMatch;
    });
  }, [active, query]);

  const familyCount = visible.filter((poi) => poi.familyFriendly).length;

  return (
    <View>
      <Text style={styles.intro}>Discover Sri Lanka by premium travel category, location, family suitability and luxury route value.</Text>

      <View style={styles.guideBox}>
        <View style={styles.guideIcon}><Ionicons name={iconForCategory(active)} size={23} color="#d4af37" /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.guideTitle}>{active === 'All' ? 'All premium POIs' : active}</Text>
          <Text style={styles.guideText}>{categoryGuides[active]}</Text>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color="#d4af37" />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search POI, city, district, category..."
          placeholderTextColor="rgba(255,255,255,0.34)"
          style={styles.searchInput}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {categories.map((category) => {
          const count = category === 'All' ? premiumPOIs.length : premiumPOIs.filter((poi) => poi.category === category).length;
          return (
            <Pressable key={category} onPress={() => setActive(category)} style={[styles.chip, active === category && styles.chipActive]}>
              <Text style={[styles.chipText, active === category && styles.chipTextActive]}>{category}</Text>
              <Text style={[styles.chipCount, active === category && styles.chipCountActive]}>{count}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.summaryRow}>
        <SummaryBox value={String(visible.length)} label="Curated places" />
        <SummaryBox value={String(familyCount)} label="Family friendly" />
        <SummaryBox value={active === 'All' ? '8' : '1'} label="Categories" />
      </View>

      <Text style={styles.count}>{visible.length} matching POIs</Text>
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
                  {poi.familyFriendly && <Text style={styles.meta}>Family</Text>}
                </View>
                <Text style={styles.luxury}>{poi.luxuryTag}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {visible.length === 0 && (
        <View style={styles.emptyBox}>
          <Ionicons name="compass" size={30} color="#d4af37" />
          <Text style={styles.emptyTitle}>No POIs found</Text>
          <Text style={styles.emptyText}>Try another category or search by city, district, beach, safari, temple, tea, food or shopping.</Text>
        </View>
      )}
    </View>
  );
}

function iconForCategory(category: CategoryFilter): keyof typeof Ionicons.glyphMap {
  if (category === 'Beach') return 'sunny';
  if (category === 'Hill Country') return 'trail-sign';
  if (category === 'Wildlife') return 'paw';
  if (category === 'Adventure') return 'bicycle';
  if (category === 'Religious') return 'flower';
  if (category === 'Food') return 'restaurant';
  if (category === 'Shopping') return 'bag';
  if (category === 'Heritage') return 'business';
  return 'compass';
}

function SummaryBox({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.summaryBox}>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { color: 'rgba(255,255,255,0.62)', fontSize: 14, lineHeight: 22, marginBottom: 14 },
  guideBox: { flexDirection: 'row', gap: 14, borderRadius: 26, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(212,175,55,0.08)', padding: 16, marginBottom: 14 },
  guideIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(0,0,0,0.28)', alignItems: 'center', justifyContent: 'center' },
  guideTitle: { color: '#fff', fontSize: 18, fontWeight: '900' },
  guideText: { color: 'rgba(255,255,255,0.58)', fontSize: 13, lineHeight: 20, marginTop: 5 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', paddingHorizontal: 14, marginBottom: 14 },
  searchInput: { color: '#fff', flex: 1, minHeight: 50, fontSize: 14 },
  chips: { gap: 10, paddingBottom: 16 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', paddingHorizontal: 14, paddingVertical: 10 },
  chipActive: { backgroundColor: '#d4af37' },
  chipText: { color: 'rgba(255,255,255,0.72)', fontSize: 12, fontWeight: '900' },
  chipTextActive: { color: '#080705' },
  chipCount: { color: '#d4af37', fontSize: 10, fontWeight: '900', backgroundColor: 'rgba(0,0,0,0.26)', borderRadius: 99, paddingHorizontal: 7, paddingVertical: 2 },
  chipCountActive: { color: '#080705', backgroundColor: 'rgba(255,255,255,0.32)' },
  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  summaryBox: { flex: 1, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(212,175,55,0.14)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 12 },
  summaryValue: { color: '#fff', fontSize: 19, fontWeight: '900' },
  summaryLabel: { color: 'rgba(255,255,255,0.45)', fontSize: 10, marginTop: 4 },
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
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  meta: { color: 'rgba(255,255,255,0.70)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6, fontSize: 11, fontWeight: '800' },
  luxury: { color: '#d4af37', fontSize: 12, fontWeight: '900', marginTop: 12 },
  emptyBox: { borderRadius: 26, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 22, alignItems: 'center' },
  emptyTitle: { color: '#fff', fontSize: 20, fontWeight: '900', marginTop: 12 },
  emptyText: { color: 'rgba(255,255,255,0.55)', textAlign: 'center', lineHeight: 21, marginTop: 8 },
});
