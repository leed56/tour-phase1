import { Ionicons } from '@expo/vector-icons';
import { ImageBackground, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { HomeEditorialPick } from '../homeEditorialPicks';
import { MobilePressableScale } from '../MobileAnimated';
import { royalFonts } from '../theme/royalFonts';
import { royalTheme } from '../theme/royalTheme';

type RoyalEditorialRailProps = {
  picks: HomeEditorialPick[];
  seasonLabel: string;
  headerKicker: string;
  headerTitle: string;
  onPick: (pick: HomeEditorialPick) => void;
};

export function RoyalEditorialRail({ picks, seasonLabel, headerKicker, headerTitle, onPick }: RoyalEditorialRailProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.kicker}>{headerKicker}</Text>
          <Text style={styles.title}>{headerTitle}</Text>
          <Text style={styles.season}>{seasonLabel}</Text>
        </View>
        <Ionicons name="diamond-outline" size={22} color={royalTheme.colors.gold} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail}>
        {picks.map((pick) => (
          <MobilePressableScale key={pick.id} onPress={() => onPick(pick)} style={styles.cardPress}>
            <ImageBackground source={pick.image} style={styles.card} imageStyle={styles.cardImage}>
              <LinearGradient colors={['rgba(0,0,0,0.08)', 'rgba(0,18,15,0.92)']} style={StyleSheet.absoluteFill} />
              <View style={styles.tag}>
                <Text style={styles.tagText}>{pick.tag}</Text>
              </View>
              <View style={styles.copy}>
                <Text style={styles.cardKicker}>{pick.kicker}</Text>
                <Text style={styles.cardTitle}>{pick.title}</Text>
                <Text style={styles.cardSub} numberOfLines={2}>
                  {pick.subtitle}
                </Text>
              </View>
            </ImageBackground>
          </MobilePressableScale>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 8, marginBottom: 8 },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 12 },
  kicker: { color: royalTheme.colors.goldSoft, fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 1.8 },
  title: { color: royalTheme.colors.text, fontSize: 20, fontFamily: royalFonts.display, marginTop: 4 },
  season: { color: royalTheme.colors.textMuted, fontSize: 11, fontFamily: royalFonts.ui, marginTop: 4 },
  rail: { gap: 12, paddingRight: 8 },
  cardPress: { width: 240 },
  card: { height: 190, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: royalTheme.colors.border },
  cardImage: { width: '100%', height: '100%', borderRadius: 20 },
  tag: {
    position: 'absolute',
    top: 12,
    left: 12,
    borderRadius: royalTheme.radius.pill,
    backgroundColor: 'rgba(0,18,15,0.72)',
    borderWidth: 1,
    borderColor: royalTheme.colors.borderStrong,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  tagText: { color: royalTheme.colors.gold, fontSize: 9, fontFamily: royalFonts.uiExtraBold },
  copy: { position: 'absolute', left: 14, right: 14, bottom: 14 },
  cardKicker: { color: royalTheme.colors.goldSoft, fontSize: 9, fontFamily: royalFonts.uiBlack, letterSpacing: 1.2 },
  cardTitle: { color: royalTheme.colors.text, fontSize: 17, fontFamily: royalFonts.uiExtraBold, marginTop: 4 },
  cardSub: { color: 'rgba(255,255,255,0.78)', fontSize: 11, lineHeight: 16, fontFamily: royalFonts.ui, marginTop: 4 },
});
