import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MobilePressableScale } from '../MobileAnimated';
import { royalFonts } from '../theme/royalFonts';
import { royalTheme } from '../theme/royalTheme';

export type RoyalFilterOption<T extends string = string> = {
  id: T;
  label: string;
};

type RoyalFilterChipsProps<T extends string> = {
  options: RoyalFilterOption<T>[];
  active: T;
  onChange: (id: T) => void;
};

export function RoyalFilterChips<T extends string>({ options, active, onChange }: RoyalFilterChipsProps<T>) {
  return (
    <View style={styles.wrap}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {options.map((option) => {
          const isActive = option.id === active;
          return (
            <MobilePressableScale key={option.id} onPress={() => onChange(option.id)} style={[styles.chip, isActive && styles.chipActive]}>
              <Text style={[styles.label, isActive && styles.labelActive]}>{option.label}</Text>
            </MobilePressableScale>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 12 },
  row: { gap: 8, paddingRight: 8 },
  chip: {
    borderRadius: royalTheme.radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: royalTheme.colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: {
    borderColor: royalTheme.colors.borderStrong,
    backgroundColor: royalTheme.colors.goldSurfaceStrong,
  },
  label: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12,
    fontFamily: royalFonts.uiExtraBold,
  },
  labelActive: {
    color: royalTheme.colors.gold,
  },
});
