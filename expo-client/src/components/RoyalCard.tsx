import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { royalTheme } from '../theme/royalTheme';

type RoyalCardProps = {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  variant?: 'glass' | 'gold' | 'emerald';
};

export function RoyalCard({ children, onPress, style, contentStyle, variant = 'glass' }: RoyalCardProps) {
  const colors = variant === 'gold'
    ? ['rgba(244,183,68,0.24)', 'rgba(116,77,18,0.16)']
    : variant === 'emerald'
      ? ['rgba(4,88,72,0.62)', 'rgba(0,18,15,0.72)']
      : ['rgba(255,255,255,0.085)', 'rgba(255,255,255,0.032)'];

  const inner = (
    <>
      <LinearGradient colors={colors as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={styles.glow} />
      <View style={[styles.content, contentStyle]}>{children}</View>
    </>
  );

  if (onPress) {
    return <Pressable onPress={onPress} style={[styles.card, royalTheme.shadow, style]}>{inner}</Pressable>;
  }

  return <View style={[styles.card, royalTheme.shadow, style]}>{inner}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: royalTheme.radius.xl,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    overflow: 'hidden',
    backgroundColor: royalTheme.colors.surface,
  },
  glow: {
    position: 'absolute',
    right: -46,
    top: -46,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(244,183,68,0.12)',
  },
  content: {
    padding: royalTheme.spacing.lg,
  },
});
