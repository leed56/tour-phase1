export type TabScreen =
  | 'home'
  | 'destinations'
  | 'hotels'
  | 'packages'
  | 'vehicles'
  | 'feed'
  | 'map'
  | 'profile';

export type ProfileView =
  | 'main'
  | 'trips'
  | 'tripDetail'
  | 'favorites'
  | 'payments'
  | 'notifications'
  | 'settings'
  | 'help';

export type RootStackParamList = {
  Main: undefined;
  AiConcierge: { initialPrompt?: string | null };
  Itinerary: undefined;
  AntiScam: undefined;
};
