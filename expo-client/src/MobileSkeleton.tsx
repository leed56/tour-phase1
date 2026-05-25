import { StyleSheet, View } from 'react-native';

export function MobileSkeletonCard() {
  return (
    <View style={styles.card}>
      <View style={styles.image} />
      <View style={styles.lineLarge} />
      <View style={styles.lineSmall} />
      <View style={styles.pills}>
        <View style={styles.pill} />
        <View style={styles.pill} />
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
          <View style={styles.lineLarge} />
          <View style={styles.lineSmall} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 14 },
  card: { borderRadius: 28, borderWidth: 1, borderColor: 'rgba(212,175,55,0.14)', backgroundColor: 'rgba(255,255,255,0.045)', padding: 14 },
  image: { height: 150, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.08)' },
  lineLarge: { height: 20, width: '72%', borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.08)', marginTop: 14 },
  lineSmall: { height: 14, width: '48%', borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.06)', marginTop: 10 },
  pills: { flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' },
  pill: { width: 72, height: 24, borderRadius: 12, backgroundColor: 'rgba(212,175,55,0.10)' },
  pillWide: { width: 128, height: 32, borderRadius: 16, backgroundColor: 'rgba(212,175,55,0.10)' },
  panel: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.14)', backgroundColor: 'rgba(255,255,255,0.045)', padding: 20 },
  iconCircle: { width: 58, height: 58, borderRadius: 29, backgroundColor: 'rgba(212,175,55,0.10)' },
  panelTitle: { height: 26, width: '70%', borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.08)', marginTop: 18 },
  panelLine: { height: 14, width: '92%', borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.06)', marginTop: 14 },
  panelLineShort: { height: 14, width: '62%', borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.06)', marginTop: 9 },
  feedItem: { borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.055)', borderWidth: 1, borderColor: 'rgba(212,175,55,0.10)', padding: 14 },
});
