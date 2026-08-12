import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { royalFonts } from '../theme/royalFonts';
import { royalTheme } from '../theme/royalTheme';

type RoyalEmptyStateProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function RoyalEmptyState({ icon, title, text, actionLabel, onAction }: RoyalEmptyStateProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.iconRing}>
        <Ionicons name={icon} size={28} color={royalTheme.colors.gold} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>{text}</Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} style={styles.action}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: royalTheme.radius.lg,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    backgroundColor: royalTheme.colors.surface,
    padding: 22,
    alignItems: 'center',
    marginTop: 8,
  },
  iconRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: royalTheme.colors.goldSurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    color: royalTheme.colors.text,
    fontSize: 16,
    fontFamily: royalFonts.uiExtraBold,
    textAlign: 'center',
  },
  text: {
    color: royalTheme.colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
    textAlign: 'center',
    fontFamily: royalFonts.ui,
  },
  action: {
    marginTop: 16,
    borderRadius: royalTheme.radius.pill,
    backgroundColor: royalTheme.colors.gold,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  actionText: {
    color: royalTheme.colors.goldOnDark,
    fontFamily: royalFonts.uiExtraBold,
    fontSize: 12,
  },
});
