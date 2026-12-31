import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { royalTheme } from '../theme/royalTheme';

type RoyalIconButtonProps = {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  size?: number;
  style?: ViewStyle;
  accessibilityLabel?: string;
};

export function RoyalIconButton({ icon, onPress, size = 44, style, accessibilityLabel }: RoyalIconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || icon.replace(/-/g, ' ')}
      hitSlop={4} onPress={onPress}
      style={[styles.button, { width: size, height: size, borderRadius: size / 2 }, style]}
    >
      <Ionicons name={icon} size={20} color={royalTheme.colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: 'rgba(20,49,43,.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
