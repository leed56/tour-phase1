import 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ActivityIndicator, Image, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { LanguageSelectScreen, LoginPreviewScreen, OnboardingScreen, SafetyAwarenessScreen, SplashScreen } from './src/IntroScreens';
import { ensureFirebaseUid, resolveMobileGoogleRedirect } from './src/mobileFirebaseAuth';
import { refreshServerEntitlement } from './src/tourismApi';
import { createMobileTranslator, loadMobileLanguage, MobileLanguage, saveMobileLanguage } from './src/mobileI18n';
import { getMobileOnboardingSlides } from './src/mobileOnboardingContent';
import { type ConciergeContext } from './src/PremiumFlow';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSubscriptionStatus, initPurchases, registerBillingIdentityHooks, setSubscriptionStatus, type SubStatus } from './src/SubscriptionState';
import { SubscriptionPaywallScreen } from './src/SubscriptionPaywallScreen';
import { RoyalRootNavigator } from './src/navigation/RoyalRootNavigator';
import type { AppScreen } from './src/navigation/AppSessionContext';
import { royalTheme } from './src/theme/royalTheme';
import { useRoyalFonts } from './src/theme/useRoyalFonts';

type AppStage = 'splash' | 'language' | 'safety' | 'onboarding' | 'login' | 'subscription' | 'app';
type Screen = AppScreen;
const homeImageAssets = [
  require('./assets/home/hero-sigiriya.png'),
  require('./assets/home/ai-itinerary.png'),
  require('./assets/home/crowd-feed.png'),
  require('./assets/home/vehicle-rentals.png'),
  require('./assets/home/travel-concierge.png'),
  require('./assets/home/sigiriya.png'),
  require('./assets/home/mirissa.png'),
  require('./assets/home/galle.png'),
  require('./assets/home/ella.png'),
  require('./assets/pois/dambulla-cave-temple/cover.jpg'),
  require('./assets/pois/yala-national-park/cover.jpg'),
];

export default function App() {
  const fontsReady = useRoyalFonts();
  const [stage, setStage] = useState<AppStage>('splash');
  const [language, setLanguage] = useState<MobileLanguage>('en');
  const [onboardingIndex, setOnboardingIndex] = useState(0);
  const [screen, setScreenState] = useState<Screen>('home');
  const [subStatus, setSubStatus] = useState<SubStatus>('free');
  const [showInterceptPaywall, setShowInterceptPaywall] = useState(false);
  const [pendingScreen, setPendingScreen] = useState<Screen | null>(null);
  const [catalogueSearchQuery, setCatalogueSearchQuery] = useState('');
  const [pendingPoiId, setPendingPoiId] = useState<string | null>(null);
  const [poiDeepLink, setPoiDeepLink] = useState(false);
  const [pendingConciergePrompt, setPendingConciergePrompt] = useState<string | null>(null);

  const t = useMemo(() => createMobileTranslator(language), [language]);
  const onboardingSlides = useMemo(() => getMobileOnboardingSlides(language), [language]);

  useEffect(() => {
    getSubscriptionStatus().then(setSubStatus);
  }, [stage, showInterceptPaywall]);

  useEffect(() => {
    registerBillingIdentityHooks({
      ensureUid: ensureFirebaseUid,
      refreshServerEntitlement,
    });
    initPurchases(setSubStatus);
    void ensureFirebaseUid();
    resolveMobileGoogleRedirect().then(async (redirectUser) => {
      if (!redirectUser) return;
      const saved = await AsyncStorage.getItem('ceylon_royal_subscription_v1');
      setStage(saved ? 'app' : 'subscription');
    });
  }, []);

  useEffect(() => {
    let active = true;
    loadMobileLanguage().then((savedLanguage) => {
      if (active) {
        setLanguage(savedLanguage);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      homeImageAssets.forEach((asset) => {
        const source = Image.resolveAssetSource(asset);
        if (source?.uri) {
          Image.prefetch(source.uri).catch(() => undefined);
        }
      });
    }
  }, []);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem('ceylon_royal_subscription_v1').then((saved) => {
      if (active && saved) {
        setStage('app');
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (stage !== 'splash') {
      return undefined;
    }

    const timer = setTimeout(() => setStage('language'), 1200);
    return () => clearTimeout(timer);
  }, [stage]);

  const chooseLanguage = (nextLanguage: MobileLanguage) => {
    setLanguage(nextLanguage);
    setOnboardingIndex(0);
    saveMobileLanguage(nextLanguage).catch((error) => {
      console.warn('Failed to save mobile language', error);
    });
    setStage('safety');
  };

  const nextOnboarding = () => {
    if (onboardingIndex >= onboardingSlides.length - 1) {
      setStage('login');
      return;
    }

    setOnboardingIndex((index) => index + 1);
  };

  const handleLoginContinue = async () => {
    try {
      const saved = await AsyncStorage.getItem('ceylon_royal_subscription_v1');
      if (saved) {
        setStage('app');
      } else {
        setStage('subscription');
      }
    } catch {
      setStage('subscription');
    }
  };

  if (!fontsReady) {
    return (
      <View style={[styles.fontGate, Platform.OS === 'web' && styles.webRoot]}>
        <ActivityIndicator size="large" color={royalTheme.colors.gold} />
      </View>
    );
  }

  const introShell = (child: ReactNode) => (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.introSafe, Platform.OS === 'web' && styles.webRoot]} edges={['top', 'left', 'right']}>
        <StatusBar style="light" />
        {child}
      </SafeAreaView>
    </SafeAreaProvider>
  );

  if (stage === 'splash') {
    return introShell(<SplashScreen />);
  }

  if (stage === 'language') {
    return introShell(<LanguageSelectScreen selected={language} onChoose={chooseLanguage} t={t} />);
  }

  if (stage === 'safety') {
    return introShell(<SafetyAwarenessScreen language={language} onNext={() => setStage('onboarding')} />);
  }

  if (stage === 'onboarding') {
    return introShell(<OnboardingScreen index={onboardingIndex} language={language} onNext={nextOnboarding} onSkip={() => setStage('login')} t={t} />);
  }

  if (stage === 'login') {
    return introShell(<LoginPreviewScreen language={language} onContinue={handleLoginContinue} t={t} />);
  }

  if (stage === 'subscription') {
    return introShell(
      <SubscriptionPaywallScreen
        language={language}
        onSubscribe={() => {
          setSubStatus('royal');
          setStage('app');
        }}
        onSkip={async () => {
          await setSubscriptionStatus('free');
          setStage('app');
        }}
        onRestore={() => {
          setSubStatus('royal');
          setStage('app');
        }}
      />
    );
  }

  if (showInterceptPaywall) {
    return introShell(
      <SubscriptionPaywallScreen
        language={language}
        onSubscribe={() => {
          setSubStatus('royal');
          setShowInterceptPaywall(false);
          if (pendingScreen) setScreenState(pendingScreen);
        }}
        onSkip={() => {
          const target = pendingScreen;
          setShowInterceptPaywall(false);
          setPendingScreen(null);
          if (target) {
            setScreenState(target);
          }
        }}
        onRestore={() => {
          setSubStatus('royal');
          setShowInterceptPaywall(false);
          if (pendingScreen) setScreenState(pendingScreen);
        }}
      />
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.safe, Platform.OS === 'web' && styles.webRoot]} edges={['top', 'left', 'right']}>
        <StatusBar style="light" />
        <RoyalRootNavigator
          language={language}
          subStatus={subStatus}
          screen={screen}
          setScreenState={setScreenState}
          catalogueSearchQuery={catalogueSearchQuery}
          setCatalogueSearchQuery={setCatalogueSearchQuery}
          pendingPoiId={pendingPoiId}
          setPendingPoiId={setPendingPoiId}
          poiDeepLink={poiDeepLink}
          setPoiDeepLink={setPoiDeepLink}
          pendingConciergePrompt={pendingConciergePrompt}
          setPendingConciergePrompt={setPendingConciergePrompt}
          onInterceptPremium={(target) => {
            setPendingScreen(target);
            setShowInterceptPaywall(true);
          }}
          buildConciergePrompt={buildConciergePrompt}
          onLanguageChange={setLanguage}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function buildConciergePrompt(context?: ConciergeContext) {
  if (context?.poiName) {
    const area = context.poiArea ? ` near ${context.poiArea}` : '';
    return `I am planning around ${context.poiName}${area}. Please suggest a quote-ready Sri Lanka route, hotel style, chauffeur vehicle, safety notes, and ideal timing.`;
  }
  if (!context?.vehicleName) return null;
  const type = context.vehicleType ? context.vehicleType.toUpperCase() : 'VEHICLE';
  const seats = context.vehicleSeats ? `${context.vehicleSeats} seats` : 'flexible seating';
  const rate = context.vehiclePriceLkr
    ? `around LKR ${context.vehiclePriceLkr.toLocaleString()} per day guide`
    : 'guide rate on request';
  return `I am interested in the ${context.vehicleName} (${type}, ${seats}). Please suggest a Sri Lanka route with chauffeur timing, hotel style, and a quote-ready plan. Daily rate ${rate}.`;
}

const styles = StyleSheet.create({
  fontGate: { flex: 1, backgroundColor: royalTheme.colors.background, alignItems: 'center', justifyContent: 'center' },
  webRoot: Platform.OS === 'web' ? ({
    height: '100dvh' as unknown as number,
    maxHeight: '100dvh' as unknown as number,
    overflow: 'hidden' as const,
    // Without a width cap, wide desktop browsers stretch mobile-designed
    // layouts across the full window. Fixed-height image cells (like the
    // onboarding collage) then get cropped by `cover` on a much wider/shorter
    // box than intended, clipping subjects positioned toward the top of the
    // source photo. Cap to a phone-like width and center on wider screens.
    width: '100%' as unknown as number,
    maxWidth: 480,
    marginLeft: 'auto' as unknown as number,
    marginRight: 'auto' as unknown as number,
  } as const) : {},
  introSafe: { flex: 1, backgroundColor: royalTheme.colors.background },
  safe: { flex: 1, backgroundColor: royalTheme.colors.background },
  homeSafe: { backgroundColor: '#F7F3EA' },
});
