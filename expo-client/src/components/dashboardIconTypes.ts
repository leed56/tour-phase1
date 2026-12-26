export type DashboardIconName =
  | 'home-outline' | 'compass-outline' | 'car-outline' | 'people-outline' | 'person-outline'
  | 'heart-outline' | 'notifications-outline' | 'person-circle-outline' | 'search-outline'
  | 'arrow-forward-outline' | 'chevron-forward-outline' | 'calendar-outline'
  | 'chatbubbles-outline' | 'chatbubble-outline' | 'shield-checkmark-outline'
  | 'bed-outline' | 'map-outline' | 'ribbon-outline' | 'briefcase-outline'
  | 'folder-open-outline' | 'image-outline' | 'sunny-outline' | 'business-outline'
  | 'water-outline' | 'leaf-outline';

export type DashboardIconProps = { name: DashboardIconName; size: number; color: string };
