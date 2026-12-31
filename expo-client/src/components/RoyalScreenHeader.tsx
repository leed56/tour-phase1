import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { royalFonts } from '../theme/royalFonts';
import { royalTheme } from '../theme/royalTheme';
import { RoyalIconButton } from './RoyalIconButton';

type RoyalScreenHeaderProps = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightSlot?: ReactNode;
};

export function RoyalScreenHeader({ title, subtitle, onBack, rightSlot }: RoyalScreenHeaderProps) {
  return (
    <View style={styles.wrap}>
      {onBack ? <RoyalIconButton icon="chevron-back" onPress={onBack} accessibilityLabel="Go back" /> : <View style={styles.spacer} />}
      <View style={styles.copy} accessibilityRole="header">
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {rightSlot ?? <View style={styles.spacer} />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    minHeight: 52, gap: 6,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  spacer: { width: 44 },
  copy: { flex: 1, alignItems: 'center' },
  title: {
    color: royalTheme.colors.text,
    fontSize: 20, textAlign: 'center',
    fontFamily: royalFonts.uiBold,
  },
  subtitle: {
    color: royalTheme.colors.textMuted,
    fontSize: 12, textAlign: 'center',
    marginTop: 2,
    fontFamily: royalFonts.ui,
  },
});
