import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import type { MapPoiPin } from '../mapTypes';
import { projectPoiToMapPercent } from '../poiCoordinates';
import { royalTheme } from '../theme/royalTheme';
import { RoyalNativeMap } from './RoyalNativeMap';

export type { MapPoiPin };

type RoyalMapCanvasProps = {
  pois: MapPoiPin[];
  activeId?: string | null;
  onSelect: (poi: MapPoiPin) => void;
};

const sriLankaMap = require('../../assets/home/sri-lanka-map.png');

export function RoyalMapCanvas({ pois, activeId, onSelect }: RoyalMapCanvasProps) {
  if (Platform.OS !== 'web') {
    return <RoyalNativeMap pois={pois} activeId={activeId} onSelect={onSelect} />;
  }

  return (
    <View style={styles.frame}>
      <Image source={sriLankaMap} style={styles.mapImage} resizeMode="contain" />
      <LinearGradient colors={['rgba(0,18,15,0.04)', 'rgba(0,18,15,0.38)']} style={StyleSheet.absoluteFill} pointerEvents="none" />
      <View style={styles.orbitOne} pointerEvents="none" />
      <View style={styles.orbitTwo} pointerEvents="none" />

      {pois.map((poi) => {
        const pos = projectPoiToMapPercent(poi.lat, poi.lng);
        const active = poi.id === activeId;
        const locked = Boolean(poi.locked);

        return (
          <Pressable
            key={poi.id}
            onPress={() => onSelect(poi)}
            style={[styles.pinWrap, { left: pos.left, top: pos.top }]}
            hitSlop={8}
          >
            {active ? <View style={styles.pinPulse} /> : null}
            <View
              style={[
                styles.pin,
                active && styles.pinActive,
                poi.verified && styles.pinVerified,
                locked && styles.pinLocked,
              ]}
            >
              <Ionicons
                name={locked ? 'lock-closed' : 'location'}
                size={active ? 15 : 12}
                color={active ? '#080705' : locked ? royalTheme.colors.goldSoft : royalTheme.colors.gold}
              />
            </View>
          </Pressable>
        );
      })}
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
  mapImage: {
    width: '100%',
    height: '100%',
  },
  orbitOne: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1,
    borderColor: 'rgba(244,183,68,0.12)',
    top: '18%',
    left: '28%',
  },
  orbitTwo: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: 'rgba(244,183,68,0.08)',
    bottom: '12%',
    right: '18%',
  },
  pinWrap: {
    position: 'absolute',
    marginLeft: -14,
    marginTop: -14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinPulse: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(244,183,68,0.22)',
  },
  pin: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(244,183,68,0.45)',
    backgroundColor: 'rgba(0,18,15,0.82)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinActive: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: royalTheme.colors.gold,
    borderColor: '#ffd275',
  },
  pinVerified: {
    borderColor: royalTheme.colors.borderStrong,
  },
  pinLocked: {
    backgroundColor: 'rgba(0,18,15,0.92)',
    borderColor: 'rgba(244,183,68,0.35)',
  },
});
