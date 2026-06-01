import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AIConciergeScreen } from './src/AIConciergeScreen';
import { ItineraryGeneratorPreview } from './src/ItineraryGeneratorPreview';
import { LanguageSelectScreen, LoginPreviewScreen, OnboardingScreen, SafetyAwarenessScreen, SplashScreen } from './src/IntroScreens';
import { LuxuryHomeScreen } from './src/LuxuryHomeScreen';
import { createMobileTranslator, loadMobileLanguage, MobileLanguage, saveMobileLanguage } from './src/mobileI18n';
import { getMobileOnboardingSlides } from './src/mobileOnboardingContent';
import { PremiumCrowdScreen, PremiumMapScreen, VehicleRentalScreen } from './src/PremiumScreens';
import { PremiumFlow } from './src/PremiumFlow';
import { ProfileBookingsScreen } from './src/ProfileBookingsScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSubscriptionStatus, setSubscriptionStatus, type SubStatus } from './src/SubscriptionState';
import { SubscriptionPaywallScreen } from './src/SubscriptionPaywallScreen';

import { AntiScamScreen } from './src/AntiScamScreen';

type AppStage = 'splash' | 'language' | 'safety' | 'onboarding' | 'login' | 'subscription' | 'app';
type Screen = 'home' | 'destinations' | 'hotels' | 'packages' | 'vehicles' | 'pois' | 'itinerary' | 'feed' | 'map' | 'ai' | 'profile' | 'antiscam';
type CatalogueScreen = 'destinations' | 'hotels' | 'packages' | 'vehicles';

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
  const [stage, setStage] = useState<AppStage>('splash');
  const [language, setLanguage] = useState<MobileLanguage>('en');
  const [onboardingIndex, setOnboardingIndex] = useState(0);
  const [screen, setScreenState] = useState<Screen>('home');
  const [subStatus, setSubStatus] = useState<SubStatus>('free');
  const [showInterceptPaywall, setShowInterceptPaywall] = useState(false);
  const [pendingScreen, setPendingScreen] = useState<Screen | null>(null);

  const t = useMemo(() => createMobileTranslator(language), [language]);
  const onboardingSlides = useMemo(() => getMobileOnboardingSlides(language), [language]);

  useEffect(() => {
    getSubscriptionStatus().then(setSubStatus);
  }, [stage, showInterceptPaywall]);

  const setScreen = (newScreen: Screen) => {
    if (newScreen === 'home' || newScreen === 'destinations' || newScreen === 'hotels' || newScreen === 'packages' || newScreen === 'vehicles') {
      setScreenState(newScreen);
      return;
    }
    if (subStatus === 'free') {
      setPendingScreen(newScreen);
      setShowInterceptPaywall(true);
      return;
    }
    setScreenState(newScreen);
  };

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
    homeImageAssets.forEach((asset) => {
      const source = Image.resolveAssetSource(asset);
      if (source?.uri) {
        Image.prefetch(source.uri).catch(() => undefined);
      }
    });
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

  if (stage === 'splash') {
    return <SafeAreaProvider><SplashScreen /></SafeAreaProvider>;
  }

  if (stage === 'language') {
    return <SafeAreaProvider><LanguageSelectScreen selected={language} onChoose={chooseLanguage} t={t} /></SafeAreaProvider>;
  }

  if (stage === 'safety') {
    return <SafeAreaProvider><SafetyAwarenessScreen language={language} onNext={() => setStage('onboarding')} /></SafeAreaProvider>;
  }

  if (stage === 'onboarding') {
    return <SafeAreaProvider><OnboardingScreen index={onboardingIndex} language={language} onNext={nextOnboarding} onSkip={() => setStage('login')} t={t} /></SafeAreaProvider>;
  }

  if (stage === 'login') {
    return <SafeAreaProvider><LoginPreviewScreen language={language} onContinue={handleLoginContinue} t={t} /></SafeAreaProvider>;
  }

  if (stage === 'subscription') {
    return (
      <SafeAreaProvider>
        <SubscriptionPaywallScreen
          onSubscribe={async () => {
            await setSubscriptionStatus('royal');
            setStage('app');
          }}
          onSkip={async () => {
            await setSubscriptionStatus('free');
            setStage('app');
          }}
          onRestore={async () => {
            await setSubscriptionStatus('royal');
            setStage('app');
          }}
        />
      </SafeAreaProvider>
    );
  }

  if (showInterceptPaywall) {
    return (
      <SafeAreaProvider>
        <SubscriptionPaywallScreen
          onSubscribe={async () => {
            await setSubscriptionStatus('royal');
            setSubStatus('royal');
            setShowInterceptPaywall(false);
            if (pendingScreen) setScreenState(pendingScreen);
          }}
          onSkip={() => {
            setShowInterceptPaywall(false);
            setPendingScreen(null);
          }}
          onRestore={async () => {
            await setSubscriptionStatus('royal');
            setSubStatus('royal');
            setShowInterceptPaywall(false);
            if (pendingScreen) setScreenState(pendingScreen);
          }}
        />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <StatusBar style="light" />
        <View style={styles.app}>
          {screen === 'home' ? (
            <LuxuryHomeScreen setScreen={setScreen} />
          ) : (
            <ScrollView style={styles.scrollArea} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
              {isCatalogue(screen) ? <PremiumFlow screen={screen} setScreen={setScreen} /> : null}
              {screen === 'vehicles' ? <VehicleRentalScreen setScreen={setScreen} /> : null}
              {screen === 'feed' ? <PremiumCrowdScreen /> : null}
              {screen === 'map' ? <PremiumMapScreen setScreen={setScreen} /> : null}
              {screen === 'profile' ? <ProfileBookingsScreen /> : null}
              {screen === 'antiscam' ? <AntiScamScreen onBack={() => setScreen('home')} /> : null}
              {screen === 'ai' ? <ScreenShell title="AI Concierge" onBack={() => setScreen('home')}><AIConciergeScreen language={language} /></ScreenShell> : null}
              {screen === 'itinerary' ? <ScreenShell title="AI Itinerary Planner" onBack={() => setScreen('home')}><ItineraryGeneratorPreview favorites={[]} language={language} /></ScreenShell> : null}
              <View style={styles.bottomSpacer} />
            </ScrollView>
          )}
          <Bottom active={screen} setScreen={setScreen} />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function isCatalogue(screen: Screen): screen is CatalogueScreen {
  return screen === 'destinations' || screen === 'hotels' || screen === 'packages';
}

function ScreenShell({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) {
  return <View style={styles.shell}><View style={styles.topBar}><Pressable onPress={onBack} style={styles.backButton}><Ionicons name="chevron-back" size={22} color="#fff" /></Pressable><Text style={styles.shellTitle}>{title}</Text><View style={{ width: 38 }} /></View>{children}</View>;
}
function iconFor(screen: Screen): keyof typeof Ionicons.glyphMap {
  if (screen === 'home') return 'home';
  if (screen === 'vehicles') return 'car-outline';
  if (screen === 'feed') return 'people-outline';
  if (screen === 'profile') return 'person-outline';
  return 'navigate-outline';
}

function Bottom({ active, setScreen }: { active: Screen; setScreen: (screen: Screen) => void }) {
  const nav: { screen: Screen; label: string }[] = [{ screen: 'home', label: 'Home' }, { screen: 'destinations', label: 'Explore' }, { screen: 'vehicles', label: 'Vehicles' }, { screen: 'feed', label: 'Crowd' }, { screen: 'profile', label: 'Profile' }];
  return <View style={styles.tab}>{nav.map((item) => { const isActive = active === item.screen; return <Pressable key={item.screen} onPress={() => setScreen(item.screen)} style={[styles.tabItem, isActive && styles.tabItemActive]}><View style={[styles.tabIconWrap, isActive && styles.tabIconWrapActive]}><Ionicons name={iconFor(item.screen)} size={isActive ? 27 : 25} color={isActive ? '#130d05' : 'rgba(255,255,255,0.72)'} /></View><Text style={[styles.tabText, isActive && styles.tabActive]}>{item.label}</Text></Pressable>; })}</View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#00120f' }, app: { flex: 1, backgroundColor: '#00120f' }, scrollArea: { flex: 1, marginBottom: 118 }, content: { padding: 0 }, shell: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 140 }, topBar: { height: 44, flexDirection: 'row', alignItems: 'center', marginBottom: 12 }, backButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.10)', alignItems: 'center', justifyContent: 'center' }, shellTitle: { color: '#fff', flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '800' }, bottomSpacer: { height: 24 }, tab: { position: 'absolute', left: 14, right: 14, bottom: 8, minHeight: 82, borderRadius: 30, borderWidth: 1, borderColor: 'rgba(244,183,68,0.24)', backgroundColor: 'rgba(0,22,18,0.94)', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 18 }, shadowOpacity: 0.36, shadowRadius: 28, elevation: 12 }, tabItem: { alignItems: 'center', gap: 4, minWidth: 58, paddingVertical: 4, borderRadius: 22 }, tabItemActive: { backgroundColor: 'rgba(244,183,68,0.08)' }, tabIconWrap: { width: 42, height: 34, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }, tabIconWrapActive: { backgroundColor: '#f4b744' }, tabText: { color: 'rgba(255,255,255,0.72)', fontSize: 12, fontWeight: '700' }, tabActive: { color: '#ffd275', fontWeight: '900' },
});
