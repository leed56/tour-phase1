import type { VerifiedPoiImageAsset } from './VerifiedPoiImageRegistry';

export const verifiedPoiImageRegistryBatch2: Record<string, VerifiedPoiImageAsset[]> = {
  'mirissa-beach': [
    {
      key: 'mirissa-beach-cover',
      label: 'Mirissa Beach',
      source: require('../assets/pois/mirissa-beach/cover.jpg'),
    },
    {
      key: 'mirissa-beach-gallery-1',
      label: 'Coconut Tree Hill',
      source: require('../assets/pois/mirissa-beach/gallery-1.jpg'),
    },
    {
      key: 'mirissa-beach-gallery-2',
      label: 'Mirissa sunset beach',
      source: require('../assets/pois/mirissa-beach/gallery-2.jpg'),
    },
  ],
  'ella-nine-arch': [
    {
      key: 'ella-nine-arch-cover',
      label: 'Nine Arch Bridge',
      source: require('../assets/pois/ella-nine-arch/cover.jpg'),
    },
    {
      key: 'ella-nine-arch-gallery-1',
      label: 'Nine Arch valley view',
      source: require('../assets/pois/ella-nine-arch/gallery-1.jpg'),
    },
    {
      key: 'ella-nine-arch-gallery-2',
      label: 'Ella tea country',
      source: require('../assets/pois/ella-nine-arch/gallery-2.jpg'),
    },
  ],
  'yala-national-park': [
    {
      key: 'yala-national-park-cover',
      label: 'Yala National Park',
      source: require('../assets/pois/yala-national-park/cover.jpg'),
    },
    {
      key: 'yala-national-park-gallery-1',
      label: 'Yala elephants',
      source: require('../assets/pois/yala-national-park/gallery-1.jpg'),
    },
    {
      key: 'yala-national-park-gallery-2',
      label: 'Yala safari landscape',
      source: require('../assets/pois/yala-national-park/gallery-2.jpg'),
    },
  ],
};
