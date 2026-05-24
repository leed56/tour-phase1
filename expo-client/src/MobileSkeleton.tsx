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

const styles = StyleSheet.create({
  list: { gap: 14 },
  card: { borderRadius: 28, borderWidth: 1, borderColor: 'rgba(212,175,55,0.14)', backgroundColor: 'rgba(255,255,255,0.045)', padding: 14 },
  image: { height: 150, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.08)' },
  lineLarge: { height: 20, width: '72%', borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.08)', marginTop: 14 },
  lineSmall: { height: 14, width: '48%', borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.06)', marginTop: 10 },
  pills: { flexDirection: 'row', gap: 8, marginTop: 12 },
  pill: { width: 72, height: 24, borderRadius: 12, backgroundColor: 'rgba(212,175,55,0.10)' },
});
