import type { ImageSourcePropType } from 'react-native';

// Dashboard crops remove contact-sheet borders from the original gallery images.
const dashboardPhotos: Record<string, ImageSourcePropType[]> = {
  'sigiriya-rock': [
    require('../assets/dashboard-photos/sigiriya-rock-cover.jpg'),
    require('../assets/dashboard-photos/sigiriya-rock-gallery-1.jpg'),
    require('../assets/dashboard-photos/sigiriya-rock-gallery-2.jpg'),
  ],
  'mirissa-beach': [
    require('../assets/dashboard-photos/mirissa-beach-cover.jpg'),
    require('../assets/dashboard-photos/mirissa-beach-gallery-1.jpg'),
    require('../assets/dashboard-photos/mirissa-beach-gallery-2.jpg'),
  ],
  'galle-fort': [
    require('../assets/dashboard-photos/galle-fort-cover.jpg'),
    require('../assets/dashboard-photos/galle-fort-gallery-1.jpg'),
    require('../assets/dashboard-photos/galle-fort-gallery-2.jpg'),
  ],
  'ella-nine-arch': [
    require('../assets/dashboard-photos/ella-nine-arch-cover.jpg'),
    require('../assets/dashboard-photos/ella-nine-arch-gallery-1.jpg'),
    require('../assets/dashboard-photos/ella-nine-arch-gallery-2.jpg'),
  ],
  'yala-national-park': [
    require('../assets/dashboard-photos/yala-national-park-cover.jpg'),
    require('../assets/dashboard-photos/yala-national-park-gallery-1.jpg'),
    require('../assets/dashboard-photos/yala-national-park-gallery-2.jpg'),
  ],
  'dambulla-cave-temple': [
    require('../assets/dashboard-photos/dambulla-cave-temple-cover.jpg'),
    require('../assets/dashboard-photos/dambulla-cave-temple-gallery-1.jpg'),
    require('../assets/dashboard-photos/dambulla-cave-temple-gallery-2.jpg'),
  ],
  'temple-tooth': [
    require('../assets/dashboard-photos/temple-tooth-cover.jpg'),
    require('../assets/dashboard-photos/temple-tooth-gallery-1.jpg'),
    require('../assets/dashboard-photos/temple-tooth-gallery-2.jpg'),
  ],
};

export function getDashboardPhoto(id: string, index: number): ImageSourcePropType | undefined {
  return dashboardPhotos[id]?.[index];
}
