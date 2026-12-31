import { Ionicons } from '@expo/vector-icons';
import { royalHaptics } from './royalHaptics';

import { useEffect, useMemo, useState } from 'react';
import { Alert, Image, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';


import { RoyalFilterChips } from './components/RoyalFilterChips';
import { RoyalMapCanvas, type MapPoiPin } from './components/RoyalMapCanvas';
import { RoyalScreenHeader } from './components/RoyalScreenHeader';
import { getAuthenticatedCrowdUser } from './crowdFeedService';
import { pois } from './PoiHotelVehicleData';
import { poiMatchesRegion } from './regionalToursData';
import { getLocalizedRegionOptions } from './extraI18n';
import { getSubscriptionStatus, type SubStatus } from './SubscriptionState';
import { SubscriptionPaywallScreen } from './SubscriptionPaywallScreen';
import { royalFonts } from './theme/royalFonts';
import { royalTheme } from './theme/royalTheme';
import {
  enqueueTripMutation,
  loadScopedTrips,
  mergeRouteStopsIntoTripDay,
  saveScopedTrips,
  syncTripToCloud,
  type MyTrip,
} from './tripPlannerService';
import { getVerifiedPoiCoverImage } from './VerifiedPoiImageRegistry';
import { createMapTranslator, formatProvinceLine, mapFilterOptions } from './mapI18n';
import { useAppSession } from './navigation/AppSessionContext';

type MapFilter = import('./mapI18n').MapFilter;

function matchesMapFilter(category: string, filter: MapFilter) {
  if (filter === 'all') return true;
  if (filter === 'beaches') return category === 'beach';
  if (filter === 'culture') return category === 'culture' || category === 'religious' || category === 'city';
  if (filter === 'nature') return category === 'nature' || category === 'adventure';
  if (filter === 'wildlife') return category === 'wildlife';
  return true;
}

type RoyalMapScreenProps = {
  onOpenPoi: (poiId: string) => void;
  highlightPoiId?: string | null;
};

function formatSavedRouteMessage(addedCount: number, skippedCount: number, dayNumber: number, fr: boolean): string {
  if (addedCount === 0) {
    if (fr) {
      if (skippedCount === 1) return `Cette étape est déjà présente dans le Jour ${dayNumber}.`;
      if (skippedCount === 2) return `Les deux étapes sont déjà dans le Jour ${dayNumber}.`;
      return `Les ${skippedCount} étapes sont déjà dans le Jour ${dayNumber}.`;
    }
    if (skippedCount === 1) return `This stop is already on Day ${dayNumber}.`;
    if (skippedCount === 2) return `Both stops are already on Day ${dayNumber}.`;
    return `All ${skippedCount} stops are already on Day ${dayNumber}.`;
  }
  const stopWord = fr ? (addedCount === 1 ? 'étape ajoutée' : 'étapes ajoutées') : (addedCount === 1 ? 'stop' : 'stops');
  const skipWord = fr
    ? (skippedCount === 1 ? '1 doublon ignoré' : `${skippedCount} doublons ignorés`)
    : (skippedCount === 1 ? '1 duplicate skipped' : `${skippedCount} duplicates skipped`);
  if (fr) {
    return `${addedCount} ${stopWord} au Jour ${dayNumber}${skippedCount ? ` (${skipWord})` : ''}.`;
  }
  return `Saved ${addedCount} ${stopWord} to Day ${dayNumber}${skippedCount ? ` (${skipWord})` : ''}.`;
}

export function RoyalMapScreen({ onOpenPoi, highlightPoiId }: RoyalMapScreenProps) {
  const { goBack, language, selectedRegion, setSelectedRegion } = useAppSession();
  const wide=useWindowDimensions().width>=730;
  const fr=language==='fr';
  const [group,setGroup]=useState<MapPoiPin[]>([]);
  const [route,setRoute]=useState<MapPoiPin[]>([]);
  const [routeError,setRouteError]=useState(false);
  const [savedTrips, setSavedTrips] = useState<MyTrip[]>([]);
  const [targetTripId, setTargetTripId] = useState<string | null>(null);
  const [targetDay, setTargetDay] = useState(1);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [savingRoute, setSavingRoute] = useState(false);
  const scopeId = getAuthenticatedCrowdUser()?.uid || 'guest';
  const tMap = createMapTranslator(language);
  const filters = mapFilterOptions(tMap);
  const [filter, setFilter] = useState<MapFilter>('all');
  const [activeId, setActiveId] = useState<string | null>(highlightPoiId ?? null);
  const [subStatus, setSubStatus] = useState<SubStatus>('free');
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => { getSubscriptionStatus().then(setSubStatus); }, []);
  useEffect(() => {
    let active = true;
    loadScopedTrips(scopeId)
      .then((list) => {
        if (!active) return;
        setSavedTrips(list);
        if (list.length) {
          setTargetTripId((prev) => (prev && list.some((t) => t.id === prev) ? prev : list[0].id));
        } else {
          setTargetTripId(null);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [scopeId]);
  useEffect(() => {
    if (highlightPoiId) setActiveId(highlightPoiId);
  }, [highlightPoiId]);

  const targetTrip = savedTrips.find((t) => t.id === targetTripId) || savedTrips[0] || null;
  useEffect(() => {
    if (!targetTrip) {
      setTargetDay(1);
      return;
    }
    setTargetDay((prev) => Math.min(Math.max(1, prev), Math.max(1, targetTrip.days.length)));
  }, [targetTrip]);

  const confirmRemoveFromRoute = (pin: MapPoiPin) => {
    const doRemove = () => {
      setRoute((prev) => prev.filter((v) => v.id !== pin.id));
      setSaveNotice(null);
    };
    const title = fr ? 'Retirer du trajet ?' : 'Remove from route?';
    const message = fr ? `Retirer « ${pin.name} » de l’aperçu ?` : `Remove "${pin.name}" from your route preview?`;
    if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.confirm === 'function') {
      if (window.confirm(`${title}\n\n${message}`)) doRemove();
      return;
    }
    Alert.alert(title, message, [
      { text: fr ? 'Annuler' : 'Cancel', style: 'cancel' },
      { text: fr ? 'Retirer' : 'Remove', style: 'destructive', onPress: doRemove },
    ]);
  };

  const handleSaveRouteToTripDay = async () => {
    if (!targetTrip || !route.length || savingRoute) return;
    setSavingRoute(true);
    setSaveNotice(null);
    try {
      const enriched = route.map((pin) => {
        const meta = pois.find((p) => p.id === pin.id);
        return {
          id: pin.id,
          name: pin.name,
          area: meta?.area || 'Sri Lanka',
          lat: pin.lat,
          lng: pin.lng,
        };
      });
      const { trip: updatedTrip, addedCount, skippedCount } = mergeRouteStopsIntoTripDay(
        targetTrip,
        targetDay,
        enriched,
      );
      if (addedCount === 0) {
        setSaveNotice(formatSavedRouteMessage(0, skippedCount, targetDay, fr));
        return;
      }
      const nextTrips = savedTrips.map((t) => (t.id === updatedTrip.id ? updatedTrip : t));
      setSavedTrips(nextTrips);
      await saveScopedTrips(scopeId, nextTrips);
      const authed = getAuthenticatedCrowdUser();
      if (authed?.uid) {
        const synced = await syncTripToCloud(authed.uid, updatedTrip);
        if (!synced) {
          await enqueueTripMutation(authed.uid, {
            type: 'upsert',
            tripId: updatedTrip.id,
            trip: updatedTrip,
            queuedAt: new Date().toISOString(),
          });
        }
      }
      setSaveNotice(formatSavedRouteMessage(addedCount, skippedCount, targetDay, fr));
    } finally {
      setSavingRoute(false);
    }
  };

  const pins = useMemo<MapPoiPin[]>(() => {
    return pois
      .filter((poi) => matchesMapFilter(poi.category, filter) && poiMatchesRegion(poi, selectedRegion))
      .map((poi) => {
        const verified = Boolean(getVerifiedPoiCoverImage(poi.id));
        const locked = Boolean(poi.isSecret && subStatus === 'free');
        return {
          id: poi.id,
          name: poi.name,
          lat: poi.lat,
          lng: poi.lng,
          verified,
          secret: poi.isSecret,
          locked,
        };
      });
  }, [filter, selectedRegion, subStatus]);

  const visible=pins.filter(pin=>!pin.locked);
  const activePoi = useMemo(() => {
    const visibleIds = new Set(visible.map((p) => p.id));
    const match = activeId && visibleIds.has(activeId) ? pois.find((poi) => poi.id === activeId) : null;
    if (!match) return visible[0] ? pois.find((poi) => poi.id === visible[0].id) ?? null : null;
    return match;
  }, [activeId, visible]);

  const activeCover = activePoi ? getVerifiedPoiCoverImage(activePoi.id) : null;
  const focused=visible.find(p=>p.id===activePoi?.id);
  const inRoute=route.some(p=>p.id===focused?.id);
  const select=(pin:MapPoiPin,neighbors:MapPoiPin[]=[])=>{
    royalHaptics.selection();
    setActiveId(pin.id);setGroup(neighbors);
  };
  const directions=async()=>{
    if(route.length<2)return;
    const point=(p:MapPoiPin)=>p.lat+','+p.lng;
    const via=route.slice(1,-1).map(point).join('|');
    setRouteError(false);
    try{
      await Linking.openURL('https://www.google.com/maps/dir/?api=1&origin='+point(route[0])+'&destination='+point(route[route.length-1])+(via?'&waypoints='+encodeURIComponent(via):''));
    }catch{setRouteError(true)}
  };

  if (showPaywall) {
    return (
      <SubscriptionPaywallScreen
        language={language}
        onSubscribe={() => { setSubStatus('royal'); setShowPaywall(false); }}
        onSkip={() => setShowPaywall(false)}
        onRestore={() => { setSubStatus('royal'); setShowPaywall(false); }}
      />
    );
  }

  return (
    <View style={styles.root}>
      <RoyalScreenHeader title={tMap('map.title')} onBack={goBack} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{gap:10,paddingBottom:36}}>
        <RoyalFilterChips options={filters} active={filter} onChange={id=>{setFilter(id);setGroup([])}}/>
        <RoyalFilterChips options={getLocalizedRegionOptions(language)} active={selectedRegion} onChange={id=>{setSelectedRegion(id);setGroup([])}}/>
        <View style={[styles.panels,wide && {flexDirection:'row'}]}>
          <View style={wide?{flex:1.12}:undefined}>
            <RoyalMapCanvas pois={visible} route={route} activeId={activePoi?.id} onSelect={select}/>
            <Text style={styles.help}>{visible.length} {fr?'lieux':'places'} · {Platform.OS==='web'?(fr?'Carte illustrée':'Illustrated map'):(fr?'Carte interactive':'Interactive map')} · {fr?'Touchez un groupe':'Tap a cluster'}</Text>
          </View>
          <View style={[{gap:12},wide && {flex:1}]}>
            {group.length>1 && <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{flexGrow:0}} contentContainerStyle={{gap:8}}>
              {group.map(pin=><Pressable key={pin.id} accessibilityRole="button" accessibilityState={{selected:pin.id===activePoi?.id}}
                onPress={()=>select(pin,group)} style={[styles.group,pin.id===activePoi?.id&&{borderColor:'#f1c575'}]}>
                <Text style={styles.text}>{pin.name}</Text>
              </Pressable>)}
            </ScrollView>}
            {activePoi && focused ? <View style={styles.panel}>
              <Pressable accessibilityRole="button" onPress={()=>onOpenPoi(activePoi.id)} style={styles.row}>
                <View style={styles.thumb}><Ionicons name="location-outline" size={23} color="#f1c575"/>
                  {activeCover && <Image source={activeCover.source} style={[StyleSheet.absoluteFill,{width:'100%',height:'100%'}]}/>}
                </View>
                <View style={{flex:1,gap:4}}><Text style={styles.kicker}>{activePoi.area.toUpperCase()}</Text>
                  <Text style={styles.title}>{activePoi.name}</Text></View>
                <Ionicons name="chevron-forward" size={19} color="#eed390"/>
              </Pressable>
              <Pressable accessibilityRole="button" disabled={!inRoute && route.length>=5}
                accessibilityState={{ disabled: !inRoute && route.length >= 5 }}
                onPress={()=>{
                  royalHaptics.light();
                  if (inRoute) confirmRemoveFromRoute(focused);
                  else { setRoute([...route,focused]); setSaveNotice(null); }
                  setRouteError(false);
                }}
                style={[styles.add, !inRoute && route.length >= 5 && { opacity: 0.5 }]}>
                <Ionicons name={inRoute?'remove':'add'} color="#122a21" size={18}/>
                <Text style={[styles.text,{color:'#122a21'}]}>{inRoute?(fr?'Retirer':'Remove from route'):route.length===5?(fr?'Maximum 5':'5-stop limit'):(fr?'Ajouter au trajet':'Add to route')}</Text>
              </Pressable>
            </View> : <Text style={styles.help}>{fr?'Essayez un autre filtre':'Try another filter for more places.'}</Text>}
            {route.length>0 && <View style={styles.panel}>
              <Text
                accessibilityLabel={
                  fr
                    ? `Mon trajet, ${route.length} étapes sur un maximum de 5 dans l’aperçu carte`
                    : `My route, ${route.length} of 5 maximum stops in map preview`
                }
                style={styles.title}
              >
                {fr ? 'Mon trajet' : 'My route'} · {route.length}/5
              </Text>
              {route.map((p,i)=><View style={styles.row} key={p.id}>
                <Text style={styles.kicker}>0{i+1}</Text>
                <Text style={[styles.text,{flex:1}]}>{p.name}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel={'Remove '+p.name} onPress={()=>confirmRemoveFromRoute(p)} style={styles.remove}>
                  <Ionicons name="close" size={18} color="#e9f0e6"/>
                </Pressable>
              </View>)}
              <Text style={styles.help}>{route.length<2?(fr?'Ajoutez une autre étape':'Choose another place to get directions.'):(fr?'Aperçu du trajet · à vol d’oiseau':'Straight-line preview · open Maps for roads.')}</Text>
              {targetTrip ? (
                <View style={{ gap: 8, paddingTop: 6, borderTopWidth: 1, borderTopColor: '#284a3e' }}>
                  <Text style={styles.kicker}>{fr ? 'ENREGISTRER DANS MON VOYAGE' : 'SAVE TO TRIP DAY'}</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                    {savedTrips.map((t) => {
                      const isSelected = t.id === targetTrip.id;
                      return (
                        <Pressable
                          key={t.id}
                          accessibilityRole="button"
                          accessibilityState={{ selected: isSelected }}
                          accessibilityLabel={isSelected ? `${t.title} (selected trip)` : t.title}
                          onPress={() => { setTargetTripId(t.id); setSaveNotice(null); }}
                          style={[
                            styles.group,
                            isSelected && { borderColor: '#f1c575', backgroundColor: 'rgba(241,197,117,0.16)' },
                          ]}
                        >
                          {isSelected ? <Ionicons name="checkmark-circle" size={14} color="#f1c575" /> : null}
                          <Text style={[styles.text, isSelected && { color: '#f1c575' }]}>{t.title}</Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                    {targetTrip.days.map((d) => (
                      <Pressable
                        key={d.day}
                        accessibilityRole="button"
                        accessibilityState={{ selected: d.day === targetDay }}
                        onPress={() => { setTargetDay(d.day); setSaveNotice(null); }}
                        style={[styles.group, d.day === targetDay && { borderColor: '#f1c575' }]}
                      >
                        <Text style={styles.text}>{fr ? `Jour ${d.day}` : `Day ${d.day}`}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: savingRoute }}
                    disabled={savingRoute}
                    onPress={() => void handleSaveRouteToTripDay()}
                    style={styles.add}
                  >
                    <Ionicons name="bookmark-outline" size={17} color="#122a21" />
                    <Text style={[styles.text, { color: '#122a21' }]}>
                      {savingRoute
                        ? (fr ? 'Enregistrement...' : 'Saving...')
                        : (fr ? `Enregistrer dans le Jour ${targetDay}` : `Save to Day ${targetDay}`)}
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <Text style={styles.help}>
                  {fr
                    ? 'Créez un voyage dans « Mon voyage » pour enregistrer cet itinéraire.'
                    : 'Create a trip in My Trip to save this ordered route to a day.'}
                </Text>
              )}
              {saveNotice ? <Text accessibilityLiveRegion="polite" style={[styles.help, { color: '#f1c575', marginTop: 0 }]}>{saveNotice}</Text> : null}
              {route.length>1 && <Pressable accessibilityRole="link" onPress={directions} style={styles.group}><Text style={styles.text}>Google Maps ↗</Text></Pressable>}
              {routeError && <Text style={styles.help}>Unable to open Maps.</Text>}
            </View>}
            {pins.length>visible.length && <Pressable accessibilityRole="button" style={styles.group} onPress={()=>setShowPaywall(true)}>
              <Ionicons name="lock-closed-outline" size={16} color="#eac374"/><Text style={styles.text}>{tMap('map.unlockRoyal')}</Text>
            </Pressable>}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles=StyleSheet.create({
  root:{flex:1,paddingHorizontal:16,paddingTop:12},
  panels:{gap:12},row:{flexDirection:'row',alignItems:'center',gap:12},
  panel:{backgroundColor:'#102e28',padding:14,borderRadius:20,gap:12},
  thumb:{width:76,height:74,backgroundColor:'#204b3d',borderRadius:14,overflow:'hidden',alignItems:'center',justifyContent:'center'},
  group:{flexDirection:'row',gap:8,minHeight:44,paddingHorizontal:14,borderRadius:22,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#406554'},
  add:{flexDirection:'row',minHeight:46,gap:7,alignItems:'center',justifyContent:'center',borderRadius:23,backgroundColor:royalTheme.colors.gold},
  text:{color:royalTheme.colors.text,fontFamily:royalFonts.uiSemiBold,fontSize:13,flexShrink:1},
  kicker:{color:royalTheme.colors.gold,fontFamily:royalFonts.uiBold,fontSize:11,letterSpacing:1},
  title:{color:royalTheme.colors.text,fontFamily:royalFonts.uiBold,fontSize:18},
  help:{color:royalTheme.colors.textMuted,fontFamily:royalFonts.ui,fontSize:12,lineHeight:18,marginTop:7},
  remove:{width:44,height:44,alignItems:'center',justifyContent:'center'},
});
