import type { VerifiedPoiImageAsset } from './VerifiedPoiImageRegistry';

export const verifiedPoiImageRegistryBatch3: Record<string, VerifiedPoiImageAsset[]> = {
  'dambulla-cave-temple': [
    {
      key: 'dambulla-cave-temple-cover',
      label: 'Dambulla Cave Temple',
      source: require('../assets/pois/dambulla-cave-temple/cover.jpg'),
    },
    {
      key: 'dambulla-cave-temple-gallery-1',
      label: 'Dambulla temple interior',
      source: require('../assets/pois/dambulla-cave-temple/gallery-1.jpg'),
    },
    {
      key: 'dambulla-cave-temple-gallery-2',
      label: 'Dambulla golden temple view',
      source: require('../assets/pois/dambulla-cave-temple/gallery-2.jpg'),
    },
  ],
  'pidurangala-rock': [
    {
      key: 'pidurangala-rock-cover',
      label: 'Pidurangala Rock',
      source: require('../assets/pois/pidurangala-rock/cover.jpg'),
    },
    {
      key: 'pidurangala-rock-gallery-1',
      label: 'Pidurangala summit trail',
      source: require('../assets/pois/pidurangala-rock/gallery-1.jpg'),
    },
    {
      key: 'pidurangala-rock-gallery-2',
      label: 'Pidurangala sunrise view',
      source: require('../assets/pois/pidurangala-rock/gallery-2.jpg'),
    },
  ],
  'little-adams-peak': [
    {
      key: 'little-adams-peak-cover',
      label: "Little Adam's Peak",
      source: require('../assets/pois/little-adams-peak/cover.jpg'),
    },
    {
      key: 'little-adams-peak-gallery-1',
      label: 'Little Adam’s Peak trail',
      source: require('../assets/pois/little-adams-peak/gallery-1.jpg'),
    },
    {
      key: 'little-adams-peak-gallery-2',
      label: 'Ella mountain view',
      source: require('../assets/pois/little-adams-peak/gallery-2.jpg'),
    },
  ],
};
