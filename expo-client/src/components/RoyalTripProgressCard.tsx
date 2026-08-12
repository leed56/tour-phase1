import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MobilePressableScale } from '../MobileAnimated';
import { createHomeTranslator, formatTripMeta } from '../homeI18n';
import { useAppSession } from '../navigation/AppSessionContext';
import { RoyalCard } from './RoyalCard';import { royalFonts } from '../theme/royalFonts';
import { royalTheme } from '../theme/royalTheme';

type RoyalTripProgressCardProps = {
  title: string;
  styleLabel: string;
  dayCount: number;
  onContinue: () => void;
  onViewTrips: () => void;
  onRequestQuote: () => void;
};

export function RoyalTripProgressCard({
  title,
  styleLabel,
  dayCount,
  onContinue,
  onViewTrips,
  onRequestQuote,
}: RoyalTripProgressCardProps) {
  const { language } = useAppSession();
  const tHome = createHomeTranslator(language);
  const meta = formatTripMeta(tHome, styleLabel, dayCount);

  return (
    <RoyalCard variant="gold" style={styles.card} contentStyle={styles.content}>
      <View style={styles.topRow}>
        <View style={styles.icon}>
          <Ionicons name="map" size={20} color={royalTheme.colors.goldOnDark} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.kicker}>{tHome('home.trip.kicker')}</Text>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.meta}>{meta}</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <MobilePressableScale onPress={onContinue} style={styles.primaryBtn}>
          <Text style={styles.primaryText}>{tHome('home.trip.continue')}</Text>
        </MobilePressableScale>
        <Pressable onPress={onViewTrips} style={styles.secondaryBtn}>
          <Text style={styles.secondaryText}>{tHome('home.trip.myTrips')}</Text>
        </Pressable>        <Pressable onPress={onRequestQuote} style={styles.quoteBtn}>
          <Ionicons name="chatbubble-ellipses-outline" size={16} color={royalTheme.colors.gold} />
        </Pressable>
      </View>
    </RoyalCard>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 16, borderColor: royalTheme.colors.borderStrong },
  content: { padding: 14, gap: 12 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: royalTheme.colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: { color: royalTheme.colors.goldSoft, fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 1.6 },
  title: { color: royalTheme.colors.text, fontSize: 16, fontFamily: royalFonts.uiExtraBold, marginTop: 4 },
  meta: { color: royalTheme.colors.textMuted, fontSize: 11, fontFamily: royalFonts.ui, marginTop: 3 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  primaryBtn: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    backgroundColor: royalTheme.colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: { color: royalTheme.colors.goldOnDark, fontFamily: royalFonts.uiExtraBold, fontSize: 12 },
  secondaryBtn: {
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: { color: royalTheme.colors.gold, fontFamily: royalFonts.uiBold, fontSize: 11 },
  quoteBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: royalTheme.colors.goldSurface,
  },
});
