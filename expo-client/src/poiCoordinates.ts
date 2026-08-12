export type PoiCoordinate = { lat: number; lng: number };

/** Real-world coordinates for curated Sri Lanka POIs. */
export const POI_COORDINATES: Record<string, PoiCoordinate> = {
  'sigiriya-rock': { lat: 7.957, lng: 80.7603 },
  'pidurangala-rock': { lat: 7.9667, lng: 80.7583 },
  'dambulla-cave-temple': { lat: 7.8731, lng: 80.651 },
  'temple-tooth': { lat: 7.2936, lng: 80.6413 },
  'peradeniya-gardens': { lat: 7.2713, lng: 80.5954 },
  'galle-fort': { lat: 6.0535, lng: 80.221 },
  'mirissa-beach': { lat: 5.9483, lng: 80.4716 },
  'unawatuna-beach': { lat: 6.0108, lng: 80.2495 },
  'hikkaduwa-beach': { lat: 6.1407, lng: 80.1012 },
  'yala-national-park': { lat: 6.3725, lng: 81.5207 },
  'ella-nine-arch': { lat: 6.8769, lng: 81.0571 },
  'little-adams-peak': { lat: 6.866, lng: 81.05 },
  'ravana-falls': { lat: 6.8444, lng: 81.0556 },
  'nuwara-eliya-lake': { lat: 6.9497, lng: 80.7891 },
  'horton-plains': { lat: 6.8021, lng: 80.8072 },
  'adams-peak': { lat: 6.8096, lng: 80.4994 },
  'colombo-galle-face': { lat: 6.9271, lng: 79.8612 },
  'colombo-lotus-tower': { lat: 6.9273, lng: 79.857 },
  'pettah-market': { lat: 6.9366, lng: 79.8496 },
  'negombo-beach': { lat: 7.2083, lng: 79.8358 },
  'wilpattu-park': { lat: 8.4564, lng: 80.001 },
  'anuradhapura-sacred-city': { lat: 8.3114, lng: 80.4037 },
  'mihintale': { lat: 8.35, lng: 80.5167 },
  'polonnaruwa-ruins': { lat: 7.9403, lng: 81.0188 },
  'minneriya-park': { lat: 8.039, lng: 80.903 },
  'trincomalee-beach': { lat: 8.5874, lng: 81.2152 },
  'nilaveli-beach': { lat: 8.6934, lng: 81.1885 },
  'pigeon-island': { lat: 8.72, lng: 81.2 },
  'arugam-bay': { lat: 6.8404, lng: 81.8368 },
  'pasikuda-beach': { lat: 7.9296, lng: 81.5612 },
  'jaffna-fort': { lat: 9.662, lng: 80.0094 },
  'nallur-temple': { lat: 9.6742, lng: 80.0271 },
  'delft-island': { lat: 9.5167, lng: 79.6833 },
  'kalpitiya': { lat: 8.2333, lng: 79.7667 },
  'pinnawala': { lat: 7.3008, lng: 80.3889 },
  'udawalawe-park': { lat: 6.4386, lng: 80.8887 },
  'sinharaja': { lat: 6.4167, lng: 80.4167 },
  'bentota-beach': { lat: 6.4214, lng: 80.0054 },
  'kosgoda-turtle': { lat: 6.3367, lng: 80.0233 },
  'matara-fort': { lat: 5.9486, lng: 80.5353 },
  'bundala-park': { lat: 6.0833, lng: 81.25 },
  'tangalle-beach': { lat: 6.0233, lng: 80.7833 },
  'knuckles-range': { lat: 7.45, lng: 80.7833 },
  'meemure': { lat: 7.4167, lng: 80.8333 },
  'ambuluwawa': { lat: 7.165, lng: 80.58 },
  'kithulgala': { lat: 6.9833, lng: 80.4167 },
  'belihuloya': { lat: 6.7167, lng: 80.7833 },
  'ritigala': { lat: 8.1195, lng: 80.653 },
  'munneswaram': { lat: 7.5833, lng: 79.7833 },
  'mannar-island': { lat: 8.981, lng: 79.904 },
};

const MAP_BOUNDS = {
  north: 9.95,
  south: 5.82,
  east: 81.95,
  west: 79.62,
};

/** Project lat/lng onto the stylized Sri Lanka map asset (percentage positions). */
export function projectPoiToMapPercent(lat: number, lng: number): { left: `${number}%`; top: `${number}%` } {
  const x = (lng - MAP_BOUNDS.west) / (MAP_BOUNDS.east - MAP_BOUNDS.west);
  const y = (MAP_BOUNDS.north - lat) / (MAP_BOUNDS.north - MAP_BOUNDS.south);
  const left = 30 + x * 40;
  const top = 10 + y * 78;
  return {
    left: `${Math.min(92, Math.max(8, left))}%`,
    top: `${Math.min(90, Math.max(6, top))}%`,
  };
}

export function getPoiCoordinate(poiId: string, fallbackIndex = 0): PoiCoordinate {
  if (POI_COORDINATES[poiId]) return POI_COORDINATES[poiId];
  const keys = Object.keys(POI_COORDINATES);
  return POI_COORDINATES[keys[fallbackIndex % keys.length]];
}
