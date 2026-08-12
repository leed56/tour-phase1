import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { royalFonts } from '../theme/royalFonts';
import { royalTheme } from '../theme/royalTheme';

type RoyalVerifiedBadgeProps = {
  compact?: boolean;
  label?: string;
};

export function RoyalVerifiedBadge({ compact = false, label = 'Verified image' }: RoyalVerifiedBadgeProps) {
  return (
    <View style={[styles.badge, compact && styles.badgeCompact]}>
      <Ionicons name="shield-checkmark" size={compact ? 12 : 14} color={royalTheme.colors.gold} />
      <Text style={[styles.text, compact && styles.textCompact]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: royalTheme.radius.pill,
    borderWidth: 1,
    borderColor: royalTheme.colors.borderStrong,
    backgroundColor: royalTheme.colors.goldSurfaceStrong,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeCompact: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  text: {
    color: royalTheme.colors.gold,
    fontSize: 11,
    fontFamily: royalFonts.uiExtraBold,
  },
  textCompact: {
    fontSize: 9,
  },
});
