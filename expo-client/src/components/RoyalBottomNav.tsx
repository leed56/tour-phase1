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

  { screen: 'destinations', labelKey: 'nav.explore', icon: 'navigate' },

  { screen: 'vehicles', labelKey: 'nav.vehicles', icon: 'car-sport' },

  { screen: 'feed', labelKey: 'nav.crowd', icon: 'people' },

  { screen: 'profile', labelKey: 'nav.profile', icon: 'person' },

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

                <Ionicons name={item.icon} size={isActive ? 27 : 24} color={isActive ? royalTheme.colors.goldOnDark : 'rgba(255,255,255,0.74)'} />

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
  safe: {
    backgroundColor: royalTheme.colors.background,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    paddingTop: 6,
  },
  bar: {
    marginHorizontal: 14,
    marginBottom: 8,
    minHeight: 68,
    borderRadius: 27,
    borderWidth: 1,
    borderColor: '#594B2D',
    backgroundColor: '#08221B',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 10,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minHeight: 49,
    paddingVertical: 4,
    borderRadius: 20,
  },
  itemActive: {
    backgroundColor: 'rgba(244,183,68,0.08)',
  },
  iconWrap: {
    width: 42,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: royalTheme.colors.gold,
  },
  label: {
    color: '#B8C8C1',
    fontSize: 11,
    fontFamily: royalFonts.ui,
  },
  labelActive: {
    color: royalTheme.colors.goldSoft,
    fontFamily: royalFonts.uiSemiBold,
  },
});


