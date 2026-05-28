import { verifiedPoiImageRegistryBatch2 } from './VerifiedPoiImageRegistryBatch2';
import { verifiedPoiImageRegistryBatch3 } from './VerifiedPoiImageRegistryBatch3';

export type VerifiedPoiImageAsset = {
  key: string;
  label: string;
  source: number;
};

const verifiedPoiImageRegistryBase: Record<string, VerifiedPoiImageAsset[]> = {
  'sigiriya-rock': [
    {
      key: 'sigiriya-rock-cover',
      label: 'Sigiriya Rock Fortress',
      source: require('../assets/pois/sigiriya-rock/cover.jpg'),
    },
    {
      key: 'sigiriya-rock-gallery-1',
      label: 'Sigiriya royal gardens',
      source: require('../assets/pois/sigiriya-rock/gallery-1.jpg'),
    },
    {
      key: 'sigiriya-rock-gallery-2',
      label: 'Sigiriya sunset view',
      source: require('../assets/pois/sigiriya-rock/gallery-2.jpg'),
    },
  ],
  'temple-tooth': [
    {
      key: 'temple-tooth-cover',
      label: 'Temple of the Tooth',
      source: require('../assets/pois/temple-tooth/cover.jpg'),
    },
    {
      key: 'temple-tooth-gallery-1',
      label: 'Kandy Lake temple view',
      source: require('../assets/pois/temple-tooth/gallery-1.jpg'),
    },
    {
      key: 'temple-tooth-gallery-2',
      label: 'Temple evening view',
      source: require('../assets/pois/temple-tooth/gallery-2.jpg'),
    },
  ],
  'galle-fort': [
    {
      key: 'galle-fort-cover',
      label: 'Galle Fort',
      source: require('../assets/pois/galle-fort/cover.jpg'),
    },
    {
      key: 'galle-fort-gallery-1',
      label: 'Galle Lighthouse',
      source: require('../assets/pois/galle-fort/gallery-1.jpg'),
    },
    {
      key: 'galle-fort-gallery-2',
      label: 'Galle Fort ramparts',
      source: require('../assets/pois/galle-fort/gallery-2.jpg'),
    },
  ],
};

export const verifiedPoiImageRegistry: Record<string, VerifiedPoiImageAsset[]> = {
  ...verifiedPoiImageRegistryBase,
  ...verifiedPoiImageRegistryBatch2,
  ...verifiedPoiImageRegistryBatch3,
};

export function getVerifiedPoiImages(poiId: string) {
  return verifiedPoiImageRegistry[poiId] || [];
}

export function getVerifiedPoiCoverImage(poiId: string) {
  return getVerifiedPoiImages(poiId)[0];
}
