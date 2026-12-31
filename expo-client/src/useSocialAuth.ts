import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import {
  getGoogleOAuthConfig,
  hasMobileFirebaseConfig,
  isNativeGoogleSignInConfigured,
  mobileSignInWithApple,
  mobileSignInWithGoogle,
  mobileSignInWithGoogleIdToken,
  type MobileAuthUser,
} from './mobileFirebaseAuth';

WebBrowser.maybeCompleteAuthSession();

export function useSocialAuth(onAuthenticated?: (user: MobileAuthUser) => void | Promise<void>) {
  const [appleAvailable, setAppleAvailable] = useState(false);
  const [appleBusy, setAppleBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [socialError, setSocialError] = useState<string | null>(null);

  const googleCfg = getGoogleOAuthConfig();
  const googleConfigured = isNativeGoogleSignInConfigured();

  const [googleRequest, , promptGoogleAsync] = Google.useIdTokenAuthRequest({
    iosClientId: googleCfg.iosClientId,
    androidClientId: googleCfg.androidClientId,
    webClientId: googleCfg.webClientId,
  });

  useEffect(() => {
    if (Platform.OS !== 'ios' || !hasMobileFirebaseConfig()) {
      setAppleAvailable(false);
      return;
    }
    let mounted = true;
    import('expo-apple-authentication')
      .then((mod) => mod.isAvailableAsync())
      .then((ok) => {
        if (mounted) setAppleAvailable(Boolean(ok));
      })
      .catch(() => {
        if (mounted) setAppleAvailable(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const signInWithApple = async (): Promise<MobileAuthUser | null> => {
    setAppleBusy(true);
    setSocialError(null);
    try {
      const user = await mobileSignInWithApple();
      if (user && onAuthenticated) {
        await onAuthenticated(user);
      }
      return user;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Apple Sign-In failed.';
      setSocialError(message);
      return null;
    } finally {
      setAppleBusy(false);
    }
  };

  const signInWithGoogle = async (): Promise<MobileAuthUser | null> => {
    setGoogleBusy(true);
    setSocialError(null);
    try {
      if (Platform.OS === 'web') {
        const user = await mobileSignInWithGoogle();
        if (onAuthenticated) await onAuthenticated(user);
        return user;
      }

      if (!googleConfigured || !googleRequest) {
        throw new Error('Google Sign-In is not configured for this build.');
      }

      const result = await promptGoogleAsync();
      if (result.type === 'cancel' || result.type === 'dismiss') {
        return null;
      }
      if (result.type !== 'success') {
        throw new Error('Google Sign-In did not complete. Please try again.');
      }
      const idToken = result.params?.id_token || result.authentication?.idToken;
      if (!idToken) {
        throw new Error('Google Sign-In did not return an identity token.');
      }
      const user = await mobileSignInWithGoogleIdToken(idToken);
      if (onAuthenticated) await onAuthenticated(user);
      return user;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Google Sign-In failed.';
      setSocialError(message);
      return null;
    } finally {
      setGoogleBusy(false);
    }
  };

  return {
    showAppleButton: Platform.OS === 'ios' && appleAvailable,
    showGoogleButton: googleConfigured && (Platform.OS === 'web' || Boolean(googleRequest)),
    appleBusy,
    googleBusy,
    socialError,
    clearSocialError: () => setSocialError(null),
    signInWithApple,
    signInWithGoogle,
  };
}
