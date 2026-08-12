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

export function RoyalIconButton({ icon, onPress, size = 38, style, accessibilityLabel }: RoyalIconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || icon.replace(/-/g, ' ')}
      onPress={onPress}
      style={[styles.button, { width: size, height: size, borderRadius: size / 2 }, style]}
    >
      <Ionicons name={icon} size={20} color={royalTheme.colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: royalTheme.colors.surfaceStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
