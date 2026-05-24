import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

export function ItineraryPreview() {
  const days = [
    ['Day 1', 'Colombo VIP arrival', 'Airport pickup, luxury check-in, sunset dinner'],
    ['Day 2', 'Sigiriya heritage', 'Private guide, sunrise climb, boutique stay'],
    ['Day 3', 'Kandy and tea route', 'Temple visit, scenic drive, hill-country hotel'],
  ];

  return (
    <View style={styles.panel}>
      <Ionicons name="route" size={32} color="#d4af37" />
      <Text style={styles.title}>AI Luxury Itinerary</Text>
      <Text style={styles.text}>Preview a premium Sri Lanka route. Later this will connect to Gemini itinerary generation.</Text>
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
  dayCard: { marginTop: 14, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.06)', padding: 14 },
  day: { color: '#d4af37', fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 2 },
  dayTitle: { color: '#fff', fontSize: 17, fontWeight: '900', marginTop: 6 },
  dayText: { color: 'rgba(255,255,255,0.58)', fontSize: 13, lineHeight: 20, marginTop: 5 },
});
