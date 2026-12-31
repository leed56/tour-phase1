import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';

import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { BackHandler, Linking, Platform, Share } from 'react-native';

import type { ConciergeContext } from '../PremiumFlow';

import { isSaved, toggleSaved, type MobileFavorite } from '../favorites';
import { resolveHotelId } from '../PoiHotelVehicleData';
import { getAuthenticatedCrowdUser } from '../crowdFeedService';
import { loadMobileFavorites, saveMobileFavorites } from '../MobileStorage';
import { subscribeMobileAuth } from '../mobileFirebaseAuth';

import type { MobileLanguage } from '../mobileI18n';

import { createMainAppTranslator } from '../mainAppI18n';

import { applyMobileRTL, getRowDirection, getTextAlign } from '../mobileRTL';

import { saveMobileLanguage } from '../mobileI18n';

import { pickCatalogueScreenForSearch } from '../searchRouting';

import type { SubStatus } from '../SubscriptionState';
import type { RegionalTourKey } from '../regionalToursData';

import { royalTheme } from '../theme/royalTheme';

import { AppSessionProvider, type AppScreen } from './AppSessionContext';

import { MainAppShell } from './MainAppShell';

import type { RootStackParamList } from './types';

import { navTabHighlightFor, useAppNavigation } from './useAppNavigation';



const Stack = createNativeStackNavigator<RootStackParamList>();

const navigationRef = createNavigationContainerRef<RootStackParamList>();



const FREE_ACCESS_SCREENS: AppScreen[] = ['ai', 'itinerary', 'feed', 'map', 'profile', 'antiscam', 'mytrip'];



function parsePoiIdFromUrl(url: string) {

  const decoded = decodeURIComponent(url);

  const pathMatch = decoded.match(/poi\/([^/?#]+)/i);

  if (pathMatch?.[1]) return pathMatch[1];

  const queryMatch = decoded.match(/[?&]poi=([^&]+)/i);

  if (queryMatch?.[1]) return queryMatch[1];

  return null;

}

function parsePostIdFromUrl(url: string) {
  const decoded = decodeURIComponent(url);
  const pathMatch = decoded.match(/post\/([^/?#]+)/i);
  if (pathMatch?.[1]) return pathMatch[1];
  const queryMatch = decoded.match(/[?&]post=([^&#]+)/i);
  if (queryMatch?.[1]) return queryMatch[1];
  return null;
}



type RoyalRootNavigatorProps = {

  language: MobileLanguage;

  subStatus: SubStatus;

  screen: AppScreen;

  setScreenState: (screen: AppScreen) => void;

  catalogueSearchQuery: string;

  setCatalogueSearchQuery: (query: string) => void;

  pendingPoiId: string | null;

  setPendingPoiId: (id: string | null) => void;

  poiDeepLink: boolean;

  setPoiDeepLink: (value: boolean) => void;

  pendingConciergePrompt: string | null;

  setPendingConciergePrompt: (prompt: string | null) => void;

  onInterceptPremium: (screen: AppScreen) => void;

  buildConciergePrompt: (context?: ConciergeContext) => string | null;

  onLanguageChange: (language: MobileLanguage) => void;

};



export function RoyalRootNavigator(props: RoyalRootNavigatorProps) {

  const navigation = useAppNavigation(props.screen);

  const [favorites, setFavorites] = useState<MobileFavorite[]>([]);
  const [activeUserId, setActiveUserId] = useState<string | null>(() => getAuthenticatedCrowdUser()?.uid || null);
  const [selectedRegion, setSelectedRegion] = useState<'all' | RegionalTourKey>('all');
  const [pendingTourId, setPendingTourId] = useState<string | null>(null);
  const [pendingPostId, setPendingPostId] = useState<string | null>(null);
  const [pendingCatalogueItem, setPendingCatalogueItem] = useState<{
    screen: 'destinations' | 'hotels' | 'packages' | 'vehicles';
    id: string;
  } | null>(null);
  const lastHandledUrlRef = useRef<string | null>(null);

  const tMain = useMemo(() => createMainAppTranslator(props.language), [props.language]);

  const isRTL = useMemo(() => applyMobileRTL(props.language), [props.language]);

  const textAlign = useMemo(() => getTextAlign(props.language), [props.language]);

  const rowDirection = useMemo(() => getRowDirection(props.language), [props.language]);

  const changeLanguage = useCallback(async (language: MobileLanguage) => {
    await saveMobileLanguage(language);
    props.onLanguageChange(language);
  }, [props.onLanguageChange]);



  useEffect(() => {
    const unsub = subscribeMobileAuth((nextUser) => {
      const nextUid = nextUser?.mode === 'firebase' ? nextUser.uid : null;
      setActiveUserId((prev) => {
        if (prev !== nextUid) {
          // Immediately clear previous account's favorites so there is never a cross-account flash.
          setFavorites([]);
        }
        return nextUid;
      });
    });
    return unsub;
  }, []);

  useEffect(() => {
    let mounted = true;
    loadMobileFavorites(activeUserId)
      .then((loaded) => {
        if (mounted) setFavorites(loaded);
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, [activeUserId]);



  useEffect(() => {

    props.setScreenState(navigation.screen);

  }, [navigation.screen, props.setScreenState]);



  const { resetTo } = navigation;

  const openPoiGuide = useCallback((poiId: string) => {

    props.setPendingPoiId(poiId);

    props.setPoiDeepLink(true);

    resetTo('destinations');

    if (navigationRef.isReady()) navigationRef.navigate('Main');

  }, [props.setPendingPoiId, props.setPoiDeepLink, resetTo]);

  const openCrowdPost = useCallback((postId: string) => {
    setPendingPostId(postId);
    resetTo('feed');
    if (navigationRef.isReady()) navigationRef.navigate('Main');
  }, [resetTo]);

  const handlePostOpened = useCallback(() => {
    setPendingPostId(null);
  }, []);



  useEffect(() => {

    const handleUrl = (url: string | null) => {

      if (!url || lastHandledUrlRef.current === url) return;

      const postId = parsePostIdFromUrl(url);
      if (postId) {
        lastHandledUrlRef.current = url;
        openCrowdPost(postId);
        return;
      }

      const poiId = parsePoiIdFromUrl(url);

      if (poiId) {
        lastHandledUrlRef.current = url;
        openPoiGuide(poiId);
      }

    };



    Linking.getInitialURL().then(handleUrl).catch(() => undefined);

    const subscription = Linking.addEventListener('url', ({ url }) => handleUrl(url));

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const readWebDeepLink = () => {
        handleUrl(window.location.href);
        if (window.location.hash) handleUrl(window.location.hash);
      };
      readWebDeepLink();
      window.addEventListener('hashchange', readWebDeepLink);
      return () => {
        subscription.remove();
        window.removeEventListener('hashchange', readWebDeepLink);
      };
    }

    return () => subscription.remove();

  }, [openCrowdPost, openPoiGuide]);



  const handlePoiOpened = useCallback(() => {

    props.setPendingPoiId(null);

    props.setPoiDeepLink(false);

  }, [props]);

  const openRegionalTour = useCallback((tourId: string) => {
    setPendingTourId(tourId);
    navigation.navigateTo('packages');
    navigationRef.navigate('Main');
  }, [navigation]);

  const handleTourOpened = useCallback(() => {
    setPendingTourId(null);
  }, []);

  const openFavoriteItem = useCallback((fav: MobileFavorite) => {
    if (fav.type === 'poi' || fav.type === 'destination') {
      setPendingCatalogueItem({ screen: 'destinations', id: fav.id });
      navigation.navigateTo('destinations');
    } else if (fav.type === 'hotel') {
      setPendingCatalogueItem({ screen: 'hotels', id: resolveHotelId(fav.id) });
      navigation.navigateTo('hotels');
    } else if (fav.type === 'package') {
      setPendingCatalogueItem({ screen: 'packages', id: fav.id });
      navigation.navigateTo('packages');
    } else {
      setPendingCatalogueItem({ screen: 'vehicles', id: fav.id });
      navigation.navigateTo('vehicles');
    }
    if (navigationRef.isReady()) navigationRef.navigate('Main');
  }, [navigation]);

  const handleCatalogueItemOpened = useCallback(() => {
    setPendingCatalogueItem(null);
  }, []);

  const openPaywall = useCallback(() => {
    props.onInterceptPremium('profile');
  }, [props]);



  const handleViewOnMap = useCallback((poiId: string) => {

    props.setPendingPoiId(poiId);

    props.setPoiDeepLink(false);

    navigation.navigateTo('map');

    navigationRef.navigate('Main');

  }, [navigation, props]);



  const handleHomeSearch = useCallback((query: string) => {

    const trimmed = query.trim();

    if (!trimmed) {

      navigation.navigateTo('destinations');

      return;

    }

    props.setCatalogueSearchQuery(trimmed);

    navigation.navigateTo(pickCatalogueScreenForSearch(trimmed));

  }, [navigation, props]);



  const setScreen = useCallback((newScreen: AppScreen) => {

    const exploreScreens: AppScreen[] = ['destinations', 'hotels', 'packages'];

    if (exploreScreens.includes(newScreen) && exploreScreens.includes(navigation.screen)) {

      navigation.replaceScreen(newScreen);

      navigationRef.navigate('Main');

      return;

    }

    if (newScreen === 'home' || newScreen === 'destinations' || newScreen === 'hotels' || newScreen === 'packages' || newScreen === 'vehicles') {

      if (newScreen === 'home') {

        props.setCatalogueSearchQuery('');

      }

      navigation.navigateTo(newScreen);

      navigationRef.navigate('Main');

      return;

    }

    if (newScreen === 'ai' || newScreen === 'itinerary' || newScreen === 'antiscam' || newScreen === 'mytrip') {

      navigation.navigateTo(newScreen);

      navigationRef.navigate('Main');

      return;

    }

    if (props.subStatus === 'free' && !FREE_ACCESS_SCREENS.includes(newScreen)) {

      props.onInterceptPremium(newScreen);

      return;

    }

    navigation.navigateTo(newScreen);

    navigationRef.navigate('Main');

  }, [navigation, props]);



  const goBack = useCallback(() => navigation.goBack(), [navigation]);



  useEffect(() => {

    if (Platform.OS === 'web') return undefined;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {

      if (navigation.canGoBack) {

        navigation.goBack();

        return true;

      }

      return false;

    });

    return () => subscription.remove();

  }, [navigation]);



  const toggleFavorite = useCallback(async (item: MobileFavorite) => {
    setFavorites((prev) => {
      const next = toggleSaved(prev, item);
      void saveMobileFavorites(next, activeUserId);
      return next;
    });
  }, [activeUserId]);



  const isFavorite = useCallback((id: string) => isSaved(favorites, id), [favorites]);



  const shareItem = useCallback(async (title: string, deepLinkPath: string) => {

    const url = `ceylonroyaltravels://${deepLinkPath}`;

    await Share.share({

      title,

      message: `Discover ${title} with Ceylon Royal Travels\n${url}`,

      url: Platform.OS === 'ios' ? url : undefined,

    });

  }, []);



  const session = useMemo(

    () => ({

      language: props.language,

      subStatus: props.subStatus,

      isRTL,

      textAlign,

      rowDirection,

      tMain,

      changeLanguage,

      screen: navigation.screen,

      overlay: navigation.overlay,

      profileView: navigation.profileView,

      setProfileView: navigation.setProfileView,

      openProfileView: navigation.openProfileView,

      setScreen,

      goBack,

      canGoBack: navigation.canGoBack,

      registerChildBackHandler: navigation.registerChildBackHandler,

      catalogueSearchQuery: props.catalogueSearchQuery,
      selectedRegion,
      setSelectedRegion,
      pendingTourId,
      openRegionalTour,
      handleTourOpened,
      openPaywall,
      pendingPoiId: props.pendingPoiId,

      poiDeepLink: props.poiDeepLink,

      openPoiGuide,

      handlePoiOpened,

      pendingCatalogueItem,

      openFavoriteItem,

      handleCatalogueItemOpened,

      pendingPostId,
      openCrowdPost,
      handlePostOpened,

      handleViewOnMap,

      handleHomeSearch,

      setPendingConciergePrompt: props.setPendingConciergePrompt,

      buildConciergePrompt: props.buildConciergePrompt,

      pendingConciergePrompt: props.pendingConciergePrompt,

      favorites,

      toggleFavorite,

      isFavorite,

      shareItem,

    }),

    [

      props.language,

      props.subStatus,

      isRTL,

      textAlign,

      rowDirection,

      tMain,

      changeLanguage,

      props.catalogueSearchQuery,

      props.pendingPoiId,

      props.poiDeepLink,

      props.pendingConciergePrompt,

      props.setPendingConciergePrompt,

      props.buildConciergePrompt,

      navigation.screen,

      navigation.overlay,

      navigation.profileView,

      navigation.setProfileView,

      navigation.openProfileView,

      navigation.canGoBack,

      navigation.registerChildBackHandler,

      setScreen,

      goBack,

      openPoiGuide,

      handlePoiOpened,

      pendingCatalogueItem,

      openFavoriteItem,

      handleCatalogueItemOpened,

      pendingPostId,
      openCrowdPost,
      handlePostOpened,

      handleViewOnMap,

      handleHomeSearch,

      favorites,

      toggleFavorite,

      isFavorite,

      shareItem,

    ],

  );



  return (

    <NavigationContainer ref={navigationRef}>

      <AppSessionProvider value={session}>

        <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: royalTheme.colors.background } }}>

          <Stack.Screen name="Main" component={MainAppShell} />

        </Stack.Navigator>

      </AppSessionProvider>

    </NavigationContainer>

  );

}


