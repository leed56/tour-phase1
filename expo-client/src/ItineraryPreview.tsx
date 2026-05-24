import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { MobileFavorite } from './favorites';
import { MobileLanguage } from './mobileI18n';
import { getItineraryCopy } from './mobileScreenCopy';
import { buildLuxuryRouteSuggestions } from './TravelRecommendation';

export function ItineraryPreview({ favorites = [], language = 'en' }: { favorites?: MobileFavorite[]; language?: MobileLanguage }) {
  const copy = getItineraryCopy(language);
  const days = [
    ['Day 1', 'Colombo VIP arrival', 'Airport pickup, luxury check-in, sunset dinner'],
    ['Day 2', 'Sigiriya heritage', 'Private guide, sunrise climb, boutique stay'],
    ['Day 3', 'Kandy and tea route', 'Temple visit, scenic drive, hill-country hotel'],
  ];
  const suggestions = buildLuxuryRouteSuggestions(favorites);

  return (
    <View style={styles.panel}>
      <Ionicons name="route" size={32} color="#d4af37" />
      <Text style={styles.title}>{copy.title}</Text>
      <Text style={styles.text}>{copy.text}</Text>

      <Text style={styles.sectionTitle}>{copy.smartRoutes}</Text>
      {suggestions.map((route) => (
        <View key={route.id} style={styles.routeCard}>
          <View style={styles.routeTop}>
            <Text style={styles.routeTheme}>{route.theme}</Text>
            <Text style={styles.routeDays}>{route.days} {copy.days}</Text>
          </View>
          <Text style={styles.routeTitle}>{route.title}</Text>
          <Text style={styles.routeText}>{route.subtitle}</Text>
          <Text style={styles.poiText}>{route.matchingPOIs.length} {copy.matchedPois}</Text>
        </View>
      ))}

      <Text style={styles.sectionTitle}>{copy.samplePreview}</Text>
      {days.map(([day, title, text]) => (
        <View key={day} style={styles.dayCard}>
          <Text style={styles.day}>{day}</Text>
          <Text style={styles.dayTitle}>{title}</Text>
          <Text style={styles.dayText}>{text}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 22 },
  title: { color: '#fff', fontSize: 28, fontWeight: '900', marginTop: 16 },
  text: { color: 'rgba(255,255,255,0.62)', fontSize: 14, lineHeight: 22, marginTop: 10 },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: '900', marginTop: 22, marginBottom: 4 },
  routeCard: { marginTop: 12, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(212,175,55,0.08)', padding: 16 },
  routeTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  routeTheme: { color: '#d4af37', fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 2 },
  routeDays: { color: '#080705', backgroundColor: '#d4af37', borderRadius: 999, overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 4, fontSize: 11, fontWeight: '900' },
  routeTitle: { color: '#fff', fontSize: 19, fontWeight: '900', marginTop: 10 },
  routeText: { color: 'rgba(255,255,255,0.62)', fontSize: 13, lineHeight: 20, marginTop: 5 },
  poiText: { color: '#d4af37', fontSize: 12, fontWeight: '900', marginTop: 10 },
  dayCard: { marginTop: 14, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.06)', padding: 14 },
  day: { color: '#d4af37', fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 2 },
  dayTitle: { color: '#fff', fontSize: 17, fontWeight: '900', marginTop: 6 },
  dayText: { color: 'rgba(255,255,255,0.58)', fontSize: 13, lineHeight: 20, marginTop: 5 },
});
