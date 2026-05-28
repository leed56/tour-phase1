export type VerifiedPoiImageAsset = {
  key: string;
  label: string;
  source: number;
};

// Only add POI images here after the real local file exists and the image has been verified
// to match the exact destination. Do not use generic fallback images in this registry.
export const verifiedPoiImageRegistry: Record<string, VerifiedPoiImageAsset[]> = {};

export function getVerifiedPoiImages(poiId: string) {
  return verifiedPoiImageRegistry[poiId] || [];
}

export function getVerifiedPoiCoverImage(poiId: string) {
  return getVerifiedPoiImages(poiId)[0];
}
