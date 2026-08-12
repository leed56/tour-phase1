import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { royalFonts } from '../theme/royalFonts';
import { royalTheme } from '../theme/royalTheme';

type RoyalAvatarProps = {
  name?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

function initialsFromName(name?: string): string {
  const trimmed = (name || '').trim();
  if (!trimmed) return 'CR';
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
}

export function RoyalAvatar({ name, size = 44, style }: RoyalAvatarProps) {
  const initials = initialsFromName(name);
  const fontSize = Math.max(12, Math.round(size * 0.34));

  return (
    <View style={[styles.ring, { width: size, height: size, borderRadius: size / 2 }, style]}>
      <View style={[styles.core, { width: size - 4, height: size - 4, borderRadius: (size - 4) / 2 }]}>
        <Text style={[styles.initials, { fontSize }]}>{initials}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    borderWidth: 1.5,
    borderColor: royalTheme.colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(244,183,68,0.12)',
  },
  core: {
    backgroundColor: royalTheme.colors.emeraldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: royalTheme.colors.goldSoft,
    fontFamily: royalFonts.uiExtraBold,
    letterSpacing: 0.6,
  },
});
