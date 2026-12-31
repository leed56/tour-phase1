import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { royalFonts as f } from '../theme/royalFonts';
import { royalTheme } from '../theme/royalTheme';
import { royalHaptics } from '../royalHaptics';
import { validateTripDates } from '../tripPlannerService';
import { useAppSession } from '../navigation/AppSessionContext';

const c = royalTheme.colors;
const iso = (date: Date) => date.toISOString().slice(0,10);
const parse = (day: string) => new Date(day + 'T00:00:00Z');
export function dayLabel(date: string, locale: string, offset = 0) {
  if (!date || !Number.isFinite(parse(date).getTime())) return '';
  const d = parse(date);
  d.setUTCDate(d.getUTCDate()+offset);
  return d.toLocaleDateString(locale,{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});
}
type Props = {start:string; end:string; onChange:(a:string,b:string)=>void};
export function TripDates({start,end,onChange}:Props) {
  const {language} = useAppSession();
  const fr = language==='fr';
  const [open,setOpen] = useState(false);
  const [manual,setManual] = useState(false);
  const [month,setMonth] = useState(new Date());
  const [a,setA]=useState('');
  const [b,setB]=useState('');
  const [selectEnd,setSelectEnd]=useState(false);
  const at = (offset:number, day=1) => new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth()+offset,day));
  const offset = (at(0).getUTCDay()+6)%7;
  const count = at(1,0).getUTCDate();
  const labels = fr ? ['Arrivée','Départ'] : ['Arrival','Departure'];
  const show = (last:boolean) => {
    setA(start); setB(end); setSelectEnd(last && !!start);
    const focus=parse((last && end) || start);
    setMonth(Number.isFinite(focus.getTime())?focus:new Date());
    setOpen(true);
  };
  const validation = validateTripDates(a,b);
  const select = (value:string)=>{
    royalHaptics.selection();
    if(!selectEnd || value<a) {setA(value);setB('');setSelectEnd(true);}
    else {setB(value);setSelectEnd(false);}
  };
  const fields = (values:string[],editing=false) => <View style={s.fields}>
    {values.map((date,i)=><Pressable key={i} accessibilityRole="button" accessibilityLabel={labels[i]+' '+date}
      onPress={()=>editing?setSelectEnd(i===1 && !!a):show(i===1)}
      style={[s.field,editing && Number(selectEnd)===i && s.selected]}>
      <View style={s.row}><Ionicons name="calendar-outline" color={c.gold} size={16}/><Text style={s.label}>{labels[i]}</Text></View>
      <Text style={s.value}>{dayLabel(date,language) || (fr?'Choisir':'Select date')}</Text>
    </Pressable>)}
  </View>;
  return <>
    {manual ? labels.map((label,i)=><TextInput key={label} accessibilityLabel={label}
      placeholder={label+' (YYYY-MM-DD)'} maxLength={10} placeholderTextColor={c.textMuted}
      value={i?end:start} onChangeText={v=>i?onChange(start,v):onChange(v,end)} style={[s.field,s.value,{flexBasis:"auto",minHeight:50}]}/>) : fields([start,end])}
    <Pressable accessibilityRole="button" onPress={()=>setManual(!manual)} style={s.toggle}>
      <Text style={s.link}>{manual?(fr?'Calendrier':'Use calendar'):(fr?'Saisir les dates':'Type dates instead')}</Text>
    </Pressable>
    <Modal visible={open} transparent animationType="fade" onRequestClose={()=>setOpen(false)}>
      <SafeAreaView style={s.shade}>
        <View style={s.modal}>
          <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
            <View style={s.between}>
              <Text style={s.heading}>{fr?'Dates du voyage':'Travel dates'}</Text>
              <Pressable accessibilityLabel="Cancel" accessibilityRole="button" style={s.nav} onPress={()=>setOpen(false)}><Ionicons name="close" size={22} color={c.text}/></Pressable>
            </View>
            {fields([a,b],true)}
            <View style={s.between}>
              <Pressable accessibilityRole="button" accessibilityLabel="Previous month" style={s.nav} onPress={()=>setMonth(at(-1))}><Ionicons name="chevron-back" size={20} color={c.gold}/></Pressable>
              <Text style={[s.value,{flexShrink:1}]}>{month.toLocaleDateString(language,{month:'long',year:'numeric',timeZone:'UTC'})}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Next month" style={s.nav} onPress={()=>setMonth(at(1))}><Ionicons name="chevron-forward" size={20} color={c.gold}/></Pressable>
            </View>
            <View style={s.grid}>
              {Array.from({length:7},(_,i)=><Text key={i} style={s.week}>{new Date(Date.UTC(2024,0,1+i)).toLocaleDateString(language,{weekday:'narrow',timeZone:'UTC'})}</Text>)}
              {Array.from({length:offset+count},(_,i)=>{
                const day=i-offset+1;
                if(day<1) return <View key={i} style={s.cell}/>;
                const stamp=iso(at(0,day));
                const selected=a===stamp || b===stamp;
                return <Pressable key={i} accessibilityRole="button" accessibilityState={{selected}} accessibilityLabel={stamp} onPress={()=>select(stamp)}
                  style={[s.cell,!!a && stamp>a && stamp<b && s.range,selected && s.point]}>
                  <Text style={[s.value,selected && {color:c.background}]}>{day}</Text>
                </Pressable>
              })}
            </View>
            <Text style={[s.label,{textAlign:'center'}]} accessibilityLiveRegion="polite">{selectEnd?(fr?'Choisissez la date de départ':'Choose a departure date'):!validation.ok?validation.error:validation.undated?(fr?'Choisissez votre arrivée':'Choose arrival · up to 21 days'):validation.durationDays+(fr?' jour':' day')+(validation.durationDays===1?'':'s')}</Text>
            <View style={s.between}>
              <Pressable accessibilityRole="button" onPress={()=>{setA('');setB('');setSelectEnd(false)}} style={s.toggle}><Text style={s.link}>{fr?'Effacer':'Clear'}</Text></Pressable>
              <Pressable accessibilityRole="button" disabled={!validation.ok} style={[s.apply,!validation.ok && {opacity:.45}]}
                onPress={()=>{onChange(a,b);setOpen(false)}}><Text style={[s.value,{color:c.background}]}>{fr?'Appliquer':'Apply dates'}</Text></Pressable>
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  </>;
}
const s=StyleSheet.create({
  shade:{flex:1,backgroundColor:'#00110ed9',justifyContent:'center',alignItems:'center',paddingHorizontal:8},
  modal:{width:'100%',maxWidth:460,maxHeight:'100%',backgroundColor:c.background,borderRadius:26,borderWidth:1,borderColor:c.borderStrong,overflow:'hidden'},
  pad:{paddingHorizontal:14,paddingVertical:16,gap:12},
  row:{flexDirection:'row',alignItems:'center',gap:5},
  between:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8},
  heading:{color:c.text,fontFamily:f.display,fontSize:24,flexShrink:1},
  fields:{flexDirection:'row',flexWrap:'wrap',gap:8},
  field:{flexGrow:1,flexBasis:112,minWidth:0,backgroundColor:'#092922',borderWidth:1,borderColor:c.border,borderRadius:14,padding:12,gap:7},
  selected:{borderColor:c.gold},
  label:{color:c.textMuted,fontFamily:f.ui,fontSize:13,flexShrink:1},
  value:{color:c.text,fontFamily:f.uiSemiBold,fontSize:14},
  link:{color:c.gold,fontFamily:f.uiSemiBold,fontSize:13},
  toggle:{alignSelf:'flex-start',minHeight:44,justifyContent:'center'},
  nav:{width:44,height:44,alignItems:'center',justifyContent:'center',borderRadius:22,backgroundColor:c.surface},
  grid:{flexDirection:'row',flexWrap:'wrap',rowGap:4},
  week:{width:'14.28%',textAlign:'center',color:c.textMuted,fontFamily:f.uiSemiBold,fontSize:13,paddingBottom:6},
  cell:{width:'14.28%',minHeight:44,alignItems:'center',justifyContent:'center'},
  range:{backgroundColor:'#204c40'},
  point:{backgroundColor:c.gold,borderRadius:22},
  apply:{paddingHorizontal:26,minHeight:48,justifyContent:'center',backgroundColor:c.gold,borderRadius:25},
});
