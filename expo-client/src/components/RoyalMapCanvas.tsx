import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { MapPoiPin } from '../mapTypes';
import { projectPoiToMapPercent } from '../poiCoordinates';
import { royalFonts } from '../theme/royalFonts';
import { RoyalNativeMap } from './RoyalNativeMap';
import { cluster, type CanvasProps } from './mapClusters';

export type { MapPoiPin };
const illustration=require('../../assets/home/sri-lanka-map.png');
export function RoyalMapCanvas(props:CanvasProps) {
  const [box,setBox]=useState({width:350,height:370});
  if(Platform.OS!=='web')return <RoyalNativeMap {...props}/>;
  const {pois,activeId,onSelect,route=[]}=props;
  const side=Math.min(box.width,box.height);
  const point=(pin:MapPoiPin)=>{
    const p=projectPoiToMapPercent(pin.lat,pin.lng);
    return {pin,x:box.width/2+side*(parseFloat(p.left)/100-.5),y:box.height/2+side*(parseFloat(p.top)/100-.5)};
  };
  return <View style={s.frame} onLayout={e=>setBox(e.nativeEvent.layout)}>
    <Image source={illustration} style={{width:side,height:side}} resizeMode="contain"/>
    {route.slice(1).map((pin,i)=>{
      const a=point(route[i]),b=point(pin),distance=Math.hypot(a.x-b.x,a.y-b.y);
      return <View key={pin.id} pointerEvents="none" style={{position:'absolute',height:3,backgroundColor:'#ffda89',width:distance,
        left:(a.x+b.x-distance)/2,top:(a.y+b.y)/2-1.5,transform:[{rotate:Math.atan2(b.y-a.y,b.x-a.x)+'rad'}]}}/>;
    })}
    {cluster(pois.map(point)).map(({pin,x,y,members})=>{
      const selected=members.some(p=>p.id===activeId);
      const count=members.length;
      const first=members.find(p=>p.id===activeId) || pin;
      const position=route.findIndex(p=>p.id===first.id);
      return <Pressable key={pin.id} accessibilityRole="button" accessibilityLabel={count>1?count+' places near '+pin.name:pin.name}
        accessibilityState={{selected}} onPress={()=>onSelect(first,members)} style={[s.hit,{left:x-22,top:y-22}]}>
        <View style={[s.marker,selected && s.active]}>
          {count>1||position>=0?<Text style={[s.count,selected&&{color:'#03251e'}]}>{count>1?count:position+1}</Text>:
            <Ionicons size={17} name="location" color={selected?'#03251e':'#f1c575'}/>}
        </View>
      </Pressable>
    })}
  </View>;
}
const s=StyleSheet.create({
  frame:{height:395,alignItems:'center',justifyContent:'center',backgroundColor:'#020e10',borderRadius:22,overflow:'hidden'},
  hit:{width:44,height:44,position:'absolute',alignItems:'center',justifyContent:'center'},
  marker:{width:36,height:36,borderRadius:18,borderWidth:1.5,borderColor:'#efc77c',backgroundColor:'#09332b',alignItems:'center',justifyContent:'center'},
  active:{backgroundColor:'#f6c972',borderColor:'#fff6df',borderWidth:2},
  count:{fontSize:14,fontFamily:royalFonts.uiBold,color:'#fee3aa'},
});