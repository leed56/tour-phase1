import { createContext, useContext, type ReactNode } from 'react';
import type { MobileFavorite } from '../favorites';
import type { MobileLanguage } from '../mobileI18n';
import type { MainAppTranslationKey } from '../mainAppI18n';
import type { ConciergeContext } from '../PremiumFlow';
import type { SubStatus } from '../SubscriptionState';
import type { RegionalTourKey } from '../regionalToursData';
import type { ProfileView, TabScreen } from './types';
import type { OverlayScreen } from './useAppNavigation';

export type AppScreen = TabScreen | 'ai' | 'itinerary' | 'antiscam' | 'mytrip' | 'pois';

type AppSessionValue = {
  language: MobileLanguage;
  subStatus: SubStatus;
  isRTL: boolean;
  textAlign: 'left' | 'right';
  rowDirection: 'row' | 'row-reverse';
  tMain: (key: MainAppTranslationKey) => string;
  changeLanguage: (language: MobileLanguage) => void;
  screen: AppScreen;
  overlay: OverlayScreen | null;
  profileView: ProfileView;
  setProfileView: (view: ProfileView) => void;
  openProfileView: (view: ProfileView) => void;
  setScreen: (screen: AppScreen) => void;
  goBack: () => boolean;
  canGoBack: boolean;
  registerChildBackHandler: (handler: (() => boolean) | null) => void;
  catalogueSearchQuery: string;
  selectedRegion: 'all' | RegionalTourKey;
  setSelectedRegion: (region: 'all' | RegionalTourKey) => void;
  pendingTourId: string | null;
  openRegionalTour: (tourId: string) => void;
  handleTourOpened: () => void;
  openPaywall: () => void;
  pendingPoiId: string | null;
  poiDeepLink: boolean;
  openPoiGuide: (poiId: string) => void;
  handlePoiOpened: () => void;
  pendingPostId: string | null;
  openCrowdPost: (postId: string) => void;
  handlePostOpened: () => void;
  pendingCatalogueItem: { screen: 'destinations' | 'hotels' | 'packages' | 'vehicles'; id: string } | null;
  openFavoriteItem: (item: MobileFavorite) => void;
  handleCatalogueItemOpened: () => void;
  handleViewOnMap: (poiId: string) => void;
  handleHomeSearch: (query: string) => void;
  setPendingConciergePrompt: (prompt: string | null) => void;
  buildConciergePrompt: (context?: ConciergeContext) => string | null;
  pendingConciergePrompt: string | null;
  favorites: MobileFavorite[];
  toggleFavorite: (item: MobileFavorite) => Promise<void>;
  isFavorite: (id: string) => boolean;
  shareItem: (title: string, deepLinkPath: string) => Promise<void>;
};

const AppSessionContext = createContext<AppSessionValue | null>(null);

export function AppSessionProvider({ value, children }: { value: AppSessionValue; children: ReactNode }) {
  return <AppSessionContext.Provider value={value}>{children}</AppSessionContext.Provider>;
}

export function useAppSession() {
  const ctx = useContext(AppSessionContext);
  if (!ctx) throw new Error('useAppSession must be used within AppSessionProvider');
  return ctx;
}
