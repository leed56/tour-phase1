import { useEffect, useRef, useState } from 'react';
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
  const onAuthRef = useRef(onAuthenticated);
  const lastHandledTokenRef = useRef<string | null>(null);

  useEffect(() => {
    onAuthRef.current = onAuthenticated;
  }, [onAuthenticated]);

  const googleCfg = getGoogleOAuthConfig();
  const googleConfigured = isNativeGoogleSignInConfigured();

  const [googleRequest, googleResponse, promptGoogleAsync] = Google.useIdTokenAuthRequest({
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

  // On native iOS/Android, expo-auth-session exchanges the OAuth authorization `code`
  // asynchronously and delivers the resulting `idToken` / `accessToken` via `googleResponse`.
  useEffect(() => {
    if (Platform.OS === 'web' || !googleResponse) return;

    if (googleResponse.type === 'cancel' || googleResponse.type === 'dismiss') {
      setGoogleBusy(false);
      return;
    }

    if (googleResponse.type === 'error') {
      setSocialError(googleResponse.error?.message || 'Google Sign-In failed. Please try again.');
      setGoogleBusy(false);
      return;
    }

    if (googleResponse.type !== 'success') return;

    const idToken = googleResponse.authentication?.idToken || googleResponse.params?.id_token || null;
    const accessToken = googleResponse.authentication?.accessToken || googleResponse.params?.access_token || null;
    if (!idToken && !accessToken) {
      // Wait for the follow-up exchanged response when only `params.code` is present.
      return;
    }

    const dedupeKey = idToken || accessToken || '';
    if (dedupeKey && lastHandledTokenRef.current === dedupeKey) return;
    lastHandledTokenRef.current = dedupeKey;

    let active = true;
    setGoogleBusy(true);
    setSocialError(null);
    mobileSignInWithGoogleIdToken(idToken, accessToken)
      .then(async (user) => {
        if (active && onAuthRef.current) {
          await onAuthRef.current(user);
        }
      })
      .catch((error) => {
        if (active) {
          setSocialError(error instanceof Error ? error.message : 'Google Sign-In failed.');
        }
      })
      .finally(() => {
        if (active) setGoogleBusy(false);
      });

    return () => {
      active = false;
    };
  }, [googleResponse]);

  const signInWithApple = async (): Promise<MobileAuthUser | null> => {
    setAppleBusy(true);
    setSocialError(null);
    try {
      const user = await mobileSignInWithApple();
      if (user && onAuthRef.current) {
        await onAuthRef.current(user);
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
        if (onAuthRef.current) await onAuthRef.current(user);
        setGoogleBusy(false);
        return user;
      }

      if (!googleConfigured || !googleRequest) {
        throw new Error('Google Sign-In is not configured for this build.');
      }

      const result = await promptGoogleAsync();
      if (result.type === 'cancel' || result.type === 'dismiss') {
        setGoogleBusy(false);
        return null;
      }
      if (result.type !== 'success') {
        setGoogleBusy(false);
        throw new Error('Google Sign-In did not complete. Please try again.');
      }
      // Native PKCE token exchange completes asynchronously in the `googleResponse` effect above.
      return null;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Google Sign-In failed.';
      setSocialError(message);
      setGoogleBusy(false);
      return null;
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
