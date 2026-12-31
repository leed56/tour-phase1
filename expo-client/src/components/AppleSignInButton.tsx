import { Platform, StyleSheet, View } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';

export function AppleSignInButton({
  onPress,
  disabled = false,
  cornerRadius = 28,
  height = 52,
}: {
  onPress: () => void;
  disabled?: boolean;
  cornerRadius?: number;
  height?: number;
}) {
  if (Platform.OS !== 'ios') return null;

  return (
    <View style={[styles.wrap, disabled && styles.disabled]} pointerEvents={disabled ? 'none' : 'auto'}>
      <AppleAuthentication.AppleAuthenticationButton
        buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
        buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
        cornerRadius={cornerRadius}
        style={{ width: '100%', height }}
        onPress={onPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%' },
  disabled: { opacity: 0.6 },
});
