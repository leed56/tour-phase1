export type MobileItemType = 'destination' | 'hotel' | 'package' | 'vehicle';

export type MobileItem = {
  id: string;
  type: MobileItemType;
  title: string;
  subtitle: string;
  rating: string;
  image: string;
};

export type MobileScreen = 'home' | 'destinations' | 'hotels' | 'packages' | 'vehicles' | 'map' | 'ai' | 'profile';
