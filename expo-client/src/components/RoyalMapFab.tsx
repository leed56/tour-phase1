import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { royalHaptics } from '../royalHaptics';
import { useAppSession } from '../navigation/AppSessionContext';
import { royalFonts } from '../theme/royalFonts';
import { royalTheme } from '../theme/royalTheme';

type Props = {
  onPress: () => void;
};

export function RoyalMapFab({ onPress }: Props) {
  const { tMain } = useAppSession();
  const label = tMain('nav.map');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        royalHaptics.light();
        onPress();
      }}
      style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
    >
      <View style={styles.iconWrap}>
        <Ionicons name="map" size={22} color={royalTheme.colors.goldOnDark} />
      </View>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 108,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 14,
    paddingRight: 16,
    paddingVertical: 12,
    borderRadius: royalTheme.radius.pill,
    backgroundColor: royalTheme.colors.gold,
    borderWidth: 1,
    borderColor: royalTheme.colors.goldSoft,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 10,
    zIndex: 12,
  },
  fabPressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.92,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(18,13,5,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: royalTheme.colors.goldOnDark,
    fontSize: 13,
    fontFamily: royalFonts.uiBlack,
    letterSpacing: 0.3,
  },
});
