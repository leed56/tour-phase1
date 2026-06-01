import { verifiedPoiImageRegistryBatch2 } from './VerifiedPoiImageRegistryBatch2';
import { verifiedPoiImageRegistryBatch3 } from './VerifiedPoiImageRegistryBatch3';
import { verifiedPoiImageRegistryBatch4 } from './VerifiedPoiImageRegistryBatch4';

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
  ...verifiedPoiImageRegistryBatch4,
};

export function normalizeRegistryKey(poiId: string): string {
  const cleanId = poiId.toLowerCase().trim();
  
  // Only needed for the few POIs where the data-seed ID differs from the registry key.
  // Since Batch4 now uses the EXACT same IDs as PoiHotelVehicleData.ts, most lookups
  // just fall through to the direct return at the bottom.
  const keyMap: Record<string, string> = {
    'tooth-relic': 'temple-tooth',
    'mirissa': 'mirissa-beach',
    'nine-arch': 'ella-nine-arch',
    'yala': 'yala-national-park',
    'dambulla-cave': 'dambulla-cave-temple',
    'little-adam-peak': 'little-adams-peak',
  };

  if (keyMap[cleanId]) return keyMap[cleanId];
  return cleanId;
}

export function getVerifiedPoiImages(poiId: string) {
  const key = normalizeRegistryKey(poiId);
  return verifiedPoiImageRegistry[key] || [];
}

export function getVerifiedPoiCoverImage(poiId: string) {
  return getVerifiedPoiImages(poiId)[0];
}
