import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { cluster, type CanvasProps } from './mapClusters';
import { royalMapDarkStyle, sriLankaMapRegion } from '../mapDarkStyle';
import { royalTheme } from '../theme/royalTheme';

export function RoyalNativeMap({pois,activeId,onSelect,route=[]}:CanvasProps) {
  const mapRef=useRef<MapView | null>(null);
  const [region,setRegion]=useState(sriLankaMapRegion);
  const [width,setWidth]=useState(345);
  const groups=cluster(pois.map(pin=>({
    pin,x:pin.lng*width/Math.max(.00001,region.longitudeDelta),
    y:pin.lat*395/Math.max(.00001,region.latitudeDelta),
  })));
  return (
    <View style={styles.frame} onLayout={event=>setWidth(event.nativeEvent.layout.width)}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={sriLankaMapRegion}
        onRegionChangeComplete={setRegion}
        customMapStyle={royalMapDarkStyle}
        showsCompass={false}
        showsPointsOfInterest={false}
        showsBuildings={false}
        toolbarEnabled={false}
      >
        {route.length>1 && <Polyline coordinates={route.map(p=>({latitude:p.lat,longitude:p.lng}))} strokeWidth={4} strokeColor="#e8a438"/>}
        {groups.map(({pin,members})=>{
          const active=members.some(p=>p.id===activeId);
          const target=members.find(p=>p.id===activeId)||pin;
          const n=route.findIndex(p=>p.id===target.id);
          const count=members.length;
          return <Marker key={pin.id+'-'+count+'-'+active+'-'+n} coordinate={{latitude:pin.lat,longitude:pin.lng}}
            accessibilityLabel={count>1?count+' places near '+pin.name:pin.name}
            onPress={()=>onSelect(target,members)}>
            <View style={[styles.pin,active && styles.pinActive]}>
              {count>1 || n>=0 ? <Text style={{fontWeight:'700',color:active?'#07251b':'#fcd990'}}>{count>1?count:n+1}</Text>
                : <Ionicons name="location" size={18} color={active?'#03251e':royalTheme.colors.gold}/>}
            </View>
          </Marker>;
        })}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    height: 395,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    backgroundColor: royalTheme.colors.surface,
    overflow: 'hidden',
    ...royalTheme.shadow,
  },
  pin: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
