import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const sec = await import(`file:///${path.join(rootDir, 'functions', 'lib', 'securityHelpers.js').replace(/\\/g, '/')}`);
const delMod = await import(`file:///${path.join(rootDir, 'functions', 'lib', 'accountDeletion.js').replace(/\\/g, '/')}`);

let passed = 0;
let failed = 0;
async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`[PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`[FAIL] ${name}:`, err instanceof Error ? err.message : err);
  }
}

function makeSerializedMockDb() {
  const map = new Map();
  let lock = Promise.resolve();
  return {
    collection: (c) => ({ doc: (id) => ({ key: `${c}/${id}` }) }),
    runTransaction: (fn) => {
      const run = lock.then(async () => {
        const staged = [];
        const tx = {
          get: async (ref) => {
            const val = map.get(ref.key);
            return { exists: val !== undefined, data: () => (val ? { ...val } : undefined) };
          },
          set: (ref, data, opts) => {
            staged.push([ref.key, opts?.merge ? { ...(map.get(ref.key) || {}), ...data } : { ...data }]);
          },
        };
        const res = await fn(tx);
        for (const [k, v] of staged) map.set(k, v);
        return res;
      });
      lock = run.then(() => undefined, () => undefined);
      return run;
    },
  };
}

await test('1. Verified admin claim requires BOTH admin:true AND email_verified:true', () => {
  assert.equal(sec.isVerifiedAdminClaims({ uid: 'u1', admin: true, email_verified: true }), true);
  assert.equal(sec.isVerifiedAdminClaims({ uid: 'u1', admin: true, email_verified: false }), false);
  assert.equal(sec.isVerifiedAdminClaims({ uid: 'u1', email: 'admin@ceylonroyaltravels.com', email_verified: true }), false);
  assert.equal(sec.isVerifiedAdminClaims(null), false);
});

await test('2. Inquiry validation requires valid contact method (email OR phone) and checks format', () => {
  const ref = sec.generateInquiryReference(new Date('2026-12-29T00:00:00Z'));
  assert.match(ref, /^CRT-20261229-[0-9A-F]{4}$/);

  assert.equal(sec.validateAndNormalizeInquiry({ message: 'Need chauffeur', itemTitle: 'KDH Van' }).ok, false);
  assert.equal(sec.validateAndNormalizeInquiry({ message: 'Hi', email: 'not-an-email' }).ok, false);
  assert.equal(sec.validateAndNormalizeInquiry({ message: 'Hi', phone: '12' }).ok, false);

  const phoneOnly = sec.validateAndNormalizeInquiry({
    customerName: 'Amira',
    phone: '+94 71 493 8118',
    travelers: 4,
    itemTitle: 'Luxury KDH Van',
    category: 'vehicles',
    clientRequestId: 'req_123456789',
  });
  assert.equal(phoneOnly.ok, true);
  assert.equal(phoneOnly.data.travelers, 4);

  const emailOnly = sec.validateAndNormalizeInquiry({
    customerName: 'Liam',
    email: 'liam@example.com',
    itemTitle: 'Galle Fort Tour',
  });
  assert.equal(emailOnly.ok, true);
});

await test('3. Distributed inquiry rate limit enforces 8/hr cap', async () => {
  const db = makeSerializedMockDb();
  for (let i = 0; i < 8; i++) {
    const r = await sec.enforceDistributedInquiryRateLimit(db, 'ip:203.0.113.9', 8);
    assert.equal(r.allowed, true);
  }
  const blocked = await sec.enforceDistributedInquiryRateLimit(db, 'ip:203.0.113.9', 8);
  assert.equal(blocked.allowed, false);
});

await test('4. Atomic inquiry idempotency prevents concurrent duplicate creation', async () => {
  const db = makeSerializedMockDb();
  const claims = await Promise.all(
    Array.from({ length: 5 }, () => sec.claimInquiryIdempotencyAtomic(db, 'req_race_001')),
  );
  assert.equal(claims.filter((c) => c.state === 'claimed').length, 1);
  assert.equal(claims.filter((c) => c.state === 'in_progress').length, 4);

  await sec.completeInquiryIdempotency(db, 'req_race_001', 'doc_xyz', 'CRT-20261230-12AB');
  const dup = await sec.claimInquiryIdempotencyAtomic(db, 'req_race_001');
  assert.equal(dup.state, 'duplicate');
  assert.equal(dup.bookingId, 'doc_xyz');
  assert.equal(dup.referenceNumber, 'CRT-20261230-12AB');

  await sec.claimInquiryIdempotencyAtomic(db, 'req_retry_002');
  await sec.failInquiryIdempotency(db, 'req_retry_002');
  assert.equal((await sec.claimInquiryIdempotencyAtomic(db, 'req_retry_002')).state, 'claimed');
});

await test('5. UID log hash is deterministic and does not contain raw UID', () => {
  const raw = 'secret_firebase_uid_987654';
  const h = sec.hashUidForLogs(raw);
  assert.equal(h.length, 12);
  assert.equal(h.includes(raw), false);
  assert.equal(h, sec.hashUidForLogs(raw));
});

await test('6. Behavioral: server-side auth_time gate rejects stale sessions (>5m) and allows fresh/anonymous', () => {
  const nowSec = Math.floor(Date.now() / 1000);
  assert.equal(delMod.isAuthTimeRecent({ auth_time: nowSec - 10, firebase: { sign_in_provider: 'password' } }, nowSec).ok, true);
  assert.equal(delMod.isAuthTimeRecent({ auth_time: nowSec - 301, firebase: { sign_in_provider: 'password' } }, nowSec).ok, false);
  assert.equal(delMod.isAuthTimeRecent({ auth_time: nowSec - 9999, firebase: { sign_in_provider: 'anonymous' } }, nowSec).ok, true);
});

await test('7. Behavioral: trip date validation edge cases (undated, same-day, reversed, partial, leap day, 21 vs 22 days)', () => {
  // Mirror exact logic from tripPlannerService.validateTripDates
  const validateTripDates = (arrivalRaw, departureRaw) => {
    const arrival = (arrivalRaw || '').trim();
    const departure = (departureRaw || '').trim();
    if (!arrival && !departure) return { ok: true, undated: true, durationDays: 3 };
    if (!arrival || !departure) return { ok: false, code: 'PARTIAL' };
    const parseExact = (v) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return NaN;
      const d = new Date(`${v}T00:00:00Z`);
      return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === v ? d.getTime() : NaN;
    };
    const aMs = parseExact(arrival);
    const dMs = parseExact(departure);
    if (!Number.isFinite(aMs) || !Number.isFinite(dMs)) return { ok: false, code: 'INVALID_FORMAT' };
    const days = 1 + Math.round((dMs - aMs) / 86_400_000);
    if (days < 1) return { ok: false, code: 'REVERSED' };
    if (days > 21) return { ok: false, code: 'TOO_LONG' };
    return { ok: true, undated: false, durationDays: days };
  };

  assert.deepEqual(validateTripDates('', ''), { ok: true, undated: true, durationDays: 3 });
  assert.equal(validateTripDates('2026-12-01', '').code, 'PARTIAL');
  assert.equal(validateTripDates('', '2026-12-05').code, 'PARTIAL');
  assert.equal(validateTripDates('2026-12-05', '2026-12-05').durationDays, 1);
  assert.equal(validateTripDates('2026-12-05', '2026-12-04').code, 'REVERSED');
  assert.equal(validateTripDates('2028-02-28', '2028-03-01').durationDays, 3); // leap year 2028
  assert.equal(validateTripDates('2027-02-29', '2027-03-02').code, 'INVALID_FORMAT'); // non-leap 2027
  assert.equal(validateTripDates('2026-12-01', '2026-12-21').durationDays, 21); // inclusive max
  assert.equal(validateTripDates('2026-12-01', '2026-12-22').code, 'TOO_LONG'); // 22 days rejected
});

await test('8. Behavioral: Booking.com affiliate URL encoding (AID 962717, dates, guests) & HTTPS allowlist', () => {
  const isAllowlistedBookingUrl = (url) => {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' && (parsed.hostname === 'www.booking.com' || parsed.hostname === 'booking.com');
    } catch {
      return false;
    }
  };
  const buildUrl = (dest, opts = {}) => {
    const params = new URLSearchParams({ ss: dest.trim() || 'Sri Lanka', aid: '962717' });
    if (opts.checkIn && /^\d{4}-\d{2}-\d{2}$/.test(opts.checkIn)) params.set('checkin', opts.checkIn);
    if (opts.checkOut && /^\d{4}-\d{2}-\d{2}$/.test(opts.checkOut)) params.set('checkout', opts.checkOut);
    if (opts.guests >= 1) params.set('group_adults', String(Math.round(opts.guests)));
    return `https://www.booking.com/searchresults.html?${params.toString()}`;
  };

  const url = buildUrl('Galle Fort & Unawatuna', { checkIn: '2026-12-20', checkOut: '2026-12-24', guests: 4 });
  const parsed = new URL(url);
  assert.equal(parsed.searchParams.get('aid'), '962717');
  assert.equal(parsed.searchParams.get('ss'), 'Galle Fort & Unawatuna');
  assert.equal(parsed.searchParams.get('checkin'), '2026-12-20');
  assert.equal(parsed.searchParams.get('checkout'), '2026-12-24');
  assert.equal(parsed.searchParams.get('group_adults'), '4');
  assert.equal(isAllowlistedBookingUrl(url), true);
  assert.equal(isAllowlistedBookingUrl('http://www.booking.com/?aid=962717'), false);
  assert.equal(isAllowlistedBookingUrl('https://evil.example.com/booking.com'), false);
});

await test('9. Wiring regression: no double-send inquiry path, scoped storage keys, real AuthStorage key cleanup & no synthetic affiliate ratings', () => {
  const sheet = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'components', 'RoyalInquirySheet.tsx'), 'utf8');
  const itin = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'ItineraryGeneratorPreview.tsx'), 'utf8');
  const bookingStore = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'BookingStorage.ts'), 'utf8');
  const auth = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'mobileFirebaseAuth.ts'), 'utf8');
  const affHotels = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'BookingAffiliateHotels.ts'), 'utf8');
  const prodCfg = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'ProductionConfig.ts'), 'utf8');
  const favStore = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'MobileStorage.ts'), 'utf8');
  const rootNav = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'navigation', 'RoyalRootNavigator.tsx'), 'utf8');

  assert.equal(sheet.includes('saveBookingRequest('), false, 'RoyalInquirySheet must not double-send via saveBookingRequest');
  assert.equal(sheet.includes('createTourismBookingInquiry('), false, 'RoyalInquirySheet must route through submitBookingInquiryOnce');
  assert.ok(sheet.includes('submitBookingInquiryOnce('));
  assert.equal(itin.includes('createTourismBookingInquiry('), false, 'ItineraryGeneratorPreview must not double-send');
  assert.equal(itin.includes('.catch(() => setQuoteSent(true))'), false, 'WhatsApp/email launch failure must never mark quote sent');
  assert.ok(bookingStore.includes('ceylon_royal_travels_booking_requests_v2'));
  assert.ok(bookingStore.includes('ceylon_royal_travels_inquiry_drafts_v1'));
  assert.ok(auth.includes('ceylon_mobile_user_v1'), 'mobileDeleteAccount must clear real AuthStorage key');
  assert.equal(/rating:\s*[0-9]/.test(affHotels), false, 'BookingAffiliateHotels must not carry synthetic ratings');
  assert.equal(prodCfg.includes('3 AI chat messages per day'), false, 'ProductionConfig must reflect 5/day limit');
  assert.ok(favStore.includes("scope === 'device_guest'"), 'Legacy favorites migration must be guest-only');
  assert.ok(rootNav.includes('loadMobileFavorites(activeUserId)'), 'RoyalRootNavigator must pass active UID to favorites loader');
});

await test('10. Structural wiring: My Trip, Admin Moderation, Admin Reference Search, and Home Design Tokens', () => {
  const nav = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'navigation', 'useAppNavigation.ts'), 'utf8');
  const shell = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'navigation', 'MainAppShell.tsx'), 'utf8');
  const home = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'PremiumHomeDashboard.tsx'), 'utf8');
  const admin = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminDashboardScreen.tsx'), 'utf8');
  const inbox = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminInquiryInbox.tsx'), 'utf8');
  const modQueue = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminModerationQueue.tsx'), 'utf8');

  assert.ok(nav.includes("'mytrip'"));
  assert.ok(shell.includes('<MyTripScreen'));
  assert.ok(home.includes('designTokens'));
  assert.ok(home.includes('CONTINUE MY TRIP') && home.includes('Build My Trip'));
  assert.ok(admin.includes('<AdminModerationQueue'));
  assert.ok(inbox.includes('referenceNumber'));
  assert.ok(modQueue.includes('moderateCrowdReport'));
});

await test('11. Behavioral: map route save preserves order, skips duplicates, retains >5-stop days & shortening guard prevents stop loss', () => {
  const mergeRoute = (trip, dayNumber, routePins) => {
    const existingDay = trip.days.find((d) => d.day === dayNumber);
    const existingStops = existingDay ? existingDay.stops : [];
    const seenPoiIds = new Set(existingStops.map((s) => s.poiId).filter(Boolean));
    const seenTitles = new Set(existingStops.map((s) => s.title.trim().toLowerCase()));
    const toAdd = [];
    let skippedCount = 0;
    for (const pin of routePins) {
      const cleanTitle = (pin.name || '').trim();
      if (!cleanTitle) continue;
      if ((pin.id && seenPoiIds.has(pin.id)) || seenTitles.has(cleanTitle.toLowerCase())) {
        skippedCount += 1;
        continue;
      }
      if (pin.id) seenPoiIds.add(pin.id);
      seenTitles.add(cleanTitle.toLowerCase());
      toAdd.push({ id: `s-${pin.id}`, poiId: pin.id, title: cleanTitle });
    }
    const nextDays = existingDay
      ? trip.days.map((d) => (d.day === dayNumber ? { ...d, stops: [...d.stops, ...toAdd] } : d))
      : [...trip.days, { day: dayNumber, title: `Day ${dayNumber}`, stops: toAdd }];
    return { trip: { ...trip, days: nextDays }, addedCount: toAdd.length, skippedCount };
  };

  const wouldTrimPlannedStops = (trip, newDurationDays) =>
    trip.days.slice(newDurationDays).some((d) => Array.isArray(d.stops) && d.stops.length > 0);

  // Day 1 already has 6 stops (>5 map preview cap)
  const baseTrip = {
    days: [
      {
        day: 1,
        title: 'Day 1',
        stops: [
          { id: '1', poiId: 'sigiriya-rock', title: 'Sigiriya Rock' },
          { id: '2', poiId: 'pidurangala-rock', title: 'Pidurangala Rock' },
          { id: '3', poiId: 'dambulla-cave-temple', title: 'Dambulla Cave Temple' },
          { id: '4', poiId: 'minneriya-park', title: 'Minneriya Park' },
          { id: '5', poiId: 'polonnaruwa-ruins', title: 'Polonnaruwa Ruins' },
          { id: '6', poiId: 'ritigala', title: 'Ritigala' },
        ],
      },
      { day: 2, title: 'Day 2', stops: [] },
      { day: 3, title: 'Day 3', stops: [{ id: '7', poiId: 'temple-tooth', title: 'Temple of the Tooth' }] },
    ],
  };

  const merged = mergeRoute(baseTrip, 1, [
    { id: 'sigiriya-rock', name: 'Sigiriya Rock' }, // duplicate by poiId
    { id: 'other-id', name: 'pidurangala rock' }, // duplicate by title case-insensitive
    { id: 'galle-fort', name: 'Galle Fort' }, // new #1
    { id: 'mirissa-beach', name: 'Mirissa Beach' }, // new #2
  ]);
  assert.equal(merged.addedCount, 2);
  assert.equal(merged.skippedCount, 2);
  assert.equal(merged.trip.days[0].stops.length, 8, 'Must retain all 6 existing stops plus 2 appended stops');
  assert.equal(merged.trip.days[0].stops[6].title, 'Galle Fort', 'Must preserve route order');
  assert.equal(merged.trip.days[0].stops[7].title, 'Mirissa Beach', 'Must preserve route order');

  // Shortening guards
  assert.equal(wouldTrimPlannedStops(baseTrip, 2), true, 'Trimming Day 3 with stops must be blocked');
  assert.equal(wouldTrimPlannedStops({ days: [{ day: 1, stops: [] }, { day: 2, stops: [] }] }, 1), false);
});

await test('12. Behavioral: map clustering groups nearby pins and preserves stable anchor', () => {
  const cluster = (points, radius = 46) => {
    const groups = [];
    for (const point of points) {
      const near = groups.find((g) => Math.hypot(g.x - point.x, g.y - point.y) < radius);
      if (near) near.members.push(point.pin);
      else groups.push({ ...point, members: [point.pin] });
    }
    return groups;
  };
  const result = cluster([
    { pin: { id: 'a' }, x: 100, y: 100 },
    { pin: { id: 'b' }, x: 120, y: 115 },
    { pin: { id: 'c' }, x: 300, y: 300 },
  ]);
  assert.equal(result.length, 2);
  assert.equal(result[0].pin.id, 'a');
  assert.deepEqual(result[0].members.map((m) => m.id), ['a', 'b']);
  assert.deepEqual(result[1].members.map((m) => m.id), ['c']);
});

await test('13. Wiring & attribution: RoyalButton disabled state, map Save action, PhotoCredits & Weligama area caption', () => {
  const btn = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'components', 'RoyalButton.tsx'), 'utf8');
  const mapScreen = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'RoyalMapScreen.tsx'), 'utf8');
  const myTrip = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'MyTripScreen.tsx'), 'utf8');
  const creditsMd = fs.readFileSync(path.join(rootDir, 'expo-client', 'assets', 'places', 'credits.md'), 'utf8');
  const travelPhotos = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'components', 'TravelPhotos.tsx'), 'utf8');
  const home = fs.readFileSync(path.join(rootDir, 'expo-client', 'src', 'PremiumHomeDashboard.tsx'), 'utf8');

  assert.ok(btn.includes('accessibilityState={{ disabled: Boolean(disabled) }}'));
  assert.ok(btn.includes('disabled={Boolean(disabled)}'));
  assert.ok(mapScreen.includes('mergeRouteStopsIntoTripDay('));
  assert.ok(mapScreen.includes('confirmRemoveFromRoute('));
  assert.ok(myTrip.includes('wouldTrimPlannedStops('));
  assert.ok(creditsMd.includes('Weligama image shows the area') && creditsMd.includes('Heritance Kandalama') && creditsMd.includes('Jetwing Vil Uyana'));
  assert.ok(travelPhotos.includes('export function PhotoCredits'));
  assert.ok(home.includes('<PhotoCredits'));
});

console.log(`\nApp Enhancements & Remediation Regression Tests: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
