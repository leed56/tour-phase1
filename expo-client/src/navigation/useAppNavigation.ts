import { useCallback, useRef, useState } from 'react';
import type { AppScreen } from './AppSessionContext';
import type { ProfileView } from './types';

export type OverlayScreen = 'ai' | 'itinerary' | 'antiscam' | 'mytrip';

const TAB_SCREENS: AppScreen[] = ['home', 'destinations', 'vehicles', 'feed', 'profile'];

export function isTabRootScreen(screen: AppScreen) {
  return TAB_SCREENS.includes(screen);
}

export function navTabHighlightFor(screen: AppScreen): AppScreen {
  if (screen === 'hotels' || screen === 'packages') return 'destinations';
  if (screen === 'map') return 'home';
  if (TAB_SCREENS.includes(screen)) return screen;
  return 'home';
}

export function useAppNavigation(initial: AppScreen = 'home') {
  const [stack, setStack] = useState<AppScreen[]>([initial]);
  const [overlay, setOverlay] = useState<OverlayScreen | null>(null);
  const [profileView, setProfileView] = useState<ProfileView>('main');
  const childBackHandlerRef = useRef<(() => boolean) | null>(null);

  const screen = stack[stack.length - 1] ?? 'home';

  const navigateTo = useCallback((next: AppScreen) => {
    if (next === 'ai' || next === 'itinerary' || next === 'antiscam' || next === 'mytrip') {
      setOverlay(next);
      return;
    }

    if (isTabRootScreen(next)) {
      setStack([next]);
      setOverlay(null);
      return;
    }

    setStack((prev) => {
      if (prev[prev.length - 1] === next) return prev;
      return [...prev, next];
    });
    setOverlay(null);
  }, []);

  const replaceScreen = useCallback((next: AppScreen) => {
    setStack((prev) => [...prev.slice(0, -1), next]);
    setOverlay(null);
  }, []);

  const registerChildBackHandler = useCallback((handler: (() => boolean) | null) => {
    childBackHandlerRef.current = handler;
  }, []);

  const goBack = useCallback(() => {
    if (childBackHandlerRef.current?.()) {
      return true;
    }
    if (overlay) {
      setOverlay(null);
      return true;
    }
    if (stack.length > 1) {
      setStack((prev) => prev.slice(0, -1));
      return true;
    }
    if (screen !== 'home') {
      setStack(['home']);
      return true;
    }
    return false;
  }, [overlay, screen, stack.length]);

  const resetTo = useCallback((next: AppScreen) => {
    setStack([next]);
    setOverlay(null);
  }, []);

  const openProfileView = useCallback((view: ProfileView) => {
    setProfileView(view);
    setStack(['profile']);
    setOverlay(null);
  }, []);

  return {
    screen,
    overlay,
    stack,
    profileView,
    setProfileView,
    openProfileView,
    navigateTo,
    replaceScreen,
    goBack,
    resetTo,
    setOverlay,
    registerChildBackHandler,
    canGoBack: Boolean(childBackHandlerRef.current) || Boolean(overlay) || stack.length > 1 || screen !== 'home',
  };
}
