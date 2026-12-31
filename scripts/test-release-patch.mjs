import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const expoSrc = path.join(repoRoot, 'expo-client', 'src');

function readExpo(relPath) {
  return fs.readFileSync(path.join(expoSrc, relPath), 'utf8');
}

function loadTsModule(relPath, mocks = {}) {
  const fullPath = path.join(expoSrc, relPath);
  const source = fs.readFileSync(fullPath, 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: fullPath,
  }).outputText;

  const mod = { exports: {} };
  const localRequire = (specifier) => {
    if (specifier in mocks) return mocks[specifier];
    if (specifier.startsWith('.')) {
      const resolved = path.resolve(path.dirname(fullPath), specifier);
      const candidates = [`${resolved}.ts`, `${resolved}.tsx`, path.join(resolved, 'index.ts')];
      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
          const relFromSrc = path.relative(expoSrc, candidate).replace(/\\/g, '/');
          return loadTsModule(relFromSrc, mocks);
        }
      }
    }
    throw new Error(`Unmocked import "${specifier}" from ${relPath}`);
  };

  const fn = new Function('require', 'module', 'exports', compiled);
  fn(localRequire, mod, mod.exports);
  return mod.exports;
}

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  PASS: ${name}`);
  } catch (error) {
    console.error(`  FAIL: ${name}`);
    throw error;
  }
}

console.log('Running focused release-patch regression tests...\n');

// Load real production modules with minimal pure mocks where React Native isn't available in Node.
const prodConfig = loadTsModule('ProductionConfig.ts', {
  'react-native': { Linking: { openURL: async () => undefined } },
  '@react-native-async-storage/async-storage': {
    default: { getItem: async () => null, setItem: async () => undefined, removeItem: async () => undefined },
  },
});
const poiData = loadTsModule('PoiHotelVehicleData.ts', {
  './ProductionConfig': prodConfig,
});
const favoritesMod = loadTsModule('favorites.ts', {
  './PoiHotelVehicleData': poiData,
});
const affiliateMod = loadTsModule('BookingAffiliateHotels.ts', {
  './ProductionConfig': prodConfig,
});
const tourismApi = loadTsModule('tourismApi.ts', {
  './mobileFirebaseAuth': { getFirebaseIdToken: async () => null },
  './environment': { getTourismApiBaseUrl: () => 'http://127.0.0.1:5001/demo-test/us-central1' },
  './analytics': { trackEvent: () => undefined },
});

test('1. Cinnamon Wild Yala is deduplicated and legacy hotel-40 alias resolves to hotel-36', () => {
  const matches = poiData.hotels.filter((h) => h.name === 'Cinnamon Wild Yala');
  assert.equal(matches.length, 1, 'Expected exactly one Cinnamon Wild Yala entry');
  assert.equal(matches[0].id, 'hotel-36');
  assert.equal(poiData.hotels.some((h) => h.id === 'hotel-40'), false);
  assert.equal(poiData.HOTEL_ID_ALIASES['hotel-40'], 'hotel-36');
  assert.equal(poiData.resolveHotelId('hotel-40'), 'hotel-36');
  assert.equal(poiData.findHotelById('hotel-40')?.id, 'hotel-36');
  assert.equal(poiData.findHotelById('hotel-40')?.name, 'Cinnamon Wild Yala');
});

test('2. Saved favorite with legacy hotel-40 matches hotel-36 and toggles off cleanly', () => {
  const legacySaved = [{ id: 'hotel-40', title: 'Cinnamon Wild Yala', type: 'hotel' }];
  assert.equal(favoritesMod.isSaved(legacySaved, 'hotel-36'), true);
  assert.equal(favoritesMod.isSaved(legacySaved, 'hotel-40'), true);
  const afterRemove = favoritesMod.toggleSaved(legacySaved, {
    id: 'hotel-36',
    title: 'Cinnamon Wild Yala',
    type: 'hotel',
  });
  assert.equal(afterRemove.length, 0);
});

test('3. Cape Weligama area label is consistent (Weligama) across PoiHotelVehicleData and BookingAffiliateHotels', () => {
  const hotel16 = poiData.findHotelById('hotel-16');
  assert.ok(hotel16, 'hotel-16 must exist');
  assert.equal(hotel16.name, 'Cape Weligama');
  assert.equal(hotel16.area, 'Weligama');
  const aff = affiliateMod.affiliateHotels.find((h) => h.name === 'Cape Weligama');
  assert.ok(aff, 'Cape Weligama affiliate entry must exist');
  assert.equal(aff.city, 'Weligama');
});

test('4. Unverified hotel nightly rates and ratings are omitted while Booking.com AID 962717 is preserved', () => {
  for (const hotel of poiData.hotels) {
    assert.equal(hotel.nightlyPriceUsd, undefined, `${hotel.id} should omit unverified nightlyPriceUsd`);
    assert.equal(hotel.rating, undefined, `${hotel.id} should omit unverified rating`);
    assert.match(hotel.bookingUrl, /^https:\/\/www\.booking\.com\//, `${hotel.id} must use Booking.com HTTPS`);
    assert.match(hotel.bookingUrl, /aid=962717/, `${hotel.id} must preserve AID 962717`);
  }
});

test('5. Help & Support opens real mailto draft, preserves message, offers copy/share fallback, never claims delivery', () => {
  const profileSrc = readExpo('ProfileBookingsScreen.tsx');
  const i18nSrc = readExpo('mainAppI18n.ts');
  assert.match(profileSrc, /loadMobileBookingSettings/);
  assert.match(profileSrc, /mailto:\$\{supportEmail\}/);
  assert.match(profileSrc, /Linking\.openURL\(mailtoUrl\)/);
  assert.match(profileSrc, /handleCopySupportMessage/);
  assert.doesNotMatch(profileSrc, /setSupportSent\(true\);\s*setSupportMsg\(''\)/);
  assert.match(i18nSrc, /'profile\.help\.success':\s*'Email draft opened in your mail app/);
});

test('6. Favorites open saved details separately from remove across all supported types', () => {
  const profileSrc = readExpo('ProfileBookingsScreen.tsx');
  const navSrc = readExpo('navigation/RoyalRootNavigator.tsx');
  const flowSrc = readExpo('PremiumFlow.tsx');
  assert.match(profileSrc, /onPress=\{\(\) => openFavoriteItem\(fav\)\}/);
  assert.match(profileSrc, /onPress=\{\(\) => void handleRemoveFavorite\(fav\)\}/);
  assert.match(navSrc, /fav\.type === 'poi' \|\| fav\.type === 'destination'/);
  assert.match(navSrc, /fav\.type === 'hotel'/);
  assert.match(navSrc, /fav\.type === 'package'/);
  assert.match(flowSrc, /initialItemId/);
  assert.match(flowSrc, /resolveHotelId\(initialItemId\)/);
  assert.match(flowSrc, /openedFromDirectItem && onNavigateBack/);
});

test('7. Profile settings preserve edits and offer retry on save failure', () => {
  const profileSrc = readExpo('ProfileBookingsScreen.tsx');
  assert.doesNotMatch(profileSrc, /saveMobileUser\(nextUser\)\.catch\(\(\) => undefined\)/);
  assert.match(profileSrc, /await saveMobileUser\(nextUser\);/);
  assert.match(profileSrc, /setSaveError\(/);
  assert.match(profileSrc, /Retry Save/);
});

test('8. Unsupported real-time safety promises are removed from onboarding and anti-scam copy', () => {
  for (const file of ['antiscamI18n.ts', 'mainAppI18n.ts', 'mobileOnboardingContent.ts']) {
    const text = readExpo(file);
    assert.doesNotMatch(text, /real-time advice|en temps réel|Real-time Suggestions|CrowdFeed en direct/i, `Found real-time claim in ${file}`);
  }
});

test('9. AI quota parser preserves consumed flag and UI never consumes local allowance on curated fallback', () => {
  const parsed = tourismApi.parseQuotaInfo({ isRoyal: false, remaining: 5, limit: 5, consumed: false });
  assert.deepEqual(parsed, { isRoyal: false, remaining: 5, limit: 5, consumed: false });
  const conciergeSrc = readExpo('AIConciergeScreen.tsx');
  const itinerarySrc = readExpo('ItineraryGeneratorPreview.tsx');
  assert.match(conciergeSrc, /source === 'live' && quotaConsumed/);
  assert.match(itinerarySrc, /status === 'live' && quotaConsumed/);
});

console.log(`\nPASS: ${passed}/9 focused release-patch regression tests passed.`);
