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
  'temple-tooth': [
    { key: 'temple-tooth-lake-view', label: 'Temple of the Tooth beside Kandy Lake', source: 'assets/pois/temple-tooth/lake-view.png' },
    { key: 'temple-tooth-entrance', label: 'Temple of the Tooth royal entrance', source: 'assets/pois/temple-tooth/entrance.png' },
    { key: 'temple-tooth-evening', label: 'Temple of the Tooth evening lights', source: 'assets/pois/temple-tooth/evening.png' },
  ],
  'peradeniya-gardens': [
    { key: 'peradeniya-gardens-palms', label: 'Peradeniya royal palm avenue', source: 'assets/pois/peradeniya-gardens/palms.png' },
    { key: 'peradeniya-gardens-orchids', label: 'Peradeniya orchid garden', source: 'assets/pois/peradeniya-gardens/orchids.png' },
    { key: 'peradeniya-gardens-river', label: 'Peradeniya garden river landscape', source: 'assets/pois/peradeniya-gardens/river.png' },
  ],
  'galle-fort': [
    { key: 'galle-fort-lighthouse', label: 'Galle Fort lighthouse ocean view', source: 'assets/pois/galle-fort/lighthouse.png' },
    { key: 'galle-fort-streets', label: 'Galle Fort colonial streets', source: 'assets/pois/galle-fort/streets.png' },
    { key: 'galle-fort-sunset', label: 'Galle Fort wall sunset', source: 'assets/pois/galle-fort/sunset.png' },
  ],
};

export function getPoiImages(poiId: string) {
  return poiImageRegistry[poiId] || [];
}

export function getPoiCoverImage(poiId: string) {
  return getPoiImages(poiId)[0];
}
