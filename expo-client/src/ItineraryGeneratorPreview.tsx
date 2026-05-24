import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MobileFavorite } from './favorites';
import { MobileLanguage } from './mobileI18n';
import { getItineraryCopy } from './mobileScreenCopy';
import { buildLuxuryRouteSuggestions } from './TravelRecommendation';

type TravelStyle = 'Royal Heritage' | 'Coast & Safari' | 'Tea Country' | 'Family Comfort';

const stylesList: TravelStyle[] = ['Royal Heritage', 'Coast & Safari', 'Tea Country', 'Family Comfort'];

function makeDays(style: TravelStyle) {
  if (style === 'Coast & Safari') {
    return [
      ['Day 1', 'Galle Fort boutique arrival', 'Private transfer, fort walk, ocean dinner'],
      ['Day 2', 'South coast villa stay', 'Mirissa or Bentota beach, spa and sunset'],
      ['Day 3', 'Yala safari luxury camp', 'Private jeep safari, wildlife guide and camp dinner'],
    ];
  }
  if (style === 'Tea Country') {
    return [
      ['Day 1', 'Kandy cultural welcome', 'Temple visit, garden walk and luxury hotel'],
      ['Day 2', 'Tea estate bungalow', 'Scenic drive, tea tasting and cool weather stay'],
      ['Day 3', 'Ella slow luxury', 'Nine Arch Bridge, viewpoints and relaxed dining'],
    ];
  }
  if (style === 'Family Comfort') {
    return [
      ['Day 1', 'Colombo soft arrival', 'Airport pickup, easy check-in and family dinner'],
      ['Day 2', 'Kandy family route', 'Short cultural stops, private van and child-friendly hotel'],
      ['Day 3', 'Bentota beach comfort', 'Slow beach day, pool villa and optional boat safari'],
    ];
  }
  return [
    ['Day 1', 'Colombo VIP arrival', 'Airport meet, luxury check-in and sunset dining'],
    ['Day 2', 'Sigiriya royal heritage', 'Private guide, sunrise climb and boutique stay'],
    ['Day 3', 'Kandy culture route', 'Temple visit, scenic drive and hill-country hotel'],
  ];
}

export function ItineraryGeneratorPreview({ favorites = [], language = 'en' }: { favorites?: MobileFavorite[]; language?: MobileLanguage }) {
  const copy = getItineraryCopy(language);
  const [style, setStyle] = useState<TravelStyle>('Royal Heritage');
  const [generated, setGenerated] = useState(false);
  const suggestions = useMemo(() => buildLuxuryRouteSuggestions(favorites), [favorites]);
  const days = useMemo(() => makeDays(style), [style]);
  const savedBoost = favorites.length > 0 ? `${favorites.length} saved places used as preference signals.` : 'No saved places yet. Save POIs/hotels to personalize this route.';

  return (
    <View style={screenStyles.panel}>
      <View style={screenStyles.topRow}>
        <View style={screenStyles.iconCircle}><Ionicons name="git-branch" size={28} color="#d4af37" /></View>
        <View style={{ flex: 1 }}>
          <Text style={screenStyles.title}>{copy.title}</Text>
          <Text style={screenStyles.text}>{copy.text}</Text>
        </View>
      </View>

      <Text style={screenStyles.sectionTitle}>Choose travel style</Text>
      <View style={screenStyles.chips}>
        {stylesList.map((item) => (
          <Pressable key={item} onPress={() => { setStyle(item); setGenerated(false); }} style={[screenStyles.chip, style === item && screenStyles.chipActive]}>
            <Text style={[screenStyles.chipText, style === item && screenStyles.chipTextActive]}>{item}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={() => setGenerated(true)} style={screenStyles.generateButton}>
        <Ionicons name="sparkles" size={18} color="#080705" />
        <Text style={screenStyles.generateText}>Generate preview itinerary</Text>
      </Pressable>

      {generated && (
        <View style={screenStyles.generatedBox}>
          <Text style={screenStyles.routeKicker}>Local preview · Gemini pending</Text>
          <Text style={screenStyles.routeTitle}>{style} Route</Text>
          <Text style={screenStyles.routeText}>{savedBoost}</Text>
          {days.map(([day, title, text]) => (
            <View key={day} style={screenStyles.dayCard}>
              <Text style={screenStyles.day}>{day}</Text>
              <Text style={screenStyles.dayTitle}>{title}</Text>
              <Text style={screenStyles.dayText}>{text}</Text>
            </View>
          ))}
        </View>
      )}

      <Text style={screenStyles.sectionTitle}>{copy.smartRoutes}</Text>
      {suggestions.slice(0, 2).map((route) => (
        <View key={route.id} style={screenStyles.suggestionCard}>
          <Text style={screenStyles.routeKicker}>{route.theme} · {route.days} {copy.days}</Text>
          <Text style={screenStyles.routeTitle}>{route.title}</Text>
          <Text style={screenStyles.routeText}>{route.subtitle}</Text>
          <Text style={screenStyles.goldText}>{route.matchingPOIs.length} {copy.matchedPois}</Text>
        </View>
      ))}
    </View>
  );
}

const screenStyles = StyleSheet.create({
  panel: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 20 },
  topRow: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  iconCircle: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, borderColor: 'rgba(212,175,55,0.28)', backgroundColor: 'rgba(212,175,55,0.08)', alignItems: 'center', justifyContent: 'center' },
  title: { color: '#fff', fontSize: 26, fontWeight: '900' },
  text: { color: 'rgba(255,255,255,0.62)', fontSize: 13, lineHeight: 21, marginTop: 8 },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: '900', marginTop: 22 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chip: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 12, paddingVertical: 9 },
  chipActive: { borderColor: 'rgba(212,175,55,0.70)', backgroundColor: 'rgba(212,175,55,0.14)' },
  chipText: { color: 'rgba(255,255,255,0.60)', fontSize: 11, fontWeight: '900' },
  chipTextActive: { color: '#d4af37' },
  generateButton: { marginTop: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 18, backgroundColor: '#d4af37', paddingVertical: 14 },
  generateText: { color: '#080705', fontWeight: '900' },
  generatedBox: { marginTop: 18, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(212,175,55,0.22)', backgroundColor: 'rgba(212,175,55,0.08)', padding: 16 },
  suggestionCard: { marginTop: 12, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(255,255,255,0.05)', padding: 15 },
  routeKicker: { color: '#d4af37', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '900' },
  routeTitle: { color: '#fff', fontSize: 19, fontWeight: '900', marginTop: 8 },
  routeText: { color: 'rgba(255,255,255,0.62)', fontSize: 13, lineHeight: 20, marginTop: 5 },
  goldText: { color: '#d4af37', fontSize: 12, fontWeight: '900', marginTop: 9 },
  dayCard: { marginTop: 12, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.20)', padding: 13 },
  day: { color: '#d4af37', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '900' },
  dayTitle: { color: '#fff', fontSize: 16, fontWeight: '900', marginTop: 5 },
  dayText: { color: 'rgba(255,255,255,0.58)', fontSize: 12, lineHeight: 19, marginTop: 4 },
});
