import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
  wrap?: boolean;
};

export function RoyalFilterChips<T extends string>({ options, active, onChange, wrap }: RoyalFilterChipsProps<T>) {
  if (options.length === 2) {
    return <View accessibilityRole="tablist" style={styles.tabs}>
      {options.map(option => {
        const selected = option.id === active;
        return <Pressable key={option.id} accessibilityRole="tab" accessibilityState={{ selected }}
          onPress={() => onChange(option.id)} style={[styles.tab, selected && styles.selected]}>
          <Text style={[styles.label, selected && styles.labelActive]}>{option.label}</Text>
        </Pressable>;
      })}
    </View>;
  }
  const chips = options.map((option) => {
          const isActive = option.id === active;
          return (
            <Pressable accessibilityRole="button" accessibilityState={{ selected: isActive }} key={option.id} onPress={() => onChange(option.id)} style={[styles.chip, isActive && styles.chipActive]}>
              <Text style={[styles.label, isActive && styles.labelActive]}>{option.label}</Text>
            </Pressable>
          );
        });
  if(wrap) return <View style={{flexDirection:'row',flexWrap:'wrap',gap:6,marginBottom:8}}>{chips}</View>;
  return (
    <View style={styles.wrap}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>{chips}</ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexShrink: 0, marginBottom: 6 },
  tabs: { flexDirection: 'row', flexShrink: 0, marginBottom: 14, backgroundColor: '#102f29', padding: 4, borderRadius: 16 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 44, borderRadius: 13 },
  selected: { backgroundColor: '#265046' },
  row: { gap: 8, paddingRight: 8 },
  chip: {
    borderRadius: royalTheme.radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: royalTheme.colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 8, minHeight: 44, justifyContent: 'center',
  },
  chipActive: {
    borderColor: royalTheme.colors.borderStrong,
    backgroundColor: royalTheme.colors.goldSurfaceStrong,
  },
  label: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12,
    fontFamily: royalFonts.uiSemiBold,
  },
  labelActive: {
    color: royalTheme.colors.gold,
  },
});
