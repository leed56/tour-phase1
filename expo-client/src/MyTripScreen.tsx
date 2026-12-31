import { TripDates, dayLabel } from './components/TripDates';
import { useAppSession } from './navigation/AppSessionContext';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState, useRef } from 'react';
import {
  Alert,
  ImageBackground,
  Linking,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getAuthenticatedCrowdUser } from './crowdFeedService';
import { trackEvent } from './analytics';
import { bookingAffiliateUrl, openBookingAffiliateUrl } from './ProductionConfig';
import {
  addStopToDay,
  buildSafeTripShareText,
  deleteTripFromCloud,
  enqueueTripMutation,
  fetchTripsFromCloud,
  flushTripQueue,
  isCloudFetchFresh,
  loadScopedTrips,
  mergeLocalAndRemoteTrips,
  moveStopBetweenDays,
  removeStopFromDay,
  reorderStopsInDay,
  saveScopedTrips,
  SUPPORTED_TRIP_REGIONS,
  syncTripToCloud,
  validateTripDates,
  wouldTrimPlannedStops,
  type MyTrip,
  type TripRegion,
} from './tripPlannerService';
import { RoyalButton } from './components/RoyalButton';
import { RoyalCard } from './components/RoyalCard';
import { RoyalScreenHeader } from './components/RoyalScreenHeader';
import { designTokens } from './theme/designTokens';
import { royalFonts } from './theme/royalFonts';
import { royalTheme } from './theme/royalTheme';

type MyTripScreenProps = {
  onBack?: () => void;
  onOpenMap?: (poiId?: string) => void;
  onRequestChauffeur?: (trip: MyTrip) => void;
};

export function MyTripScreen({ onBack, onOpenMap, onRequestChauffeur }: MyTripScreenProps) {
  const { language } = useAppSession();
  const scroll = useRef<ScrollView>(null);
  const localEpochRef = useRef(0);
  const authed = getAuthenticatedCrowdUser();
  const scopeId = authed?.uid || 'guest';
  const [trips, setTrips] = useState<MyTrip[]>([]);
  const [activeTripId, setActiveTripId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [editingTripId, setEditingTripId] = useState<string | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  // Create form state
  const [title, setTitle] = useState('');
  const [arrivalDate, setArrivalDate] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [travelers, setTravelers] = useState(2);
  const [startLocation, setStartLocation] = useState('Colombo');
  const [budget, setBudget] = useState<'premium' | 'luxury' | 'ultra-luxury'>('luxury');
  const [pace, setPace] = useState<'relaxed' | 'balanced' | 'active'>('balanced');
  const [selectedRegions, setSelectedRegions] = useState<TripRegion[]>(['Southern Coast', 'Hill Country']);
  const [familyFriendly, setFamilyFriendly] = useState(true);
  const [dietaryPref, setDietaryPref] = useState<'any' | 'halal' | 'vegetarian' | 'seafood'>('any');
  const [newStopTitle, setNewStopTitle] = useState('');
  const [newStopDay, setNewStopDay] = useState(1);

  const hydrate = useCallback(async () => {
    const startEpoch = localEpochRef.current;
    const local = await loadScopedTrips(scopeId);
    if (!isCloudFetchFresh(startEpoch, localEpochRef.current)) return;
    setTrips(local);
    if (local.length && !activeTripId) setActiveTripId(local[0].id);

    if (authed?.uid) {
      await flushTripQueue(authed.uid).catch(() => undefined);
      const remote = await fetchTripsFromCloud(authed.uid);
      // Stale-read guard: discard slow cloud response if user edited locally meanwhile.
      if (!isCloudFetchFresh(startEpoch, localEpochRef.current)) return;
      if (remote.length) {
        const { merged, conflictIds } = mergeLocalAndRemoteTrips(local, remote);
        setTrips(merged);
        await saveScopedTrips(scopeId, merged);
        if (conflictIds.length) {
          setSyncNotice('Updated from another device — review latest trip changes.');
        } else {
          setSyncNotice('Synced with your cloud account.');
        }
      }
    }
  }, [scopeId, authed?.uid, activeTripId]);

  useEffect(() => {
    setTrips([]);
    setActiveTripId(null);
    void hydrate();
  }, [scopeId]);

  const persistTrips = async (next: MyTrip[], changedTrip?: MyTrip) => {
    localEpochRef.current += 1;
    setTrips(next);
    await saveScopedTrips(scopeId, next);
    if (authed?.uid && changedTrip) {
      const synced = await syncTripToCloud(authed.uid, changedTrip);
      if (!synced) {
        await enqueueTripMutation(authed.uid, {
          type: 'upsert',
          tripId: changedTrip.id,
          trip: changedTrip,
          queuedAt: new Date().toISOString(),
        });
      }
      setSyncNotice(synced ? 'Saved & synced to cloud.' : 'Saved offline — queued to sync when online.');
    } else {
      setSyncNotice('Saved on device (sign in to sync across devices).');
    }
  };

  // Calendar dates are inclusive. Firestore allows up to 21 days per trip.
  const dateValidation = validateTripDates(arrivalDate, departureDate);
  const undated = dateValidation.ok ? dateValidation.undated : false;
  const duration = dateValidation.ok ? dateValidation.durationDays : 0;
  const removesStops = dateValidation.ok && wouldTrimPlannedStops(trips.find((t) => t.id === editingTripId), duration);
  const validDates = dateValidation.ok && !removesStops;
  const toggleForm = () => {
    setEditingTripId(null);
    setTitle(''); setStartLocation('Colombo'); setTravelers(2);
    setBudget('luxury'); setPace('balanced'); setFamilyFriendly(true); setDietaryPref('any');
    setSelectedRegions(['Southern Coast','Hill Country']);
    setArrivalDate(''); setDepartureDate('');
    setCreating(!creating);
    scroll.current?.scrollTo({y:0,animated:false});
  };

  const openEditTrip = (trip: MyTrip) => {
    setEditingTripId(trip.id);
    setTitle(trip.title);
    setArrivalDate(trip.arrivalDate || '');
    setDepartureDate(trip.departureDate || '');
    setTravelers(trip.travelers || 2);
    setStartLocation(trip.startLocation || 'Colombo');
    setBudget(trip.budget || 'luxury');
    setPace(trip.pace || 'balanced');
    setSelectedRegions((trip.regions.length ? trip.regions : ['Southern Coast']) as TripRegion[]);
    setFamilyFriendly(trip.familyFriendly);
    setDietaryPref(trip.dietaryPref || 'any');
    setCreating(true);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const handleCreateTrip = async () => {
    if (!dateValidation.ok || removesStops) return;
    const cleanTitle = title.trim() || `Sri Lanka Journey (${selectedRegions[0] || 'Classic'})`;
    const now = new Date().toISOString();
    const existing = editingTripId ? trips.find((t) => t.id === editingTripId) : null;
    const nextDays = existing
      ? Array.from({ length: dateValidation.durationDays }, (_, i) =>
          existing.days[i] || {
            day: i + 1,
            title: selectedRegions[i - 1] || `Day ${i + 1}`,
            stops: [],
          },
        )
      : Array.from({ length: dateValidation.durationDays }, (_, i) => ({
          day: i + 1,
          title: i === 0 ? 'Arrival in ' + (startLocation.trim() || 'Colombo') : selectedRegions[i - 1] || 'Open day',
          stops: [],
        }));

    const trip: MyTrip = {
      id: existing?.id || `trip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId: scopeId,
      schemaVersion: 2,
      title: cleanTitle.slice(0, 160),
      arrivalDate: dateValidation.arrivalDate,
      departureDate: dateValidation.departureDate,
      travelers,
      startLocation: startLocation.trim() || 'Colombo',
      budget,
      pace,
      interests: existing?.interests || [],
      regions: selectedRegions,
      familyFriendly,
      dietaryPref,
      days: nextDays,
      savedStays: existing?.savedStays || [],
      savedTours: existing?.savedTours || [],
      inquiryRefs: existing?.inquiryRefs || [],
      notes: existing?.notes,
      source: existing?.source || 'manual',
      syncState: 'local',
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    const next = existing
      ? trips.map((t) => (t.id === existing.id ? trip : t))
      : [trip, ...trips];
    await persistTrips(next, trip);
    trackEvent(existing ? 'trip_updated' : 'trip_created', { travelers, budget, regionsCount: selectedRegions.length });
    setActiveTripId(trip.id);
    setEditingTripId(null);
    setCreating(false);
    scroll.current?.scrollTo({ y: 0, animated: false });
    setTitle('');
  };

  const activeTrip = trips.find((t) => t.id === activeTripId) || trips[0] || null;

  useEffect(() => { setNewStopDay(1); setNewStopTitle(''); }, [activeTrip?.id]);

  const updateActiveTrip = async (updated: MyTrip) => {
    const next = trips.map((t) => (t.id === updated.id ? updated : t));
    await persistTrips(next, updated);
    trackEvent('trip_updated', { daysCount: updated.days.length });
  };

  const handleAddStop = async () => {
    if (!activeTrip || !newStopTitle.trim()) return;
    const updated = addStopToDay(activeTrip, newStopDay, {
      title: newStopTitle.trim(),
      location: activeTrip.regions[0] || 'Sri Lanka',
      estimatedDuration: '2–3 hrs (est.)',
    });
    await updateActiveTrip(updated);
    trackEvent('destination_added', { day: newStopDay });
    setNewStopTitle('');
  };

  const handleDeleteTrip = (trip: MyTrip) => {
    Alert.alert('Delete trip?', `Remove "${trip.title}" from your saved plans?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const next = trips.filter((t) => t.id !== trip.id);
          localEpochRef.current += 1;
          await saveScopedTrips(scopeId, next);
          if (authed?.uid) {
            const removed = await deleteTripFromCloud(authed.uid, trip.id);
            if (!removed) {
              await enqueueTripMutation(authed.uid, {
                type: 'delete',
                tripId: trip.id,
                queuedAt: new Date().toISOString(),
              });
            }
          }
          setTrips(next);
          setActiveTripId(next[0]?.id || null);
          trackEvent('trip_deleted');
        },
      },
    ]);
  };

  const handleShare = async (trip: MyTrip) => {
    const text = buildSafeTripShareText(trip);
    await Share.share({ title: trip.title, message: text });
    trackEvent('trip_shared');
  };

  const openDirections = (query: string) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${query} Sri Lanka`)}`;
    Linking.openURL(url).catch(() => undefined);
  };

  const openBookingPartner = (trip: MyTrip) => {
    const destination = trip.regions[0] || 'Sri Lanka';
    const url = bookingAffiliateUrl(destination, {
      checkIn: trip.arrivalDate,
      checkOut: trip.departureDate,
      guests: trip.travelers,
    });
    trackEvent('hotel_affiliate_click', { destination });
    Alert.alert(
      'Opening Booking.com',
      'You are leaving Ceylon Royal Travels for our partner Booking.com website to view availability and rates. No booking is made inside the app.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Continue', onPress: () => void openBookingAffiliateUrl(url) },
      ],
    );
  };

  const toggleRegion = (region: TripRegion) => {
    setSelectedRegions((prev) =>
      prev.includes(region) ? prev.filter((r) => r !== region) : [...prev, region],
    );
  };

  return (
    <View style={styles.screen}>
      <RoyalScreenHeader title="My Trip" onBack={onBack} />
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {syncNotice ? (
          <View style={styles.syncBar}>
            <Ionicons name={authed?.uid ? 'cloud-done-outline' : 'phone-portrait-outline'} size={14} color={designTokens.color.goldSoft} />
            <Text style={styles.syncText}>{syncNotice}</Text>
          </View>
        ) : null}

        {!activeTrip && !creating && (
          <ImageBackground source={require('../assets/home/ella.png')} imageStyle={{width:'100%',height:'100%'}} style={styles.cover}>
            <LinearGradient colors={['transparent','#031c19f5']} style={StyleSheet.absoluteFill}/>
            <Text style={styles.kicker}>SRI LANKA  /  TRIP PLANNER</Text>
            <Text style={styles.coverTitle}>Your Sri Lanka trip</Text>
            <Text style={styles.coverBody}>Choose your regions, make a plan for each day and keep your route handy offline.</Text>
          </ImageBackground>
        )}
        <Pressable accessibilityRole="button" onPress={toggleForm}
          style={[styles.topActions, !activeTrip && !creating && styles.start]}>
          <Ionicons name={creating?'close-outline':'add'} size={21} color={activeTrip || creating ? designTokens.color.gold : '#041c18'}/>
          <Text style={[styles.iconActionText,{fontSize:15,color: activeTrip || creating ? designTokens.color.gold : '#041c18'}]}>{creating ? 'Cancel' : 'New Trip'}</Text>
        </Pressable>

        {creating ? (
          <RoyalCard style={styles.card} contentStyle={styles.inner}>
            <Text style={styles.sectionTitle}>{editingTripId?'Edit trip':'Plan your trip'}</Text>
            <TextInput
              placeholder="Trip name (optional)"
              placeholderTextColor={designTokens.color.textSubtle}
              value={title}
              onChangeText={setTitle}
              style={styles.input}
            />
            <Text style={styles.label}>Travel dates · optional</Text>
            <TripDates start={arrivalDate} end={departureDate} onChange={(a,b)=>{setArrivalDate(a);setDepartureDate(b)}}/>
            {removesStops && <Text accessibilityRole="alert" style={styles.validation}>Move or remove stops on the later days before shortening this trip.</Text>}
            <Text accessibilityLiveRegion="polite" style={dateValidation.ok ? styles.meta : styles.validation}>
              {!dateValidation.ok
                ? dateValidation.error
                : undated
                  ? 'Leave both blank for a 3-day plan.'
                  : duration + (duration === 1 ? ' day' : ' days')}
            </Text>
            <Text style={styles.label}>Starting location</Text>
            <TextInput
              placeholder="Starting location (Colombo)"
              placeholderTextColor={designTokens.color.textSubtle}
              value={startLocation}
              onChangeText={setStartLocation}
              style={styles.input}
            />
            <Text style={styles.label}>Regions</Text>
            <View style={styles.chipWrap}>
              {SUPPORTED_TRIP_REGIONS.map((reg) => {
                const active = selectedRegions.includes(reg);
                return (
                  <Pressable
                    key={reg}
                    onPress={() => toggleRegion(reg)}
                    style={[styles.chip, active && styles.chipActive]}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{reg}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.label}>Travelers & Budget</Text>
            <View style={styles.chipWrap}>
              {[1, 2, 4, 6].map((n) => (
                <Pressable key={n} onPress={() => setTravelers(n)} style={[styles.chip, travelers === n && styles.chipActive]}>
                  <Text style={[styles.chipText, travelers === n && styles.chipTextActive]}>{n} pax</Text>
                </Pressable>
              ))}
              {(['premium', 'luxury', 'ultra-luxury'] as const).map((b) => (
                <Pressable key={b} onPress={() => setBudget(b)} style={[styles.chip, budget === b && styles.chipActive]}>
                  <Text style={[styles.chipText, budget === b && styles.chipTextActive]}>{b}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.label}>Pace & Preferences</Text>
            <View style={styles.chipWrap}>
              {(['relaxed', 'balanced', 'active'] as const).map((p) => (
                <Pressable key={p} onPress={() => setPace(p)} style={[styles.chip, pace === p && styles.chipActive]}>
                  <Text style={[styles.chipText, pace === p && styles.chipTextActive]}>{p}</Text>
                </Pressable>
              ))}
              <Pressable onPress={() => setFamilyFriendly((v) => !v)} style={[styles.chip, familyFriendly && styles.chipActive]}>
                <Text style={[styles.chipText, familyFriendly && styles.chipTextActive]}>Family</Text>
              </Pressable>
              {(['any', 'halal', 'vegetarian'] as const).map((d) => (
                <Pressable key={d} onPress={() => setDietaryPref(d)} style={[styles.chip, dietaryPref === d && styles.chipActive]}>
                  <Text style={[styles.chipText, dietaryPref === d && styles.chipTextActive]}>{d}</Text>
                </Pressable>
              ))}
            </View>
            <RoyalButton label={editingTripId?'Save changes':'Save Trip'} disabled={!validDates} icon="checkmark-circle-outline" onPress={handleCreateTrip} />
          </RoyalCard>
        ) : null}

        {!creating && trips.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tripTabs}>
            {trips.map((t) => (
              <Pressable
                key={t.id}
                onPress={() => setActiveTripId(t.id)}
                style={[styles.chip, activeTrip?.id === t.id && styles.chipActive]}
              >
                <Text style={[styles.chipText, activeTrip?.id === t.id && styles.chipTextActive]}>{t.title}</Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}

        {!creating && activeTrip ? (
          <View style={styles.tripBody}>
            <View style={styles.itinerary}>
              <ImageBackground source={require('../assets/home/mirissa.png')} style={styles.tripPhoto} imageStyle={{width:'100%',height:'100%'}}>
                <LinearGradient colors={['#021d1610','#021d16f5']} style={StyleSheet.absoluteFill}/>
              <Text style={styles.kicker}>{activeTrip.arrivalDate ? [activeTrip.arrivalDate, activeTrip.departureDate].map(d=>dayLabel(d || '',language)).filter(Boolean).join('  –  ') : 'YOUR TRIP'}</Text>
              <Text style={styles.tripTitle}>{activeTrip.title}</Text>
              <Text style={styles.meta}>
                {activeTrip.days.length} {activeTrip.days.length===1?'day':'days'} · {activeTrip.travelers} {activeTrip.travelers===1?'traveler':'travelers'} · From {activeTrip.startLocation}
              </Text>
              {activeTrip.regions.length ? (
                <Text style={styles.meta}>Regions: {activeTrip.regions.join(' · ')}</Text>
              ) : null}
              </ImageBackground>
              <View style={styles.actionRow}>
                <Pressable onPress={() => onOpenMap?.()} style={styles.iconAction} accessibilityLabel="View trip on map">
                  <Ionicons name="map-outline" size={16} color={designTokens.color.gold} />
                  <Text style={styles.iconActionText}>Map</Text>
                </Pressable>
                <Pressable onPress={() => openEditTrip(activeTrip)} style={styles.iconAction} accessibilityLabel="Edit trip">
                  <Ionicons name="create-outline" size={16} color={designTokens.color.gold} />
                  <Text style={styles.iconActionText}>Edit</Text>
                </Pressable>
                <Pressable onPress={() => openBookingPartner(activeTrip)} style={styles.iconAction} accessibilityLabel="Find stays on Booking.com">
                  <Ionicons name="bed-outline" size={16} color={designTokens.color.gold} />
                  <Text style={styles.iconActionText}>Stays</Text>
                </Pressable>
                <Pressable onPress={() => onRequestChauffeur?.(activeTrip)} style={styles.iconAction} accessibilityLabel="Request private chauffeur">
                  <Ionicons name="car-outline" size={16} color={designTokens.color.gold} />
                  <Text style={styles.iconActionText}>Chauffeur</Text>
                </Pressable>
                <Pressable onPress={() => void handleShare(activeTrip)} style={styles.iconAction} accessibilityLabel="Share trip without private info">
                  <Ionicons name="share-outline" size={16} color={designTokens.color.gold} />
                  <Text style={styles.iconActionText}>Share</Text>
                </Pressable>
                <Pressable onPress={() => handleDeleteTrip(activeTrip)} style={styles.iconAction} accessibilityLabel="Delete trip">
                  <Ionicons name="trash-outline" size={16} color={designTokens.color.danger} />
                  <Text style={[styles.iconActionText, { color: designTokens.color.danger }]}>Delete</Text>
                </Pressable>
              </View>
            </View>
            <Text style={styles.disclaimer}>Times and costs are estimates. Confirm bookings separately.</Text>
            <Text style={styles.tripTitle}>Day by day</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tripTabs}>
              {activeTrip.days.map(({day})=><Pressable accessibilityRole="button" accessibilityState={{selected:day===newStopDay}} key={day}
                style={[styles.chip,day===newStopDay && styles.chipActive]} onPress={()=>setNewStopDay(day)}>
                <Text style={day===newStopDay?styles.chipTextActive:styles.chipText}>Day {day}</Text>
              </Pressable>)}
            </ScrollView>
            <View style={styles.editor}>
              <Text style={styles.label}>Add a stop to Day {newStopDay}</Text>
              <View style={styles.row}>
                <TextInput
                  placeholder="Place or activity"
                  placeholderTextColor={designTokens.color.textSubtle}
                  value={newStopTitle}
                  onChangeText={setNewStopTitle}
                  style={[styles.input, { flex: 1 }]}
                />
                <Pressable accessibilityRole="button" accessibilityLabel="Add Stop" onPress={handleAddStop} disabled={!newStopTitle.trim()}
                  style={[styles.add,!newStopTitle.trim() && {opacity:.55}]}>
                  <Ionicons name="add" size={24} color="#031b15"/>
                </Pressable>
              </View>
            </View>

            {activeTrip.days.map((day) => (
              <View key={day.day} style={styles.dayRow}>
                <View style={styles.track}>
                  <View style={[styles.number,day.day===newStopDay && styles.chipActive]}><Text style={styles.chipTextActive}>{day.day}</Text></View>
                  {day.day<activeTrip.days.length && <View style={styles.rail}/>}
                </View>
                <View style={styles.dayBody}>
                <Text style={styles.kicker}>DAY {day.day}</Text>
                {activeTrip.arrivalDate && <Text style={styles.meta}>{dayLabel(activeTrip.arrivalDate,language,day.day-1)}</Text>}
                <Text style={styles.sectionTitle}>{day.title}</Text>
                {day.stops.length === 0 ? (
                  <Text style={styles.meta}>Open for plans</Text>
                ) : (
                  day.stops.map((stop, idx) => (
                    <View key={stop.id} style={styles.stopRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.stopTitle}>{stop.title}</Text>
                        <Text style={styles.meta}>
                          {stop.location}
                          {stop.estimatedDuration ? ` · ${stop.estimatedDuration}` : ''}
                        </Text>
                        {stop.notes ? <Text style={styles.stopNote}>{stop.notes}</Text> : null}
                      </View>
                      <View style={styles.stopBtns}>
                        {idx > 0 ? (
                          <Pressable onPress={() => void updateActiveTrip(reorderStopsInDay(activeTrip, day.day, idx, idx - 1))} style={styles.miniBtn} accessibilityLabel="Move up">
                            <Ionicons name="arrow-up" size={14} color={designTokens.color.gold} />
                          </Pressable>
                        ) : null}
                        {day.day < activeTrip.days.length ? (
                          <Pressable onPress={() => void updateActiveTrip(moveStopBetweenDays(activeTrip, day.day, stop.id, day.day + 1))} style={styles.miniBtn} accessibilityLabel="Move to next day">
                            <Ionicons name="arrow-forward" size={14} color={designTokens.color.gold} />
                          </Pressable>
                        ) : null}
                        <Pressable onPress={() => openDirections(stop.title)} style={styles.miniBtn} accessibilityLabel="Directions">
                          <Ionicons name="navigate-outline" size={14} color={designTokens.color.gold} />
                        </Pressable>
                        <Pressable onPress={() => void updateActiveTrip(removeStopFromDay(activeTrip, day.day, stop.id))} style={styles.miniBtn} accessibilityLabel="Remove stop">
                          <Ionicons name="close" size={14} color={designTokens.color.danger} />
                        </Pressable>
                      </View>
                    </View>
                  ))
                )}
                </View>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, width:'100%', maxWidth:680, alignSelf:'center', paddingHorizontal:16, paddingTop:10, backgroundColor: royalTheme.colors.background },
  content: { paddingVertical: 12, paddingBottom: 44, gap: 12 },
  syncBar: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, backgroundColor: designTokens.color.surfaceSubtle },
  syncText: { flex:1, color: designTokens.color.textMuted, fontSize: 12, fontFamily: royalFonts.ui },
  cover: {minHeight:350,borderRadius:24,overflow:'hidden',padding:22,justifyContent:'flex-end',gap:9},
  coverTitle: {fontFamily:royalFonts.display,fontSize:32,color:'#fffaf2'},
  coverBody: {fontFamily:royalFonts.ui,fontSize:15,color:'#fffaf2',lineHeight:22},
  topActions: {minHeight:46,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,alignSelf:'flex-end'},
  start: {backgroundColor:designTokens.color.gold,minHeight:54,borderRadius:28,alignSelf:'stretch',marginTop:8},
  card: {borderRadius:20},
  inner: {padding:16,gap:10},
  validation: {color:'#ffbba8',fontFamily:royalFonts.ui,fontSize:13},
  kicker: { color: designTokens.color.goldSoft, fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 1.4 },
  sectionTitle: { color: designTokens.color.textPrimary, fontSize: 18, fontFamily: royalFonts.uiSemiBold },
  tripTitle: { color: designTokens.color.textPrimary, fontSize: 22, fontFamily: royalFonts.display },
  meta: { color: designTokens.color.textMuted, fontSize: 13, lineHeight: 19, fontFamily: royalFonts.ui },
  disclaimer: { color: designTokens.color.textSubtle, fontSize: 12, lineHeight: 17, fontFamily: royalFonts.ui },
  label: { color: designTokens.color.goldSoft, fontSize: 12, fontFamily: royalFonts.uiBold, marginTop: 4 },
  input: {
    borderRadius: 12,
    minHeight: 48,
    borderWidth: 1,
    borderColor: designTokens.color.borderSubtle,
    backgroundColor: designTokens.color.surfaceElevated,
    color: designTokens.color.textPrimary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    fontFamily: royalFonts.ui,
  },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 44, justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: designTokens.color.borderSubtle,
    backgroundColor: designTokens.color.surfaceSubtle,
  },
  chipActive: { borderColor: designTokens.color.gold, backgroundColor: 'rgba(212, 175, 55, 0.16)' },
  chipText: { color: designTokens.color.textMuted, fontSize: 12, fontFamily: royalFonts.ui },
  chipTextActive: { color: designTokens.color.goldSoft, fontSize: 12, fontFamily: royalFonts.uiBold },
  tripTabs: { gap: 8, paddingVertical: 4 },
  tripBody: { gap: 12 },
  itinerary:{borderRadius:21,overflow:'hidden',backgroundColor:'#102f28'},
  tripPhoto:{minHeight:195,justifyContent:'flex-end',padding:18,gap:6},
  track:{alignItems:'center',width:38},
  number:{height:36,width:36,alignItems:'center',justifyContent:'center',borderRadius:18,borderWidth:1,borderColor:'#366256'},
  rail:{flex:1,width:1,backgroundColor:'#366256'},
  dayBody:{flex:1,gap:4,paddingBottom:22},
  dayRow:{flexDirection:'row',gap:14,marginBottom:-12},
  editor:{gap:10,padding:14,backgroundColor:'#102e27',borderRadius:18,marginBottom:8},
  add:{width:46,height:46,borderRadius:23,alignItems:'center',justifyContent:'center',backgroundColor:designTokens.color.gold},
  actionRow: { padding:12, flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  iconAction: { flexBasis:'29%',flexGrow:1,flexDirection:'column', alignItems: 'center', gap: 4, paddingHorizontal: 2, paddingVertical: 8, minHeight: 44, justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: designTokens.color.border },
  iconActionText: { textAlign:'center',color: designTokens.color.textPrimary, fontSize: 12, fontFamily: royalFonts.uiBold },
  dayToggle: { minHeight:48,justifyContent:"center", paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: designTokens.color.gold },
  stopRow: { alignItems: 'flex-start', gap: 8, paddingVertical: 8, borderTopWidth: 1, borderTopColor: designTokens.color.borderSubtle },
  stopTitle: { color: designTokens.color.textPrimary, fontSize: 14, fontFamily: royalFonts.uiBold },
  stopNote: { color: designTokens.color.textSubtle, fontSize: 12, marginTop: 2, fontFamily: royalFonts.ui },
  stopBtns: { flexDirection: 'row', gap: 4 },
  miniBtn: { padding: 15, borderRadius: 8, backgroundColor: designTokens.color.surfaceSubtle },
});
