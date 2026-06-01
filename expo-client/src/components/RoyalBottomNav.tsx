import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { royalTheme } from '../theme/royalTheme';

type Screen = 'home' | 'destinations' | 'hotels' | 'packages' | 'vehicles' | 'pois' | 'itinerary' | 'feed' | 'map' | 'ai' | 'profile' | 'antiscam';

type Props = {
  active: Screen;
  setScreen: (screen: Screen) => void;
};

const nav: { screen: Screen; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { screen: 'home', label: 'Home', icon: 'home' },
  { screen: 'destinations', label: 'Explore', icon: 'navigate' },
  { screen: 'vehicles', label: 'Vehicles', icon: 'car-sport' },
  { screen: 'feed', label: 'Crowd', icon: 'people' },
  { screen: 'profile', label: 'Profile', icon: 'person' },
];

export function RoyalBottomNav({ active, setScreen }: Props) {
  return (
    <SafeAreaView edges={['bottom']} style={styles.safe}>
      <View style={styles.bar}>
        {nav.map((item) => {
          const isActive = active === item.screen;
          return (
            <Pressable key={item.screen} onPress={() => setScreen(item.screen)} style={[styles.item, isActive && styles.itemActive]}>
              <View style={[styles.iconWrap, isActive && styles.iconWrapActive]}>
                <Ionicons name={item.icon} size={isActive ? 27 : 24} color={isActive ? '#130d05' : 'rgba(255,255,255,0.74)'} />
              </View>
              <Text style={[styles.label, isActive && styles.labelActive]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
  },
  bar: {
    marginHorizontal: 14,
    marginBottom: 8,
    minHeight: 82,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(244,183,68,0.24)',
    backgroundColor: 'rgba(0,22,18,0.94)',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.36,
    shadowRadius: 28,
    elevation: 12,
  },
  item: {
    alignItems: 'center',
    gap: 4,
    minWidth: 58,
    paddingVertical: 4,
    borderRadius: 22,
  },
  itemActive: {
    backgroundColor: 'rgba(244,183,68,0.08)',
  },
  iconWrap: {
    width: 42,
    height: 34,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: royalTheme.colors.gold,
  },
  label: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12,
    fontWeight: '700',
  },
  labelActive: {
    color: royalTheme.colors.goldSoft,
    fontWeight: '900',
  },
});
