import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import type { MapPoiPin } from '../mapTypes';
import { royalMapDarkStyle, sriLankaMapRegion } from '../mapDarkStyle';
import { royalTheme } from '../theme/royalTheme';

type RoyalNativeMapProps = {
  pois: MapPoiPin[];
  activeId?: string | null;
  onSelect: (poi: MapPoiPin) => void;
};

export function RoyalNativeMap({ pois, activeId, onSelect }: RoyalNativeMapProps) {
  const mapRef = useRef<MapView | null>(null);

  return (
    <View style={styles.frame}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={sriLankaMapRegion}
        customMapStyle={royalMapDarkStyle}
        showsCompass={false}
        showsPointsOfInterest={false}
        showsBuildings={false}
        toolbarEnabled={false}
      >
        {pois.map((poi) => {
          const active = poi.id === activeId;
          const locked = Boolean(poi.locked);
          return (
            <Marker
              key={poi.id}
              coordinate={{ latitude: poi.lat, longitude: poi.lng }}
              onPress={() => onSelect(poi)}
              tracksViewChanges={false}
            >
              <View style={[styles.pin, active && styles.pinActive, locked && styles.pinLocked]}>
                <Ionicons
                  name={locked ? 'lock-closed' : 'location'}
                  size={active ? 15 : 12}
                  color={active ? '#080705' : locked ? royalTheme.colors.goldSoft : royalTheme.colors.gold}
                />
              </View>
            </Marker>
          );
        })}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    height: 360,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    backgroundColor: royalTheme.colors.surface,
    overflow: 'hidden',
    ...royalTheme.shadow,
  },
  pin: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0,26,22,0.92)',
    borderWidth: 1,
    borderColor: royalTheme.colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinActive: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: royalTheme.colors.gold,
    borderColor: '#fff',
  },
  pinLocked: {
    opacity: 0.72,
  },
});
