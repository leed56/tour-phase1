import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { royalTheme } from '../theme/royalTheme';

type RoyalButtonProps = {
  label: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: 'gold' | 'glass' | 'outline';
  style?: StyleProp<ViewStyle>;
};

export function RoyalButton({ label, onPress, icon = 'arrow-forward', variant = 'gold', style }: RoyalButtonProps) {
  const isGold = variant === 'gold';
  const isOutline = variant === 'outline';

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.wrap, pressed && styles.pressed, style]}>
      {isGold ? (
        <LinearGradient colors={['#ffd275', '#f4b744', '#9a6a21']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      ) : null}
      <View style={[styles.inner, !isGold && styles.glass, isOutline && styles.outline]}>
        <Text style={[styles.label, isGold ? styles.labelDark : styles.labelLight]}>{label}</Text>
        <View style={[styles.icon, isGold ? styles.iconDark : styles.iconLight]}>
          <Ionicons name={icon} size={17} color={isGold ? royalTheme.colors.goldSoft : royalTheme.colors.gold} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    minHeight: 52,
    borderRadius: royalTheme.radius.pill,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: royalTheme.colors.borderStrong,
  },
  pressed: {
    transform: [{ scale: 0.985 }],
    opacity: 0.9,
  },
  inner: {
    minHeight: 52,
    paddingLeft: 18,
    paddingRight: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  glass: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  outline: {
    backgroundColor: 'transparent',
  },
  label: {
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  labelDark: {
    color: '#130d05',
  },
  labelLight: {
    color: royalTheme.colors.text,
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconDark: {
    backgroundColor: '#082019',
  },
  iconLight: {
    backgroundColor: 'rgba(244,183,68,0.12)',
  },
});
