import { StyleSheet, View, Animated } from 'react-native';
import { useEffect, useRef } from 'react';
import { royalTheme } from './theme/royalTheme';

function ShimmerBlock({ style }: { style: object }) {
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.95, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.45, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return <Animated.View style={[style, { opacity: pulse }]} />;
}

export function MobileSkeletonCard() {
  return (
    <View style={styles.card}>
      <ShimmerBlock style={styles.image} />
      <ShimmerBlock style={styles.lineLarge} />
      <ShimmerBlock style={styles.lineSmall} />
      <View style={styles.pills}>
        <ShimmerBlock style={styles.pill} />
        <ShimmerBlock style={styles.pill} />
      </View>
    </View>
  );
}

export function MobileSkeletonList({ count = 3 }: { count?: number }) {
  return (
    <View style={styles.list}>
      {Array.from({ length: count }).map((_, index) => <MobileSkeletonCard key={index} />)}
    </View>
  );
}

export function MobileSkeletonCatalogueRow() {
  return (
    <View style={styles.catalogueRow}>
      <ShimmerBlock style={styles.catalogueThumb} />
      <View style={styles.catalogueCopy}>
        <ShimmerBlock style={styles.catalogueLine} />
        <ShimmerBlock style={styles.catalogueLineShort} />
      </View>
      <ShimmerBlock style={styles.catalogueRate} />
    </View>
  );
}

export function MobileSkeletonCatalogueList({ count = 5 }: { count?: number }) {
  return (
    <View style={styles.list}>
      {Array.from({ length: count }).map((_, index) => <MobileSkeletonCatalogueRow key={index} />)}
    </View>
  );
}

export function MobileSkeletonProfile() {
  return (
    <View style={styles.profile}>
      <View style={styles.profileHeader}>
        <ShimmerBlock style={styles.profileAvatar} />
        <View style={{ flex: 1, gap: 8 }}>
          <ShimmerBlock style={[styles.catalogueLine, { width: '55%' }]} />
          <ShimmerBlock style={[styles.catalogueLineShort, { width: '40%' }]} />
        </View>
      </View>
      <View style={styles.profileStats}>
        {Array.from({ length: 3 }).map((_, i) => <ShimmerBlock key={i} style={styles.profileStat} />)}
      </View>
      <ShimmerBlock style={styles.profileCard} />
    </View>
  );
}

export function MobileSkeletonPanel() {
  return (
    <View style={styles.panel}>
      <View style={styles.iconCircle} />
      <View style={styles.panelTitle} />
      <View style={styles.panelLine} />
      <View style={styles.panelLineShort} />
      <View style={styles.pills}>
        <View style={styles.pillWide} />
        <View style={styles.pillWide} />
      </View>
    </View>
  );
}

export function MobileSkeletonFeed({ count = 3 }: { count?: number }) {
  return (
    <View style={styles.list}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.feedItem}>
          <View style={styles.feedHeader}>
            <View style={styles.feedAvatar} />
            <View style={{ flex: 1, gap: 6 }}>
              <View style={[styles.catalogueLine, { width: '42%' }]} />
              <View style={[styles.catalogueLineShort, { width: '58%' }]} />
            </View>
          </View>
          <View style={styles.feedHero} />
          <View style={styles.lineLarge} />
          <View style={styles.pills}>
            <View style={styles.pill} />
            <View style={styles.pill} />
            <View style={styles.pill} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 14 },
  card: { borderRadius: 28, borderWidth: 1, borderColor: royalTheme.colors.border, backgroundColor: royalTheme.colors.surface, padding: 14 },
  image: { height: 150, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.08)' },
  lineLarge: { height: 20, width: '72%', borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.08)', marginTop: 14 },
  lineSmall: { height: 14, width: '48%', borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.06)', marginTop: 10 },
  pills: { flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' },
  pill: { width: 72, height: 24, borderRadius: 12, backgroundColor: royalTheme.colors.goldSurface },
  pillWide: { width: 128, height: 32, borderRadius: 16, backgroundColor: royalTheme.colors.goldSurface },
  panel: { borderRadius: 30, borderWidth: 1, borderColor: royalTheme.colors.border, backgroundColor: royalTheme.colors.surface, padding: 20 },
  iconCircle: { width: 58, height: 58, borderRadius: 29, backgroundColor: royalTheme.colors.goldSurface },
  panelTitle: { height: 26, width: '70%', borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.08)', marginTop: 18 },
  panelLine: { height: 14, width: '92%', borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.06)', marginTop: 14 },
  panelLineShort: { height: 14, width: '62%', borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.06)', marginTop: 9 },
  feedItem: { borderRadius: 22, backgroundColor: royalTheme.colors.surface, borderWidth: 1, borderColor: royalTheme.colors.border, padding: 14, gap: 10 },
  feedHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  feedAvatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.08)' },
  feedHero: { height: 180, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.08)' },
  catalogueRow: {
    minHeight: 94,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    backgroundColor: royalTheme.colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 9,
  },
  catalogueThumb: { width: 88, height: 74, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)' },
  catalogueCopy: { flex: 1, gap: 8 },
  catalogueLine: { height: 14, width: '72%', borderRadius: 7, backgroundColor: 'rgba(255,255,255,0.08)' },
  catalogueLineShort: { height: 11, width: '48%', borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.06)' },
  catalogueRate: { width: 38, height: 22, borderRadius: 8, backgroundColor: royalTheme.colors.goldSurface },
  profile: { gap: 18 },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  profileAvatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.08)' },
  profileStats: { flexDirection: 'row', justifyContent: 'space-around' },
  profileStat: { width: 48, height: 48, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.06)' },
  profileCard: { height: 110, borderRadius: 22, backgroundColor: royalTheme.colors.surface, borderWidth: 1, borderColor: royalTheme.colors.border },
});
