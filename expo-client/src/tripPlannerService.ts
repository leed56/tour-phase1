import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  setDoc,
} from 'firebase/firestore';
import { getMobileFirebaseApp, hasMobileFirebaseConfig } from './mobileFirebaseApp';

export const TRIP_SCHEMA_VERSION = 2;
export const LEGACY_ITINERARIES_KEY = 'ceylon_royal_travels_saved_itineraries_v1';

export type TripRegion =
  | 'Southern Coast'
  | 'Northern Sri Lanka'
  | 'Eastern Coast'
  | 'Hill Country'
  | 'Cultural Triangle'
  | 'West Coast & Colombo';

export const SUPPORTED_TRIP_REGIONS: TripRegion[] = [
  'Southern Coast',
  'Hill Country',
  'Cultural Triangle',
  'Eastern Coast',
  'Northern Sri Lanka',
  'West Coast & Colombo',
];

export type TripStop = {
  id: string;
  title: string;
  location: string;
  region?: TripRegion | string;
  poiId?: string;
  estimatedDuration?: string; // explicitly labeled estimate
  driveTimeEstimate?: string; // explicitly labeled estimate
  notes?: string;
  lat?: number;
  lng?: number;
};

export type TripDay = {
  day: number;
  title: string;
  stops: TripStop[];
  notes?: string;
};

export type TripSavedStay = {
  id: string;
  name: string;
  area: string;
  bookingUrl?: string; // Partner Booking.com AID 962717 link
};

export type TripInquiryRef = {
  referenceNumber: string;
  category: 'vehicle' | 'tour' | 'hotel';
  title: string;
  status: 'new' | 'reviewing' | 'quoted' | 'confirmed' | 'closed';
  createdAt: string;
};

export type MyTrip = {
  id: string;
  userId: string; // 'guest' when local-only, or Firebase Auth UID when signed in
  schemaVersion: number;
  title: string;
  arrivalDate?: string;
  departureDate?: string;
  travelers: number;
  startLocation: string;
  budget: 'premium' | 'luxury' | 'ultra-luxury';
  pace: 'relaxed' | 'balanced' | 'active';
  interests: string[];
  regions: string[];
  familyFriendly: boolean;
  accessibilityNotes?: string;
  dietaryPref?: 'any' | 'halal' | 'vegetarian' | 'seafood';
  coverKey?: string;
  days: TripDay[];
  savedStays: TripSavedStay[];
  savedTours: string[];
  inquiryRefs: TripInquiryRef[];
  notes?: string;
  source: 'gemini' | 'curated_fallback' | 'local' | 'manual';
  syncState: 'local' | 'synced' | 'conflict';
  createdAt: string;
  updatedAt: string;
};

export function tripStorageKeyForScope(scopeId: string | null | undefined): string {
  const safe = (scopeId || 'guest').replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 128) || 'guest';
  return `crt_trips_v2_${safe}`;
}

export function tripQueueKeyForScope(scopeId: string | null | undefined): string {
  const safe = (scopeId || 'guest').replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 128) || 'guest';
  return `crt_trip_queue_v1_${safe}`;
}

export type TripDateValidationResult =
  | { ok: true; undated: boolean; durationDays: number; arrivalDate?: string; departureDate?: string }
  | { ok: false; code: 'PARTIAL' | 'INVALID_FORMAT' | 'REVERSED' | 'TOO_LONG'; error: string };

/**
 * Validates inclusive calendar trip dates (YYYY-MM-DD):
 * - Both blank => valid 3-day undated default
 * - Only one filled => invalid (PARTIAL)
 * - Bad calendar date (e.g. 2027-02-29) => invalid (INVALID_FORMAT)
 * - Departure before arrival => invalid (REVERSED)
 * - Duration > 21 inclusive days => invalid (TOO_LONG)
 * - Leap-day 2028-02-29 => valid
 */
export function validateTripDates(arrivalRaw: string, departureRaw: string): TripDateValidationResult {
  const arrival = (arrivalRaw || '').trim();
  const departure = (departureRaw || '').trim();
  if (!arrival && !departure) {
    return { ok: true, undated: true, durationDays: 3 };
  }
  if (!arrival || !departure) {
    return { ok: false, code: 'PARTIAL', error: 'Enter both arrival and departure dates, or leave both blank for a 3-day plan.' };
  }
  const parseExact = (v: string): number => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return NaN;
    const d = new Date(`${v}T00:00:00Z`);
    return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === v ? d.getTime() : NaN;
  };
  const aMs = parseExact(arrival);
  const dMs = parseExact(departure);
  if (!Number.isFinite(aMs) || !Number.isFinite(dMs)) {
    return { ok: false, code: 'INVALID_FORMAT', error: 'Use valid calendar dates in YYYY-MM-DD format.' };
  }
  const days = 1 + Math.round((dMs - aMs) / 86_400_000);
  if (days < 1) {
    return { ok: false, code: 'REVERSED', error: 'Departure date must be on or after the arrival date.' };
  }
  if (days > 21) {
    return { ok: false, code: 'TOO_LONG', error: 'Trips can be up to 21 inclusive days.' };
  }
  return { ok: true, undated: false, durationDays: days, arrivalDate: arrival, departureDate: departure };
}

export type TripQueuedMutation =
  | { type: 'upsert'; tripId: string; trip: MyTrip; queuedAt: string }
  | { type: 'delete'; tripId: string; queuedAt: string };

export async function loadTripQueue(scopeId: string | null | undefined): Promise<TripQueuedMutation[]> {
  try {
    const raw = await AsyncStorage.getItem(tripQueueKeyForScope(scopeId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function enqueueTripMutation(
  scopeId: string | null | undefined,
  mutation: TripQueuedMutation,
): Promise<void> {
  const queue = await loadTripQueue(scopeId);
  // Deduplicate by tripId so latest intent wins (e.g. upsert followed by delete -> only delete remains).
  const filtered = queue.filter((m) => m.tripId !== mutation.tripId);
  await AsyncStorage.setItem(tripQueueKeyForScope(scopeId), JSON.stringify([...filtered, mutation]));
}

export async function flushTripQueue(
  uid: string,
  writers?: {
    upsert: (uid: string, trip: MyTrip) => Promise<boolean>;
    remove: (uid: string, tripId: string) => Promise<boolean>;
  },
): Promise<{ flushed: number; remaining: number }> {
  if (!uid || uid === 'guest') return { flushed: 0, remaining: 0 };
  const queue = await loadTripQueue(uid);
  if (!queue.length) return { flushed: 0, remaining: 0 };

  const upsertFn = writers?.upsert ?? syncTripToCloud;
  const removeFn =
    writers?.remove ??
    (async (u: string, id: string) => {
      return deleteTripFromCloud(u, id);
    });

  const failed: TripQueuedMutation[] = [];
  let flushed = 0;
  for (const item of queue) {
    const ok = item.type === 'upsert' ? await upsertFn(uid, item.trip) : await removeFn(uid, item.tripId);
    if (ok) flushed += 1;
    else failed.push(item);
  }
  await AsyncStorage.setItem(tripQueueKeyForScope(uid), JSON.stringify(failed));
  return { flushed, remaining: failed.length };
}

/**
 * Stale-read guard: returns true ONLY when a cloud fetch started at `fetchEpoch`
 * is still current against `latestLocalEpoch`. Prevents slow cloud responses from
 * overwriting newer local edits made while the fetch was in flight.
 */
export function isCloudFetchFresh(fetchEpoch: number, latestLocalEpoch: number): boolean {
  return fetchEpoch === latestLocalEpoch;
}

function makeId(prefix = 'trip') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeLegacyItineraryToTrip(legacy: any, scopeId: string): MyTrip {
  const now = new Date().toISOString();
  const rawDays = Array.isArray(legacy?.days) ? legacy.days : [];
  const days: TripDay[] = rawDays.map((d: any, idx: number) => {
    const stops: TripStop[] = [];
    if (d?.morning) stops.push({ id: makeId('stop'), title: String(d.title || `Day ${idx + 1} Morning`), location: 'Sri Lanka', notes: String(d.morning), estimatedDuration: '2–3 hrs (est.)' });
    if (d?.afternoon) stops.push({ id: makeId('stop'), title: `Day ${idx + 1} Afternoon`, location: 'Sri Lanka', notes: String(d.afternoon), estimatedDuration: '2–3 hrs (est.)' });
    return {
      day: Number(d?.day) || idx + 1,
      title: String(d?.title || `Day ${idx + 1}`),
      stops,
      notes: d?.evening ? String(d.evening) : '',
    };
  });
  const savedStays: TripSavedStay[] = rawDays
    .map((d: any) => (typeof d?.hotelSuggestion === 'string' && d.hotelSuggestion.trim() ? d.hotelSuggestion.trim() : null))
    .filter((v: string | null): v is string => Boolean(v))
    .slice(0, 4)
    .map((name: string, i: number) => ({ id: `stay-mig-${i}`, name, area: 'Sri Lanka' }));

  return {
    id: typeof legacy?.id === 'string' && /^[A-Za-z0-9_-]{3,128}$/.test(legacy.id) ? legacy.id : makeId('trip'),
    userId: scopeId,
    schemaVersion: TRIP_SCHEMA_VERSION,
    title: String(legacy?.title || 'Saved Sri Lanka Trip').slice(0, 160),
    travelers: 2,
    startLocation: 'Colombo',
    budget: 'luxury',
    pace: 'balanced',
    interests: [],
    regions: [],
    familyFriendly: true,
    days: days.length ? days : [{ day: 1, title: 'Day 1', stops: [] }],
    savedStays,
    savedTours: [],
    inquiryRefs: [],
    notes: typeof legacy?.summary === 'string' ? legacy.summary.slice(0, 2000) : '',
    source: legacy?.source === 'gemini' ? 'gemini' : legacy?.source === 'fallback' ? 'curated_fallback' : 'local',
    syncState: 'local',
    createdAt: typeof legacy?.createdAt === 'string' ? legacy.createdAt : now,
    updatedAt: typeof legacy?.createdAt === 'string' ? legacy.createdAt : now,
  };
}

export function stripUndefinedDeep<T>(value: T): T {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.filter((item) => item !== undefined).map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (typeof value === 'object' && Object.prototype.toString.call(value) === '[object Object]') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue;
      out[k] = stripUndefinedDeep(v);
    }
    return out as T;
  }
  return value;
}

export function convertGeneratedItineraryToTrip(input: {
  itinerary: {
    title?: string;
    summary?: string;
    days?: Array<{
      day?: number;
      title?: string;
      morning?: string;
      afternoon?: string;
      evening?: string;
      hotelSuggestion?: string;
      chauffeurNote?: string;
    }>;
    suggestedPois?: string[];
  };
  scopeId: string;
  travelers?: number;
  startLocation?: string;
  budget?: 'premium' | 'luxury' | 'ultra-luxury';
  regions?: string[];
  source: 'gemini' | 'curated_fallback' | 'local' | 'manual';
  arrivalDate?: string;
  departureDate?: string;
}): MyTrip {
  const now = new Date().toISOString();
  const rawDays = Array.isArray(input.itinerary?.days) ? input.itinerary.days : [];
  const days: TripDay[] = rawDays.map((d, idx) => {
    const stops: TripStop[] = [];
    if (d?.morning) {
      stops.push({ id: makeId('stop'), title: d.title || `Day ${idx + 1} Morning`, location: 'Sri Lanka', notes: d.morning, estimatedDuration: '2–3 hrs (est.)' });
    }
    if (d?.afternoon) {
      stops.push({ id: makeId('stop'), title: `Day ${idx + 1} Afternoon`, location: 'Sri Lanka', notes: d.afternoon, estimatedDuration: '2–3 hrs (est.)' });
    }
    if (d?.evening) {
      stops.push({ id: makeId('stop'), title: `Day ${idx + 1} Evening`, location: 'Sri Lanka', notes: d.evening, estimatedDuration: '1–2 hrs (est.)' });
    }
    return {
      day: Number(d?.day) || idx + 1,
      title: String(d?.title || `Day ${idx + 1}`),
      stops,
      notes: d?.chauffeurNote ? String(d.chauffeurNote) : '',
    };
  });

  const savedStays: TripSavedStay[] = Array.from(
    new Set(
      rawDays
        .map((d) => (typeof d?.hotelSuggestion === 'string' && d.hotelSuggestion.trim() ? d.hotelSuggestion.trim() : null))
        .filter((v): v is string => Boolean(v)),
    ),
  )
    .slice(0, 6)
    .map((name, i) => ({ id: `stay-${i + 1}`, name, area: 'Sri Lanka' }));

  const trip: MyTrip = {
    id: makeId('trip'),
    userId: input.scopeId || 'guest',
    schemaVersion: TRIP_SCHEMA_VERSION,
    title: String(input.itinerary?.title || 'AI Sri Lanka Trip').slice(0, 160),
    travelers: input.travelers || 2,
    startLocation: input.startLocation || 'Colombo',
    budget: input.budget || 'luxury',
    pace: 'balanced',
    interests: [],
    regions: input.regions || [],
    familyFriendly: true,
    days: days.length ? days : [{ day: 1, title: 'Day 1', stops: [] }],
    savedStays,
    savedTours: [],
    inquiryRefs: [],
    notes: typeof input.itinerary?.summary === 'string' ? input.itinerary.summary.slice(0, 2000) : '',
    source: input.source,
    syncState: 'local',
    createdAt: now,
    updatedAt: now,
  };
  if (input.arrivalDate) trip.arrivalDate = input.arrivalDate;
  if (input.departureDate) trip.departureDate = input.departureDate;
  return stripUndefinedDeep(trip);
}

export async function loadScopedTrips(scopeId: string | null | undefined): Promise<MyTrip[]> {
  const effectiveScope = scopeId || 'guest';
  const key = tripStorageKeyForScope(effectiveScope);
  try {
    const raw = await AsyncStorage.getItem(key);
    let trips: MyTrip[] = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(trips)) trips = [];

    // ONLY migrate the legacy global key into the `guest` scope (NEVER into an arbitrary signed-in account),
    // and delete the legacy key immediately so a subsequent account on the same device can never inherit it.
    if (effectiveScope === 'guest') {
      const legacyRaw = await AsyncStorage.getItem(LEGACY_ITINERARIES_KEY);
      if (legacyRaw) {
        const legacyItems = JSON.parse(legacyRaw);
        if (Array.isArray(legacyItems) && legacyItems.length > 0) {
          const existingIds = new Set(trips.map((t) => t.id));
          const migrated = legacyItems
            .map((item) => normalizeLegacyItineraryToTrip(item, 'guest'))
            .filter((t) => !existingIds.has(t.id));
          if (migrated.length) {
            trips = [...trips, ...migrated];
            await AsyncStorage.setItem(key, JSON.stringify(trips));
          }
        }
        await AsyncStorage.removeItem(LEGACY_ITINERARIES_KEY);
      }
    }

    return trips.filter((t) => t.userId === effectiveScope);
  } catch (error) {
    console.warn('Failed to load scoped trips', error);
    return [];
  }
}

export async function saveScopedTrips(scopeId: string | null | undefined, trips: MyTrip[]): Promise<void> {
  const effectiveScope = scopeId || 'guest';
  const key = tripStorageKeyForScope(effectiveScope);
  const ownedOnly = trips.map((t) => ({ ...t, userId: effectiveScope })).slice(0, 25);
  await AsyncStorage.setItem(key, JSON.stringify(ownedOnly));
}

/**
 * Safely migrates guest-created trips into an authenticated Firebase UID scope
 * on sign-in or account link, then clears guest trips so another account on the
 * same device never inherits them.
 */
export async function migrateGuestTripsToUser(uid: string): Promise<number> {
  if (!uid || uid === 'guest') return 0;
  const guestKey = tripStorageKeyForScope('guest');
  const guestRaw = await AsyncStorage.getItem(guestKey);
  if (!guestRaw) return 0;
  const guestTrips: MyTrip[] = JSON.parse(guestRaw);
  if (!Array.isArray(guestTrips) || guestTrips.length === 0) return 0;

  const userTrips = await loadScopedTrips(uid);
  const existingIds = new Set(userTrips.map((t) => t.id));
  const merged = [
    ...userTrips,
    ...guestTrips
      .filter((t) => !existingIds.has(t.id))
      .map((t) => ({ ...t, userId: uid, syncState: 'local' as const, updatedAt: new Date().toISOString() })),
  ];
  await saveScopedTrips(uid, merged);
  await AsyncStorage.removeItem(guestKey);
  return merged.length - userTrips.length;
}

export function reorderStopsInDay(trip: MyTrip, dayNumber: number, fromIndex: number, toIndex: number): MyTrip {
  const days = trip.days.map((d) => {
    if (d.day !== dayNumber) return d;
    if (fromIndex < 0 || toIndex < 0 || fromIndex >= d.stops.length || toIndex >= d.stops.length) return d;
    const next = [...d.stops];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    return { ...d, stops: next };
  });
  return { ...trip, days, updatedAt: new Date().toISOString(), syncState: 'local' };
}

export function moveStopBetweenDays(trip: MyTrip, fromDay: number, stopId: string, toDay: number): MyTrip {
  if (fromDay === toDay) return trip;
  let moved: TripStop | null = null;
  const withoutStop = trip.days.map((d) => {
    if (d.day !== fromDay) return d;
    const idx = d.stops.findIndex((s) => s.id === stopId);
    if (idx < 0) return d;
    moved = d.stops[idx];
    return { ...d, stops: d.stops.filter((s) => s.id !== stopId) };
  });
  if (!moved) return trip;
  const days = withoutStop.map((d) => (d.day === toDay ? { ...d, stops: [...d.stops, moved!] } : d));
  return { ...trip, days, updatedAt: new Date().toISOString(), syncState: 'local' };
}

export function addStopToDay(trip: MyTrip, dayNumber: number, stop: Omit<TripStop, 'id'>): MyTrip {
  const newStop: TripStop = { ...stop, id: makeId('stop') };
  const hasDay = trip.days.some((d) => d.day === dayNumber);
  const days = hasDay
    ? trip.days.map((d) => (d.day === dayNumber ? { ...d, stops: [...d.stops, newStop] } : d))
    : [...trip.days, { day: dayNumber, title: `Day ${dayNumber}`, stops: [newStop] }].sort((a, b) => a.day - b.day);
  return { ...trip, days, updatedAt: new Date().toISOString(), syncState: 'local' };
}

export function removeStopFromDay(trip: MyTrip, dayNumber: number, stopId: string): MyTrip {
  const days = trip.days.map((d) =>
    d.day === dayNumber ? { ...d, stops: d.stops.filter((s) => s.id !== stopId) } : d,
  );
  return { ...trip, days, updatedAt: new Date().toISOString(), syncState: 'local' };
}

/**
 * Returns true if shortening a trip to `newDurationDays` would remove any day
 * that already contains planned stops. Prevents silent stop deletion on edit.
 */
export function wouldTrimPlannedStops(trip: Pick<MyTrip, 'days'> | null | undefined, newDurationDays: number): boolean {
  if (!trip || !Array.isArray(trip.days)) return false;
  return trip.days.slice(newDurationDays).some((d) => Array.isArray(d.stops) && d.stops.length > 0);
}

/**
 * Appends an ordered route from the map into the chosen trip day:
 * - Preserves exact route order
 * - Skips duplicates (matching by `poiId` or case-insensitive `title`)
 * - Retains ALL existing stops on longer saved days (never capped to the 5-stop map preview limit)
 */
export function mergeRouteStopsIntoTripDay(
  trip: MyTrip,
  dayNumber: number,
  routePins: Array<{ id: string; name: string; area?: string; lat?: number; lng?: number }>,
): { trip: MyTrip; addedCount: number; skippedCount: number } {
  const existingDay = trip.days.find((d) => d.day === dayNumber);
  const existingStops = existingDay ? existingDay.stops : [];
  const seenPoiIds = new Set(existingStops.map((s) => s.poiId).filter((v): v is string => Boolean(v)));
  const seenTitles = new Set(existingStops.map((s) => s.title.trim().toLowerCase()));

  const toAdd: TripStop[] = [];
  let skippedCount = 0;

  for (const pin of routePins) {
    const cleanTitle = (pin.name || '').trim();
    if (!cleanTitle) continue;
    const titleKey = cleanTitle.toLowerCase();
    if ((pin.id && seenPoiIds.has(pin.id)) || seenTitles.has(titleKey)) {
      skippedCount += 1;
      continue;
    }
    if (pin.id) seenPoiIds.add(pin.id);
    seenTitles.add(titleKey);
    toAdd.push({
      id: makeId('stop'),
      poiId: pin.id,
      title: cleanTitle,
      location: pin.area || 'Sri Lanka',
      lat: pin.lat,
      lng: pin.lng,
      estimatedDuration: '1–2 hrs (est.)',
    });
  }

  if (toAdd.length === 0) {
    return { trip, addedCount: 0, skippedCount };
  }

  const nextDays = existingDay
    ? trip.days.map((d) => (d.day === dayNumber ? { ...d, stops: [...d.stops, ...toAdd] } : d))
    : [...trip.days, { day: dayNumber, title: `Day ${dayNumber}`, stops: toAdd }].sort((a, b) => a.day - b.day);

  return {
    trip: { ...trip, days: nextDays, updatedAt: new Date().toISOString(), syncState: 'local' },
    addedCount: toAdd.length,
    skippedCount,
  };
}

/**
 * Last-write-wins merge with explicit conflict detection when remote updated
 * more recently than local edits.
 */
export function mergeLocalAndRemoteTrips(local: MyTrip[], remote: MyTrip[]): {
  merged: MyTrip[];
  conflictIds: string[];
} {
  const map = new Map<string, MyTrip>();
  const conflictIds: string[] = [];

  for (const l of local) map.set(l.id, l);
  for (const r of remote) {
    const existing = map.get(r.id);
    if (!existing) {
      map.set(r.id, { ...r, syncState: 'synced' });
      continue;
    }
    const localTs = Date.parse(existing.updatedAt || '') || 0;
    const remoteTs = Date.parse(r.updatedAt || '') || 0;
    if (existing.syncState === 'local' && remoteTs > localTs) {
      conflictIds.push(r.id);
      map.set(r.id, { ...r, syncState: 'conflict' });
    } else if (remoteTs >= localTs) {
      map.set(r.id, { ...r, syncState: 'synced' });
    }
  }
  const merged = Array.from(map.values()).sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  return { merged, conflictIds };
}

export async function syncTripToCloud(uid: string, trip: MyTrip): Promise<boolean> {
  if (!hasMobileFirebaseConfig() || !uid || uid === 'guest') return false;
  try {
    const db = getFirestore(getMobileFirebaseApp());
    const ref = doc(db, 'user_trips', uid, 'trips', trip.id);
    const sanitized = stripUndefinedDeep({
      ...trip,
      userId: uid,
      schemaVersion: TRIP_SCHEMA_VERSION,
      syncState: 'synced',
      updatedAt: trip.updatedAt || new Date().toISOString(),
    });
    await setDoc(ref, sanitized);
    return true;
  } catch (error) {
    console.warn('Cloud trip sync failed', error);
    return false;
  }
}

export async function fetchTripsFromCloud(uid: string): Promise<MyTrip[]> {
  if (!hasMobileFirebaseConfig() || !uid || uid === 'guest') return [];
  try {
    const db = getFirestore(getMobileFirebaseApp());
    const snap = await getDocs(collection(db, 'user_trips', uid, 'trips'));
    return snap.docs.map((d) => ({ ...(d.data() as MyTrip), id: d.id, userId: uid, syncState: 'synced' }));
  } catch {
    return [];
  }
}

export async function deleteTripFromCloud(uid: string, tripId: string): Promise<boolean> {
  if (!hasMobileFirebaseConfig() || !uid || uid === 'guest') return false;
  try {
    const db = getFirestore(getMobileFirebaseApp());
    await deleteDoc(doc(db, 'user_trips', uid, 'trips', tripId));
    return true;
  } catch {
    return false;
  }
}

/**
 * Generates a privacy-safe text summary for explicit user sharing.
 * Strips ALL private contact details, UIDs, emails, phone numbers, and booking refs.
 */
export function buildSafeTripShareText(trip: MyTrip): string {
  const lines: string[] = [
    `${trip.title} — Ceylon Royal Travels`,
    `${trip.days.length} day${trip.days.length === 1 ? '' : 's'} · ${trip.travelers} traveler${trip.travelers === 1 ? '' : 's'} · Start: ${trip.startLocation}`,
  ];
  if (trip.arrivalDate || trip.departureDate) {
    lines.push(`Dates: ${trip.arrivalDate || 'TBD'} → ${trip.departureDate || 'TBD'}`);
  }
  if (trip.regions.length) {
    lines.push(`Regions: ${trip.regions.join(', ')}`);
  }
  lines.push('');
  for (const d of trip.days) {
    lines.push(`Day ${d.day}: ${d.title}`);
    for (const s of d.stops) {
      const est = s.estimatedDuration ? ` (${s.estimatedDuration})` : '';
      lines.push(`  • ${s.title}${s.location ? ` — ${s.location}` : ''}${est}`);
    }
  }
  lines.push('');
  lines.push('Plan estimates only — confirm hotels, timing, and transport before travel.');
  return lines.join('\n');
}
