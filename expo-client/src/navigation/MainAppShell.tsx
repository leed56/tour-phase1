import { Platform, ScrollView, StyleSheet, View, Animated } from 'react-native';
import { useEffect, useRef } from 'react';
import { AIConciergeScreen } from '../AIConciergeScreen';
import { AntiScamScreen } from '../AntiScamScreen';
import { ItineraryGeneratorPreview } from '../ItineraryGeneratorPreview';
import { MyTripScreen } from '../MyTripScreen';
import { PremiumHomeDashboard as LuxuryHomeScreen } from '../PremiumHomeDashboard';
import { PremiumFlow } from '../PremiumFlow';
import { ProfileBookingsScreen } from '../ProfileBookingsScreen';
import { RoyalCrowdFeedScreen } from '../RoyalCrowdFeedScreen';
import { RoyalMapScreen } from '../RoyalMapScreen';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RoyalBottomNav } from '../components/RoyalBottomNav';
import { RoyalScreenHeader } from '../components/RoyalScreenHeader';
import { royalTheme } from '../theme/royalTheme';
import { useAppSession } from './AppSessionContext';
import { navTabHighlightFor } from './useAppNavigation';

export function MainAppShell() {
  const {
    language,
    screen,
    overlay,
    setScreen,
    profileView,
    goBack,
    tMain,
    isRTL,
    catalogueSearchQuery,
    pendingPoiId,
    poiDeepLink,
    openPoiGuide,
    handlePoiOpened,
    pendingPostId,
    handlePostOpened,
    pendingCatalogueItem,
    handleCatalogueItemOpened,
    handleViewOnMap,
    handleHomeSearch,
    setPendingConciergePrompt,
    buildConciergePrompt,
    pendingConciergePrompt,
    favorites,
  } = useAppSession();

  const profileScroll = useRef<ScrollView>(null);
  useEffect(()=>{profileScroll.current?.scrollTo({y:0,animated:false});},[profileView]);
  const navActive = navTabHighlightFor(screen);
  const slideAnim = useRef(new Animated.Value(40)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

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
          initialItemId={pendingCatalogueItem?.screen === screen ? pendingCatalogueItem.id : undefined}
          onItemOpened={handleCatalogueItemOpened}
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
      return (
        <RoyalCrowdFeedScreen
          onOpenPoi={openPoiGuide}
          highlightPostId={pendingPostId}
          onHighlightHandled={handlePostOpened}
        />
      );
    }

    return (
      <ScrollView ref={profileScroll} style={styles.scrollArea} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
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
      <View style={styles.contentArea} accessibilityElementsHidden={!!overlay} importantForAccessibility={overlay ? 'no-hide-descendants' : 'auto'}>{renderRootContent()}</View>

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
          <SafeAreaView edges={['bottom']} style={styles.contentArea}>
          {overlay === 'itinerary' ? (
            <>
              <View style={styles.overlayHeader}><RoyalScreenHeader title={tMain('overlay.itinerary')} onBack={goBack} /></View>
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
              <View style={styles.overlayHeader}><RoyalScreenHeader title={tMain('overlay.ai')} onBack={goBack} /></View>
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

          {overlay === 'mytrip' ? (
            <MyTripScreen
              onBack={goBack}
              onOpenMap={(poiId) => {
                if (poiId) handleViewOnMap(poiId);
                else setScreen('map');
              }}
              onRequestChauffeur={(trip) => {
                setPendingConciergePrompt(
                  `I need a private chauffeur for my trip "${trip.title}" (${trip.days.length} days, ${trip.travelers} travelers, starting in ${trip.startLocation}, regions: ${trip.regions.join(', ') || 'Sri Lanka'}). Please suggest vehicle class and quote-ready timing.`,
                );
                setScreen('ai');
              }}
            />
          ) : null}
        </SafeAreaView>
        </Animated.View>
      ) : null}

      {!overlay && <RoyalBottomNav active={screen === 'home' ? 'home' : navActive} setScreen={setScreen} />}
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: royalTheme.colors.background },
  contentArea: { flex: 1 },
  scrollArea: { flex: 1 },
  content: { width: '100%', maxWidth: 680, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32 },
  bottomSpacer: { height: 12 },
  overlayLayer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: royalTheme.colors.background,
    zIndex: 20,
  },
  overlayHeader: {paddingHorizontal:16,paddingTop:10,width:'100%',maxWidth:700,alignSelf:'center'},
  overlayScroll: { flex: 1 },
  overlayScrollContent: { paddingBottom: 40, paddingHorizontal: 18, width: '100%', maxWidth: 700, alignSelf: 'center' },
});
