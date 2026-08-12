import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
  const { tMain } = useAppSession();

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} accessibilityRole="tablist">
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
            <Ionicons name={chip.icon} size={15} color={isActive ? royalTheme.colors.goldOnDark : royalTheme.colors.gold} />
            <Text style={[styles.label, isActive && styles.labelActive]}>{label}</Text>
          </Pressable>
        );
      })}
      <View style={styles.hint}>
        <Text style={styles.hintText}>{tMain('explore.hub')}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingBottom: 4, alignItems: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: royalTheme.radius.pill,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    backgroundColor: royalTheme.colors.surface,
  },
  chipActive: {
    backgroundColor: royalTheme.colors.gold,
    borderColor: royalTheme.colors.goldSoft,
  },
  label: {
    color: royalTheme.colors.text,
    fontSize: 12,
    fontFamily: royalFonts.uiBold,
  },
  labelActive: {
    color: royalTheme.colors.goldOnDark,
    fontFamily: royalFonts.uiBlack,
  },
  hint: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: royalTheme.radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(244,183,68,0.12)',
  },
  hintText: {
    color: royalTheme.colors.textFaint,
    fontSize: 10,
    fontFamily: royalFonts.uiBold,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
});
