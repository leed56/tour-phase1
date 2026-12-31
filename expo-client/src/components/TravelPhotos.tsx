import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';
import { royalFonts as f } from '../theme/royalFonts';

export const photos = {
  kandalama: require('../../assets/places/kandalama.jpg'),
  vil: require('../../assets/places/vil-uyana.jpg'),
  weligama: require('../../assets/places/weligama.jpg'),
  nallur: require('../../assets/places/nallur.jpg'),
  pasikuda: require('../../assets/places/pasikuda.jpg'),
};
export const propertyPhotos: Record<string,number> = {
  'hotel-01':photos.kandalama, 'hotel-02':photos.vil,
};
export const stayDetails: Record<string,{features:string[];url:string}> = {
  'hotel-01': {features:['Swimming pools','Lake views'],url:'https://www.heritancehotels.com/kandalama/facilities/swimming-pools/'},
  'hotel-02': {features:['Spa','Fitness center','Plunge pool'],url:'https://www.jetwinghotels.com/jetwing-vil-uyana/wellnesss/'},
};
const credits = [
  ['Nallur Kandasamy front entrance.jpg','Gane Kumaraswamy','by-sa/2.0'],
  ['Pasikuda beach.jpg','VINUKR86','by-sa/4.0'],
  ['Weligama Beach.jpg','Rikazr','by-sa/4.0'],
  ['Heritance Kandalama Exterior View.JPG','Adheesha88','by-sa/3.0'],
  ['Jetwing Vil Uyana.jpg','Rohan Kar','by/2.0'],
];
export function PhotoCredits(){
  const [open,setOpen]=useState(false);
  return <View style={s.wrap}>
    <Pressable accessibilityRole="button" accessibilityState={{expanded:open}} onPress={()=>setOpen(!open)} style={s.summary}>
      <Text style={s.label}>Photo credits {open?'−':'+'}</Text>
    </Pressable>
    {open && <>
      <Text style={s.label}>Wikimedia Commons photos, resized and cropped for the screen. Each photo keeps its original license.</Text>
      {credits.map(([file,author,license])=><View key={file} style={s.row}>
        <Text style={s.label}>{author}</Text>
        <Text accessibilityRole="link" onPress={()=>Linking.openURL('https://commons.wikimedia.org/wiki/File:'+file.replace(/ /g,'_'))} style={s.link}>{file}</Text>
        <Text accessibilityRole="link" onPress={()=>Linking.openURL('https://creativecommons.org/licenses/'+license+'/')} style={s.link}>CC {license.replace('/',' ').toUpperCase()}</Text>
      </View>)}
    </>}
  </View>
}
const s=StyleSheet.create({
  wrap:{paddingTop:12,gap:8},summary:{minHeight:44,alignItems:'center',justifyContent:'center'},
  label:{fontFamily:f.ui,color:'#bbd3ca',fontSize:12,lineHeight:18},link:{fontFamily:f.uiSemiBold,color:'#f1c575',fontSize:13,paddingVertical:6},
  row:{paddingVertical:6,borderBottomWidth:1,borderColor:'#28483e'}
});