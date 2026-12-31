import type { MapPoiPin } from '../mapTypes';

export type RoyalNativeMapProps = {
  pois: MapPoiPin[];
  route?: MapPoiPin[];
  activeId?: string | null;
  onSelect: (poi: MapPoiPin) => void;
};

/** TypeScript entry; Metro resolves `.native.tsx` / `.web.tsx` at build time. */
export function RoyalNativeMap(_props: RoyalNativeMapProps) {
  return null;
}
