import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { royalFonts } from '../theme/royalFonts';
import { royalTheme } from '../theme/royalTheme';

type RoyalSearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  onSubmit?: () => void;
  compact?: boolean;
};

export function RoyalSearchBar({ value, onChangeText, placeholder, onSubmit, compact }: RoyalSearchBarProps) {
  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <Ionicons name="search-outline" size={compact ? 18 : 20} color={royalTheme.colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        returnKeyType="search"
        placeholder={placeholder}
        placeholderTextColor={royalTheme.colors.textFaint}
        style={[styles.input, compact && styles.inputCompact]}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={8}>
          <Ionicons name="close-circle" size={16} color={royalTheme.colors.textMuted} />
        </Pressable>
      ) : null}
      {onSubmit ? (
        <Pressable onPress={onSubmit} hitSlop={8}>
          <Ionicons name="options-outline" size={compact ? 18 : 20} color={royalTheme.colors.gold} />
        </Pressable>
      ) : (
        <Ionicons name="options-outline" size={compact ? 18 : 20} color={royalTheme.colors.gold} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    height: 52,
    borderRadius: royalTheme.radius.md,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    backgroundColor: royalTheme.colors.surface,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  wrapCompact: {
    height: 44,
    borderRadius: royalTheme.radius.sm,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    color: royalTheme.colors.text,
    fontSize: 15,
    fontFamily: royalFonts.ui,
    padding: 0,
  },
  inputCompact: {
    fontSize: 12,
  },
});
