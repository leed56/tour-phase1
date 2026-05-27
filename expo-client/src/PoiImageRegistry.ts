export type PoiImageAsset = {
  key: string;
  label: string;
  source: string;
};

export const poiImageRegistry: Record<string, PoiImageAsset[]> = {
  'sigiriya-rock': [
    { key: 'sigiriya-rock-hero', label: 'Sigiriya Lion Rock golden hour hero', source: 'assets/pois/sigiriya-rock/hero.png' },
    { key: 'sigiriya-rock-gardens', label: 'Sigiriya royal gardens and forest view', source: 'assets/pois/sigiriya-rock/gardens.png' },
    { key: 'sigiriya-rock-summit', label: 'Sigiriya summit panorama', source: 'assets/pois/sigiriya-rock/summit.png' },
  ],
  'pidurangala-rock': [
    { key: 'pidurangala-rock-sunrise', label: 'Pidurangala sunrise viewpoint', source: 'assets/pois/pidurangala-rock/sunrise.png' },
    { key: 'pidurangala-rock-trail', label: 'Pidurangala forest trail', source: 'assets/pois/pidurangala-rock/trail.png' },
    { key: 'pidurangala-rock-sigiriya-view', label: 'Sigiriya view from Pidurangala', source: 'assets/pois/pidurangala-rock/sigiriya-view.png' },
  ],
  'dambulla-cave-temple': [
    { key: 'dambulla-cave-temple-exterior', label: 'Dambulla Cave Temple exterior', source: 'assets/pois/dambulla-cave-temple/exterior.png' },
    { key: 'dambulla-cave-temple-cave', label: 'Dambulla painted cave interior', source: 'assets/pois/dambulla-cave-temple/cave.png' },
    { key: 'dambulla-cave-temple-statues', label: 'Dambulla Buddha statues', source: 'assets/pois/dambulla-cave-temple/statues.png' },
  ],
};

export function getPoiImages(poiId: string) {
  return poiImageRegistry[poiId] || [];
}

export function getPoiCoverImage(poiId: string) {
  return getPoiImages(poiId)[0];
}
