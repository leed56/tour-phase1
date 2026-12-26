import { Platform, ScrollView, StyleSheet, View, Animated } from 'react-native';
import { useEffect, useRef } from 'react';
import { AIConciergeScreen } from '../AIConciergeScreen';
import { AntiScamScreen } from '../AntiScamScreen';
import { ItineraryGeneratorPreview } from '../ItineraryGeneratorPreview';
import { PremiumHomeDashboard as LuxuryHomeScreen } from '../PremiumHomeDashboard';
import { PremiumFlow } from '../PremiumFlow';
import { ProfileBookingsScreen } from '../ProfileBookingsScreen';
import { RoyalCrowdFeedScreen } from '../RoyalCrowdFeedScreen';
import { RoyalMapScreen } from '../RoyalMapScreen';
import { RoyalBottomNav } from '../components/RoyalBottomNav';
import { PremiumHomeNav } from '../components/PremiumHomeNav';
import { RoyalMapFab } from '../components/RoyalMapFab';
import { RoyalScreenHeader } from '../components/RoyalScreenHeader';
import { royalTheme } from '../theme/royalTheme';
import { useAppSession } from './AppSessionContext';
import { navTabHighlightFor } from './useAppNavigation';

const mapFabScreens = new Set(['home', 'destinations', 'hotels', 'packages', 'vehicles', 'feed', 'profile']);

export function MainAppShell() {
  const {
    language,
    screen,
    overlay,
    setScreen,
    goBack,
    tMain,
    isRTL,
    catalogueSearchQuery,
    pendingPoiId,
    poiDeepLink,
    openPoiGuide,
    handlePoiOpened,
    handleViewOnMap,
    handleHomeSearch,
    setPendingConciergePrompt,
    buildConciergePrompt,
    pendingConciergePrompt,
    favorites,
  } = useAppSession();

  const navActive = navTabHighlightFor(screen);
  const slideAnim = useRef(new Animated.Value(40)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const showMapFab = !overlay && mapFabScreens.has(screen) && screen !== 'map' && screen !== 'home';

  useEffect(() => {
    if (!overlay) {
      slideAnim.setValue(40);
      fadeAnim.setValue(0);
      return;
    }
    Animated.parallel([
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, damping: 22, stiffness: 220 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
    ]).start();
  }, [overlay, slideAnim, fadeAnim]);

  const renderRootContent = () => {
    if (screen === 'home') {
      return <LuxuryHomeScreen setScreen={setScreen} onSearch={handleHomeSearch} onOpenPoi={openPoiGuide} />;
    }

    if (screen === 'destinations' || screen === 'hotels' || screen === 'packages' || screen === 'vehicles') {
      return (
        <PremiumFlow
          screen={screen}
          setScreen={setScreen}
          onNavigateBack={goBack}
          initialSearchQuery={catalogueSearchQuery}
          initialPoiId={pendingPoiId ?? undefined}
          poiDeepLink={poiDeepLink}
          onPoiOpened={handlePoiOpened}
          onViewOnMap={handleViewOnMap}
          onAskConcierge={(context) => {
            setPendingConciergePrompt(buildConciergePrompt(context));
            setScreen('ai');
          }}
        />
      );
    }

    if (screen === 'map') {
      return <RoyalMapScreen highlightPoiId={pendingPoiId} onOpenPoi={openPoiGuide} />;
    }

    if (screen === 'feed') {
      return <RoyalCrowdFeedScreen onOpenPoi={openPoiGuide} />;
    }

    return (
      <ScrollView style={styles.scrollArea} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {screen === 'profile' ? <ProfileBookingsScreen /> : null}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    );
  };

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    }
  }, [isRTL]);

  return (
    <View style={[styles.app, Platform.OS !== 'web' && isRTL ? { direction: 'rtl' } : undefined]}>
      <View style={styles.contentArea}>{renderRootContent()}</View>

      {overlay ? (
        <Animated.View
          style={[
            styles.overlayLayer,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          {overlay === 'itinerary' ? (
            <>
              <RoyalScreenHeader title={tMain('overlay.itinerary')} onBack={goBack} />
              <ScrollView
                style={styles.overlayScroll}
                contentContainerStyle={styles.overlayScrollContent}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
              >
                <ItineraryGeneratorPreview favorites={favorites} language={language} onOpenPoi={openPoiGuide} />
              </ScrollView>
            </>
          ) : null}

          {overlay === 'ai' ? (
            <>
              <RoyalScreenHeader title={tMain('overlay.ai')} onBack={goBack} />
              <AIConciergeScreen
                language={language}
                initialPrompt={pendingConciergePrompt}
                onPromptConsumed={() => setPendingConciergePrompt(null)}
              />
            </>
          ) : null}

          {overlay === 'antiscam' ? (
            <AntiScamScreen onBack={goBack} />
          ) : null}
        </Animated.View>
      ) : null}

      {showMapFab ? <RoyalMapFab onPress={() => setScreen('map')} /> : null}
      {!overlay ? (screen === 'home' ? <PremiumHomeNav setScreen={setScreen} /> : <RoyalBottomNav active={navActive} setScreen={setScreen} />) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: royalTheme.colors.background },
  contentArea: { flex: 1 },
  scrollArea: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 120 },
  bottomSpacer: { height: Platform.OS === 'web' ? 24 : 8 },
  overlayLayer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: royalTheme.colors.background,
    zIndex: 20,
  },
  overlayScroll: { flex: 1 },
  overlayScrollContent: { paddingBottom: 120 },
});
