import { POIMapPoint, poiMapPoints } from '../data/poiMapData';
import { PublicPOI } from './publicContent';
import { getPublicPOIListings } from './publicContentRepository';

const defaultCoordinates: Record<string, Pick<POIMapPoint, 'x' | 'y'>> = Object.fromEntries(
  poiMapPoints.map((point) => [point.id, { x: point.x, y: point.y }]),
);

const categoryFallbackCoordinates: Record<string, Pick<POIMapPoint, 'x' | 'y'>> = {
  Heritage: { x: 55, y: 35 },
  Religious: { x: 49, y: 51 },
  Beach: { x: 45, y: 91 },
  Wildlife: { x: 68, y: 82 },
  'Hill Country': { x: 56, y: 64 },
  Adventure: { x: 60, y: 68 },
  Nature: { x: 50, y: 70 },
  City: { x: 39, y: 78 },
  Shopping: { x: 39, y: 78 },
  Food: { x: 39, y: 78 },
};

export function toMapPoint(poi: PublicPOI): POIMapPoint {
  const coordinates = defaultCoordinates[poi.id] || categoryFallbackCoordinates[poi.category] || { x: 50, y: 55 };

  return {
    id: poi.id,
    name: poi.name,
    region: poi.region,
    category: poi.category,
    crowdLevel: poi.crowdLevel,
    x: coordinates.x,
    y: coordinates.y,
  };
}

export async function getPublicPOIMapPoints(): Promise<POIMapPoint[]> {
  const publicPois = await getPublicPOIListings();
  const mapped = publicPois.map(toMapPoint);
  return mapped.length ? mapped : poiMapPoints;
}
