import { Ionicons } from '@expo/vector-icons';
import { Pressable, useWindowDimensions, StyleSheet, Text, View } from 'react-native';
import { royalHaptics } from '../royalHaptics';
import { useAppSession } from '../navigation/AppSessionContext';
import { royalFonts } from '../theme/royalFonts';
import { royalTheme } from '../theme/royalTheme';

export type ExploreCatalogue = 'destinations' | 'hotels' | 'packages';

type Props = {
  active: ExploreCatalogue;
  onChange: (catalogue: ExploreCatalogue) => void;
};

const chips: { id: ExploreCatalogue; labelKey: 'explore.destinations' | 'explore.hotels' | 'explore.packages'; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'destinations', labelKey: 'explore.destinations', icon: 'compass-outline' },
  { id: 'hotels', labelKey: 'explore.hotels', icon: 'bed-outline' },
  { id: 'packages', labelKey: 'explore.packages', icon: 'map-outline' },
];

export function RoyalExploreChips({ active, onChange }: Props) {
  const { width, fontScale } = useWindowDimensions();
  const { tMain } = useAppSession();

  return (
    <View style={styles.row} accessibilityRole="tablist">
      {chips.map((chip) => {
        const isActive = chip.id === active;
        const label = tMain(chip.labelKey);
        return (
          <Pressable
            key={chip.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={label}
            onPress={() => {
              if (chip.id === active) return;
              royalHaptics.selection();
              onChange(chip.id);
            }}
            style={[styles.chip, isActive && styles.chipActive]}
          >
            {width / fontScale >= 420 && <Ionicons name={chip.icon} size={15} color={isActive ? royalTheme.colors.gold : royalTheme.colors.textMuted} />}
            <Text style={[styles.label, isActive && styles.labelActive]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: 16, borderBottomWidth: 1, borderColor: royalTheme.colors.border },
  chip: { flex: 1, minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderBottomWidth: 2, borderColor: 'transparent' },
  chipActive: { borderColor: royalTheme.colors.gold },
  label: { fontSize: 13, flexShrink: 1, fontFamily: royalFonts.uiSemiBold, color: royalTheme.colors.textMuted, textAlign: 'center' },
  labelActive: { color: royalTheme.colors.gold },
});
