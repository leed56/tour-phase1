export type VerifiedPoiImageAsset = {
  key: string;
  label: string;
  source: number;
};

// Batch 1 uses generated app artwork assets created in the repo.
// These are not documentary photos. They are generated tourism artwork placeholders
// for the exact POI pages until final licensed/official images are added.
export const verifiedPoiImageRegistry: Record<string, VerifiedPoiImageAsset[]> = {
  'sigiriya-rock': [
    {
      key: 'sigiriya-rock-cover',
      label: 'Sigiriya Rock generated cover artwork',
      source: require('../assets/pois/sigiriya-rock/cover.jpg'),
    },
    {
      key: 'sigiriya-rock-gallery-1',
      label: 'Sigiriya gardens generated artwork',
      source: require('../assets/pois/sigiriya-rock/gallery-1.jpg'),
    },
    {
      key: 'sigiriya-rock-gallery-2',
      label: 'Sigiriya sunset generated artwork',
      source: require('../assets/pois/sigiriya-rock/gallery-2.jpg'),
    },
  ],
  'temple-tooth': [
    {
      key: 'temple-tooth-cover',
      label: 'Temple of the Tooth generated cover artwork',
      source: require('../assets/pois/temple-tooth/cover.jpg'),
    },
    {
      key: 'temple-tooth-gallery-1',
      label: 'Kandy Lake temple generated artwork',
      source: require('../assets/pois/temple-tooth/gallery-1.jpg'),
    },
    {
      key: 'temple-tooth-gallery-2',
      label: 'Evening ceremony generated artwork',
      source: require('../assets/pois/temple-tooth/gallery-2.jpg'),
    },
  ],
  'galle-fort': [
    {
      key: 'galle-fort-cover',
      label: 'Galle Fort generated cover artwork',
      source: require('../assets/pois/galle-fort/cover.jpg'),
    },
    {
      key: 'galle-fort-gallery-1',
      label: 'Galle Lighthouse generated artwork',
      source: require('../assets/pois/galle-fort/gallery-1.jpg'),
    },
    {
      key: 'galle-fort-gallery-2',
      label: 'Galle Fort wall sunset generated artwork',
      source: require('../assets/pois/galle-fort/gallery-2.jpg'),
    },
  ],
};

export function getVerifiedPoiImages(poiId: string) {
  return verifiedPoiImageRegistry[poiId] || [];
}

export function getVerifiedPoiCoverImage(poiId: string) {
  return getVerifiedPoiImages(poiId)[0];
}
