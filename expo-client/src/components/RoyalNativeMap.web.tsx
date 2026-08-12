import type { MapPoiPin } from '../mapTypes';

type RoyalNativeMapProps = {
  pois: MapPoiPin[];
  activeId?: string | null;
  onSelect: (poi: MapPoiPin) => void;
};

/** Web uses the stylized map in RoyalMapCanvas — this stub keeps react-native-maps out of the web bundle. */
export function RoyalNativeMap(_props: RoyalNativeMapProps) {
  return null;
}
