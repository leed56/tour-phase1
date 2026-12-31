import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { royalHaptics } from '../royalHaptics';
import { royalFonts } from '../theme/royalFonts';
import { royalTheme } from '../theme/royalTheme';

type RoyalButtonProps = {
  label: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: 'gold' | 'glass' | 'outline';
  /** Set when this button renders on a light/pale card instead of the app's dark background, so the label stays readable. */
  onLight?: boolean;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  accessibilityLabel?: string;
};

export { RoyalButtonProps };

export function RoyalButton({ label, onPress, icon = 'arrow-forward', variant = 'gold', onLight, style, disabled, accessibilityLabel }: RoyalButtonProps) {
  const isGold = variant === 'gold';
  const isOutline = variant === 'outline';
  const useDarkLabel = isGold || onLight;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={Boolean(disabled)}
      onPress={disabled ? undefined : () => {
        royalHaptics.light();
        onPress();
      }}
      style={({ pressed }) => [styles.wrap, pressed && !disabled && styles.pressed, disabled && styles.disabled, style]}
    >
      {isGold ? (
        <LinearGradient colors={[royalTheme.colors.goldSoft, royalTheme.colors.gold]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      ) : null}
      <View style={[styles.inner, !isGold && styles.glass, isOutline && styles.outline]}>
        <Text style={[styles.label, useDarkLabel ? styles.labelDark : styles.labelLight, disabled && isGold && styles.labelDisabled]}>{label}</Text>
        <View style={[styles.icon, useDarkLabel ? styles.iconDark : styles.iconLight]}>
          <Ionicons name={icon} size={17} color={useDarkLabel ? royalTheme.colors.goldOnDark : royalTheme.colors.gold} />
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
  disabled: {
    opacity: 0.4,
  },
  inner: {
    minHeight: 52,
    paddingVertical: 6,
    paddingLeft: 18,
    paddingRight: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  glass: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  outline: {
    backgroundColor: 'transparent',
  },
  label: {
    flexShrink: 1, textAlign: "center",
    fontSize: 15,
    fontFamily: royalFonts.uiBold,
    letterSpacing: 0.2,
  },
  labelDark: {
    color: royalTheme.colors.goldOnDark,
  },
  labelDisabled: {
    color: 'rgba(0,0,0,0.45)',
  },
  labelLight: {
    color: royalTheme.colors.text,
  },
  icon: {
    width: 24,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconDark: {
    backgroundColor: 'transparent',
  },
  iconLight: {
    backgroundColor: 'rgba(244,183,68,0.12)',
  },
});
