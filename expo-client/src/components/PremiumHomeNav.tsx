import { DashboardIcon } from './DashboardIcon';
import type { DashboardIconName } from './dashboardIconTypes';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSession, type AppScreen } from '../navigation/AppSessionContext';
import { royalFonts } from '../theme/royalFonts';
import { royalHaptics } from '../royalHaptics';
import { royalTheme } from '../theme/royalTheme';

const tabs: { screen: AppScreen; label: 'nav.home' | 'nav.explore' | 'nav.vehicles' | 'nav.crowd' | 'nav.profile'; icon: DashboardIconName }[] = [
  { screen: 'home', label: 'nav.home', icon: 'home-outline' },
  { screen: 'destinations', label: 'nav.explore', icon: 'compass-outline' },
  { screen: 'vehicles', label: 'nav.vehicles', icon: 'car-outline' },
  { screen: 'feed', label: 'nav.crowd', icon: 'people-outline' },
  { screen: 'profile', label: 'nav.profile', icon: 'person-outline' },
];

export function PremiumHomeNav({ setScreen }: { setScreen: (screen: AppScreen) => void }) {
  const { tMain } = useAppSession();
  return <SafeAreaView edges={['bottom']} style={styles.safe} accessibilityRole="tablist">
    <View style={styles.bar}>
      {tabs.map(tab => {
        const active = tab.screen === 'home';
        return <Pressable key={tab.screen} accessibilityRole="tab" accessibilityState={{ selected: active }}
          accessibilityLabel={tMain(tab.label)} onPress={() => { royalHaptics.selection(); setScreen(tab.screen); }} style={styles.tab}>
          <View style={[styles.icon, active && styles.activeIcon]}>
            <DashboardIcon name={tab.icon} size={23} color={active ? royalTheme.colors.goldOnDark : '#B8C8C1'} />
          </View>
          <Text style={[styles.label, active && styles.activeLabel]} numberOfLines={1}>{tMain(tab.label)}</Text>
        </Pressable>;
      })}
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { backgroundColor: royalTheme.colors.background },
  bar: { flexDirection: 'row', justifyContent: 'space-around', marginHorizontal: 14, marginBottom: 8, paddingHorizontal: 5, paddingVertical: 8, borderRadius: 27, borderWidth: 1, borderColor: '#594B2D', backgroundColor: '#08221B' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 49 },
  icon: { width: 42, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 15 },
  activeIcon: { backgroundColor: royalTheme.colors.gold },
  label: { fontFamily: royalFonts.ui, fontSize: 11, color: '#B8C8C1' },
  activeLabel: { fontFamily: royalFonts.uiSemiBold, color: royalTheme.colors.goldSoft },
});
