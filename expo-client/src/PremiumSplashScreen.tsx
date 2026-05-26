import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

export function PremiumSplashScreen() {
  return (
    <View style={styles.root}>
      <LinearGradient colors={['#00120f', '#003328', '#00120f']} style={StyleSheet.absoluteFill} />
      <View style={styles.logoCircle}>
        <Text style={styles.mark}>CR</Text>
      </View>
      <Text style={styles.brand}>CEYLON</Text>
      <Text style={styles.subBrand}>ROYAL TRAVELS</Text>
      <Text style={styles.country}>SRI LANKA</Text>
      <Text style={styles.tagline}>Luxury journeys, crafted intelligently</Text>
      <View style={styles.loader}><View style={styles.loaderFill} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#00120f', paddingHorizontal: 28 },
  logoCircle: { width: 104, height: 104, borderRadius: 52, borderWidth: 1, borderColor: 'rgba(244,183,68,0.75)', backgroundColor: 'rgba(244,183,68,0.12)', alignItems: 'center', justifyContent: 'center', marginBottom: 26 },
  mark: { color: '#f4b744', fontSize: 36, fontWeight: '900', letterSpacing: 1.4 },
  brand: { color: '#f4b744', fontSize: 38, fontFamily: 'serif', fontWeight: '800', letterSpacing: 2.6 },
  subBrand: { color: '#f4b744', fontSize: 13, fontWeight: '900', letterSpacing: 3.2, marginTop: 5 },
  country: { color: '#f4b744', fontSize: 9, letterSpacing: 4.2, marginTop: 4 },
  tagline: { color: 'rgba(255,255,255,0.68)', marginTop: 24, fontSize: 14, textAlign: 'center' },
  loader: { width: 176, height: 5, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.12)', marginTop: 34, overflow: 'hidden' },
  loaderFill: { width: '68%', height: '100%', backgroundColor: '#f4b744', borderRadius: 999 },
});
