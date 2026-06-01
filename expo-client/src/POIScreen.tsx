import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MobileFavorite, isSaved } from './favorites';
import { MobilePressableScale, MobileFadeIn } from './MobileAnimated';
import { getSafeImageUri } from './mobileImages';
import { MobileTranslationKey, createMobileTranslator } from './mobileI18n';
import { POICategory, categoryImages, poiCategories, premiumPOIs } from './poiCatalog';
import type { MobileCardItem } from './publicMobileAdapters';
import { getPoiGalleryImages } from './PoiImageLoader';

type CategoryFilter = 'All' | POICategory;
type T = (key: MobileTranslationKey) => string;

type POIListItem = {
  id: string;
  type: 'poi';
  title: string;
  subtitle: string;
  rating: string;
  image: any;
  category?: string;
  location?: string;
  district?: string;
  bestTime?: string;
  duration?: string;
  luxuryTag?: string;
  familyFriendly?: boolean;
};

type RemotePOIInput = POIListItem | MobileCardItem;
type POIOptionalFields = Partial<Pick<POIListItem, 'category' | 'location' | 'district' | 'bestTime' | 'duration' | 'luxuryTag' | 'familyFriendly'>>;

type DisplayPOI = {
  id: string;
  title: string;
  category: POICategory;
  location: string;
  district: string;
  subtitle: string;
  rating: string;
  image: any;
  bestTime: string;
  duration: string;
  luxuryTag: string;
  familyFriendly: boolean;
};

function categoryKey(category: CategoryFilter): MobileTranslationKey {
  return `poi.cat.${category}` as MobileTranslationKey;
}

function guideKey(category: CategoryFilter): MobileTranslationKey {
  return `poi.guide.${category}` as MobileTranslationKey;
}

function normalizeCategory(category?: string): POICategory {
  if (poiCategories.includes(category as POICategory)) return category as POICategory;
  return 'Heritage';
}

function toDisplayPOI(item: RemotePOIInput): DisplayPOI {
  const optional = item as RemotePOIInput & POIOptionalFields;
  const category = normalizeCategory(optional.category);
  const location = optional.location || 'Sri Lanka';
  return {
    id: item.id,
    title: item.title,
    category,
    location,
    district: optional.district || location,
    subtitle: item.subtitle || 'Premium Sri Lanka experience',
    rating: item.rating || '4.8',
    image: item.image || getPoiGalleryImages(item.id)[0] || getSafeImageUri(categoryImages[category]),
    bestTime: optional.bestTime || 'Morning',
    duration: optional.duration || '2–4 hours',
    luxuryTag: optional.luxuryTag || 'Premium curated stop',
    familyFriendly: optional.familyFriendly ?? true,
  };
}

const fallbackT = createMobileTranslator('en');

export function POIScreen({ favorites, onOpen, onSave, t = fallbackT, extraPOIs = [] }: { favorites: MobileFavorite[]; onOpen: (item: POIListItem) => void; onSave: (item: POIListItem) => void; t?: T; extraPOIs?: RemotePOIInput[] }) {
  const [active, setActive] = useState<CategoryFilter>('All');
  const [query, setQuery] = useState('');
  const categories: CategoryFilter[] = ['All', ...poiCategories];
  const isRTL = t('tab.home') === 'الرئيسية';
  const textAlign = isRTL ? 'right' : 'left';
  const rowDirection = isRTL ? 'row-reverse' : 'row';

  const allPois = useMemo(() => {
    const localPois: DisplayPOI[] = premiumPOIs.map((poi) => {
      const gallery = getPoiGalleryImages(poi.id);
      const firstImage = gallery && gallery.length > 0 ? gallery[0] : null;
      return {
        id: poi.id,
        title: poi.title,
        category: poi.category,
        location: poi.location,
        district: poi.district,
        subtitle: poi.subtitle,
        rating: poi.rating,
        image: firstImage || getSafeImageUri(categoryImages[poi.category]),
        bestTime: poi.bestTime,
        duration: poi.duration,
        luxuryTag: poi.luxuryTag,
        familyFriendly: poi.familyFriendly,
      };
    });
    const remotePois = extraPOIs.map(toDisplayPOI);
    const remoteKeys = new Set(remotePois.map((poi) => poi.id));
    return [...remotePois, ...localPois.filter((poi) => !remoteKeys.has(poi.id))];
  }, [extraPOIs]);

  const visible = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return allPois.filter((poi) => {
      const categoryMatch = active === 'All' || poi.category === active;
      const queryMatch = !keyword || [poi.title, poi.category, poi.location, poi.district, poi.subtitle, poi.luxuryTag].join(' ').toLowerCase().includes(keyword);
      return categoryMatch && queryMatch;
    });
  }, [active, query, allPois]);

  const familyCount = visible.filter((poi) => poi.familyFriendly).length;

  return (
    <View>
      <Text style={[styles.intro, { textAlign }]}>{t('poi.intro')}</Text>

      <View style={[styles.guideBox, { flexDirection: rowDirection }]}>
        <View style={styles.guideIcon}><Ionicons name={iconForCategory(active)} size={23} color="#d4af37" /></View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.guideTitle, { textAlign }]}>{active === 'All' ? t('poi.allPremium') : t(categoryKey(active))}</Text>
          <Text style={[styles.guideText, { textAlign }]}>{t(guideKey(active))}</Text>
        </View>
      </View>

      <View style={[styles.searchBox, { flexDirection: rowDirection }]}>
        <Ionicons name="search" size={18} color="#d4af37" />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t('poi.searchPlaceholder')}
          placeholderTextColor="rgba(255,255,255,0.34)"
          style={[styles.searchInput, { textAlign }]}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {categories.map((category) => {
          const count = category === 'All' ? allPois.length : allPois.filter((poi) => poi.category === category).length;
          return (
            <Pressable key={category} onPress={() => setActive(category)} style={[styles.chip, { flexDirection: rowDirection }, active === category && styles.chipActive]}>
              <Text style={[styles.chipText, active === category && styles.chipTextActive]}>{t(categoryKey(category))}</Text>
              <Text style={[styles.chipCount, active === category && styles.chipCountActive]}>{count}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={[styles.summaryRow, { flexDirection: rowDirection }]}>
        <SummaryBox value={String(visible.length)} label={t('poi.curatedPlaces')} rtl={isRTL} />
        <SummaryBox value={String(familyCount)} label={t('poi.familyFriendly')} rtl={isRTL} />
        <SummaryBox value={active === 'All' ? String(poiCategories.length) : '1'} label={t('poi.categories')} rtl={isRTL} />
      </View>

      <Text style={[styles.count, { textAlign }]}>{visible.length} {t('poi.matching')}</Text>
      <View style={styles.cards}>
        {visible.map((poi, index) => {
          const item: POIListItem = {
            id: poi.id,
            type: 'poi',
            title: poi.title,
            subtitle: `${poi.location} · ${poi.subtitle}`,
            rating: poi.rating,
            image: poi.image,
            category: poi.category,
            location: poi.location,
            district: poi.district,
            bestTime: poi.bestTime,
            duration: poi.duration,
            luxuryTag: poi.luxuryTag,
            familyFriendly: poi.familyFriendly,
          };
          const saved = isSaved(favorites, item.id);
          return (
            <MobileFadeIn key={poi.id} delay={Math.min(index * 70, 420)}>
              <MobilePressableScale style={styles.card} onPress={() => onOpen(item)}>
                <ImageBackground source={typeof item.image === 'number' ? item.image : (item.image?.uri ? item.image : { uri: item.image })} style={styles.image} imageStyle={styles.imageRadius}>
                  <View style={styles.overlay} />
                  <Pressable style={[styles.heart, isRTL ? styles.heartRTL : styles.heartLTR]} onPress={() => onSave(item)}>
                    <Ionicons name="heart" size={18} color={saved ? '#d4af37' : '#fff'} />
                  </Pressable>
                  <View style={[styles.rating, isRTL ? styles.ratingRTL : styles.ratingLTR]}><Text style={styles.ratingText}>{poi.rating} ★</Text></View>
                </ImageBackground>
                <View style={styles.body}>
                  <Text style={[styles.category, { textAlign }]}>{t(categoryKey(poi.category))}</Text>
                  <Text style={[styles.title, { textAlign }]}>{poi.title}</Text>
                  <Text style={[styles.sub, { textAlign }]}>{poi.location} · {poi.subtitle}</Text>
                  <View style={[styles.metaRow, { flexDirection: rowDirection }]}> 
                    <Text style={styles.meta}>{poi.bestTime}</Text>
                    <Text style={styles.meta}>{poi.duration}</Text>
                    {poi.familyFriendly && <Text style={styles.meta}>{t('poi.family')}</Text>}
                  </View>
                  <Text style={[styles.luxury, { textAlign }]}>{poi.luxuryTag}</Text>
                </View>
              </MobilePressableScale>
            </MobileFadeIn>
          );
        })}
      </View>

      {visible.length === 0 && (
        <View style={styles.emptyBox}>
          <Ionicons name="compass" size={30} color="#d4af37" />
          <Text style={[styles.emptyTitle, { textAlign }]}>{t('poi.emptyTitle')}</Text>
          <Text style={[styles.emptyText, { textAlign }]}>{t('poi.emptyText')}</Text>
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

function SummaryBox({ value, label, rtl = false }: { value: string; label: string; rtl?: boolean }) {
  return (
    <View style={styles.summaryBox}>
      <Text style={[styles.summaryValue, { textAlign: rtl ? 'right' : 'left' }]}>{value}</Text>
      <Text style={[styles.summaryLabel, { textAlign: rtl ? 'right' : 'left' }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { color: 'rgba(255,255,255,0.62)', fontSize: 14, lineHeight: 22, marginBottom: 14 },
  guideBox: { gap: 14, borderRadius: 26, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(212,175,55,0.08)', padding: 16, marginBottom: 14 },
  guideIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(0,0,0,0.28)', alignItems: 'center', justifyContent: 'center' },
  guideTitle: { color: '#fff', fontSize: 18, fontWeight: '900' },
  guideText: { color: 'rgba(255,255,255,0.58)', fontSize: 13, lineHeight: 20, marginTop: 5 },
  searchBox: { alignItems: 'center', gap: 10, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', paddingHorizontal: 14, marginBottom: 14 },
  searchInput: { color: '#fff', flex: 1, minHeight: 50, fontSize: 14 },
  chips: { gap: 10, paddingBottom: 16 },
  chip: { alignItems: 'center', gap: 7, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', paddingHorizontal: 14, paddingVertical: 10 },
  chipActive: { backgroundColor: '#d4af37' },
  chipText: { color: 'rgba(255,255,255,0.72)', fontSize: 12, fontWeight: '900' },
  chipTextActive: { color: '#080705' },
  chipCount: { color: '#d4af37', fontSize: 10, fontWeight: '900', backgroundColor: 'rgba(0,0,0,0.26)', borderRadius: 99, paddingHorizontal: 7, paddingVertical: 2 },
  chipCountActive: { color: '#080705', backgroundColor: 'rgba(255,255,255,0.32)' },
  summaryRow: { gap: 10, marginBottom: 14 },
  summaryBox: { flex: 1, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(212,175,55,0.14)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 12 },
  summaryValue: { color: '#fff', fontSize: 19, fontWeight: '900' },
  summaryLabel: { color: 'rgba(255,255,255,0.45)', fontSize: 10, marginTop: 4 },
  count: { color: '#d4af37', fontSize: 12, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 14 },
  cards: { gap: 20, paddingBottom: 100 },
  card: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(255,255,255,0.055)', overflow: 'hidden' },
  image: { height: 220 },
  imageRadius: { borderTopLeftRadius: 30, borderTopRightRadius: 30 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.24)' },
  heart: { position: 'absolute', top: 14, width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(0,0,0,0.62)', alignItems: 'center', justifyContent: 'center' },
  heartLTR: { left: 14 },
  heartRTL: { right: 14 },
  rating: { position: 'absolute', top: 14, borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.62)', paddingHorizontal: 10, paddingVertical: 6 },
  ratingLTR: { right: 14 },
  ratingRTL: { left: 14 },
  ratingText: { color: '#fff', fontSize: 12, fontWeight: '900' },
  body: { padding: 18 },
  category: { color: '#d4af37', fontSize: 11, fontWeight: '900', letterSpacing: 2, textTransform: 'uppercase' },
  title: { color: '#fff', fontSize: 24, fontWeight: '900', marginTop: 8 },
  sub: { color: 'rgba(255,255,255,0.58)', fontSize: 13, lineHeight: 20, marginTop: 6 },
  metaRow: { flexWrap: 'wrap', gap: 8, marginTop: 12 },
  meta: { color: 'rgba(255,255,255,0.70)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6, fontSize: 11, fontWeight: '800' },
  luxury: { color: '#d4af37', fontSize: 12, fontWeight: '900', marginTop: 12 },
  emptyBox: { marginBottom: 42, borderRadius: 26, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 22, alignItems: 'center' },
  emptyTitle: { color: '#fff', fontSize: 20, fontWeight: '900', marginTop: 12 },
  emptyText: { color: 'rgba(255,255,255,0.55)', lineHeight: 21, marginTop: 8 },
});
