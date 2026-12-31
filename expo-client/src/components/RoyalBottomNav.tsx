import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { royalHaptics } from '../royalHaptics';
import { useAppSession } from '../navigation/AppSessionContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { royalFonts } from '../theme/royalFonts';
import { royalTheme } from '../theme/royalTheme';
import type { AppScreen } from '../navigation/AppSessionContext';

type Props = {
  active: AppScreen;
  setScreen: (screen: AppScreen) => void;
};

const navItems: { screen: AppScreen; labelKey: 'nav.home' | 'nav.explore' | 'nav.vehicles' | 'nav.crowd' | 'nav.profile'; icon: keyof typeof Ionicons.glyphMap }[] = [
  { screen: 'home', labelKey: 'nav.home', icon: 'home' },
  { screen: 'destinations', labelKey: 'nav.explore', icon: 'compass' },
  { screen: 'vehicles', labelKey: 'nav.vehicles', icon: 'car-sport' },
  { screen: 'feed', labelKey: 'nav.crowd', icon: 'people' },
  { screen: 'profile', labelKey: 'nav.profile', icon: 'person-circle' },
];

export function RoyalBottomNav({ active, setScreen }: Props) {
  const { tMain } = useAppSession();

  return (
    <SafeAreaView edges={['bottom']} style={styles.safe} accessibilityRole="tablist">
      <View style={styles.bar}>
        {navItems.map((item) => {
          const isActive = active === item.screen;
          const label = tMain(item.labelKey);
          return (
            <Pressable
              key={item.screen}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={label}
              onPress={() => {
                royalHaptics.selection();
                setScreen(item.screen);
              }}
              style={[styles.item, isActive && styles.itemActive]}
            >
              <View style={[styles.iconWrap, isActive && styles.iconWrapActive]}>
                <Ionicons name={isActive ? item.icon : (item.icon + '-outline') as keyof typeof Ionicons.glyphMap} size={23} color={isActive ? royalTheme.colors.gold : 'rgba(255,255,255,0.74)'} />
              </View>
              <Text style={[styles.label, isActive && styles.labelActive]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: '#06231e', borderTopWidth: 1, borderTopColor: '#214039' },
  bar: { width: '100%', maxWidth: 720, alignSelf: 'center', flexDirection: 'row', paddingHorizontal: 6 },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 66, paddingBottom: 6, paddingTop: 4, borderTopWidth: 2, borderTopColor: 'transparent' },
  itemActive: { borderTopColor: royalTheme.colors.gold },
  iconWrap: { minHeight: 31, justifyContent: 'center' },
  iconWrapActive: {},
  label: { color: '#adc4bb', fontSize: 11, fontFamily: royalFonts.uiSemiBold, textAlign: 'center' },
  labelActive: { color: royalTheme.colors.gold },
});
