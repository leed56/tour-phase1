import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { royalFonts } from '../theme/royalFonts';
import { royalTheme } from '../theme/royalTheme';
import { RoyalButton } from './RoyalButton';

type RoyalStickyBarProps = {
  label: string;
  icon?: keyof typeof import('@expo/vector-icons').Ionicons.glyphMap;
  onPress: () => void;
  hint?: string;
};

export function RoyalStickyBar({ label, icon = 'sparkles', onPress, hint }: RoyalStickyBarProps) {
  return (
    <View style={styles.wrap} pointerEvents="box-none">
      <LinearGradient colors={['transparent', 'rgba(0,18,15,0.92)', 'rgba(0,18,15,0.98)']} style={styles.fade} pointerEvents="none" />
      <View style={styles.inner}>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
        <RoyalButton label={label} icon={icon} onPress={onPress} />
      </View>
    </View>
  );
}

// Bottom offset clears the RoyalBottomNav pill (minHeight 82 + marginBottom 8)
// so the CTA floats above it instead of overlapping the same screen region —
// with no zIndex on either component, whichever mounted later in the DOM won
// the overlap, which is what made the bar disappear behind the nav on repeat
// navigations. zIndex is set too as a second guard against any future overlap.
const NAV_BAR_CLEARANCE = 96;

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: NAV_BAR_CLEARANCE,
    paddingBottom: 8,
    zIndex: 25,
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 120,
  },
  inner: {
    paddingHorizontal: 18,
    paddingTop: 12,
    gap: 8,
  },
  hint: {
    color: royalTheme.colors.textFaint,
    fontSize: 10,
    textAlign: 'center',
    fontFamily: royalFonts.ui,
    lineHeight: 14,
  },
});
