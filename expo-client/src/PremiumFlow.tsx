import { propertyPhotos, stayDetails } from './components/TravelPhotos';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Image, ImageBackground, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { MobileFavorite } from './favorites';
import { RoyalExploreChips, type ExploreCatalogue } from './components/RoyalExploreChips';
import { royalHaptics } from './royalHaptics';
import { RoyalFadeImage } from './components/RoyalFadeImage';
import { RoyalParallaxHero } from './components/RoyalParallaxHero';
import { MobileFadeIn, MobileHeroEntrance, MobilePressableScale } from './MobileAnimated';
import { MobileSkeletonCatalogueList } from './MobileSkeleton';
import { RoyalButton } from './components/RoyalButton';
import { RoyalCard } from './components/RoyalCard';
import { RoyalEmptyState } from './components/RoyalEmptyState';
import { RoyalStickyBar } from './components/RoyalStickyBar';
import { RoyalInquirySheet } from './components/RoyalInquirySheet';
import { RoyalFilterChips } from './components/RoyalFilterChips';
import { RoyalIconButton } from './components/RoyalIconButton';
import { RoyalScreenHeader } from './components/RoyalScreenHeader';
import { RoyalSearchBar } from './components/RoyalSearchBar';
import { canUsePremiumHotelAi, findCheapestHotelsNearPoi, hotels, pois, resolveHotelId, vehicles, type VehicleRecord } from './PoiHotelVehicleData';
import { bookingAffiliateDisclosure, bookingCtaLabel, openBookingAffiliateUrl } from './ProductionConfig';
import {
  REGIONAL_FILTER_OPTIONS,
  REGIONAL_TOURS,
  getHotelsForRegion,
  getRegionForPoi,
  localizeRegionalTour,
  poiMatchesRegion,
  type RegionalTour,
  type RegionalTourKey,
} from './regionalToursData';
import { getLocalizedRegionOptions } from './extraI18n';
import { getSubscriptionStatus, purchaseRoyalSubscription, restoreRoyalSubscription, type SubStatus } from './SubscriptionState';
import { SubscriptionPaywallScreen } from './SubscriptionPaywallScreen';
import { royalFonts } from './theme/royalFonts';
import { royalTheme } from './theme/royalTheme';
import { resolveDestinationItemId } from './conciergeUtils';
import {
  catalogueSubtitle,
  catalogueItemDescription,
  catalogueItemSubtitle,
  catalogueItemTitle,
  createCatalogueTranslator,
  destinationFilterOptions,
  formatCataloguePrice,
  royalTipFor,
  routeFor,
  safetyFor,
  seasonFor,
  vehicleRouteTipFor,
  vehicleSpecsFor,
} from './catalogueI18n';
import type { MainAppTranslationKey } from './mainAppI18n';
import { useAppSession } from './navigation/AppSessionContext';
import { getVerifiedPoiCoverImage, getVerifiedPoiImages } from './VerifiedPoiImageRegistry';
import { getCategoryCoverImage, getCategoryGalleryImages } from './VehicleImageRegistry';

type Screen = 'home' | 'destinations' | 'hotels' | 'packages' | 'vehicles' | 'pois' | 'itinerary' | 'feed' | 'map' | 'ai' | 'profile';
type Cat = 'destinations' | 'hotels' | 'packages' | 'vehicles';
export type ConciergeContext = {
  vehicleId?: string;
  vehicleName?: string;
  vehicleType?: string;
  vehicleSeats?: number;
  vehiclePriceLkr?: number;
  poiId?: string;
  poiName?: string;
  poiArea?: string;
};
type DestFilter = 'all' | 'popular' | 'beaches' | 'culture' | 'nature';

type Item = {
  id: string;
  poiId?: string;
  poiCategory?: string;
  region?: RegionalTourKey;
  regionalTour?: RegionalTour;
  vehicleType?: string;
  vehicleSeats?: number;
  vehicleSeatsMax?: number;
  vehiclePriceLkr?: number;
  vehicleModels?: string[];
  vehicleCount?: number;
  priceUsd?: number;
  bookingUrl?: string;
  cat: Cat;
  title: string;
  sub: string;
  price?: string;
  image: any;
  desc: string;
  tags: string[];
  imageVerified?: boolean;
  isSecret?: boolean;
};

const img = {
  pendingPoi: require('../assets/home/ai-itinerary.png'),
  hero: require('../assets/home/hero-sigiriya.png'),
  car: require('../assets/home/vehicle-rentals.png'),
  package: require('../assets/home/ai-itinerary.png'),
  mirissa: require('../assets/home/mirissa.png'),
  galle: require('../assets/home/galle.png'),
  sigiriya: require('../assets/home/sigiriya.png'),
  ella: require('../assets/home/ella.png'),
  yala: require('../assets/pois/yala-national-park/cover.jpg'),
  dambulla: require('../assets/pois/dambulla-cave-temple/cover.jpg'),
};
const regionalCoverImage: Record<RegionalTour['coverKey'], any> = {
  mirissa: img.mirissa,
  galle: img.galle,
  sigiriya: img.sigiriya,
  ella: img.ella,
  yala: img.yala,
  dambulla: img.dambulla,
};
function matchesDestFilter(item: Item, filter: DestFilter) {
  if (filter === 'all') return true;
  if (filter === 'popular') return ['sigiriya-rock','mirissa-beach','galle-fort','ella-nine-arch','yala-national-park','temple-tooth'].includes(item.id);
  if (filter === 'beaches') return item.poiCategory === 'beach';
  if (filter === 'culture') return item.poiCategory === 'culture' || item.poiCategory === 'religious';
  if (filter === 'nature') return item.poiCategory === 'nature' || item.poiCategory === 'wildlife' || item.poiCategory === 'adventure';
  return true;
}

const destinationItems: Item[] = pois.map((poi) => {
  const verifiedCover = getVerifiedPoiCoverImage(poi.id);
  return {
    id: poi.id,
    poiId: poi.id,
    poiCategory: poi.category,
    region: getRegionForPoi(poi),
    cat: 'destinations',
    title: poi.name,
    sub: `${poi.area}, ${poi.province} Province`,
    image: verifiedCover?.source || img.pendingPoi,
    imageVerified: Boolean(verifiedCover),
    desc: `${poi.name} is a curated ${poi.category} experience around ${poi.area}, selected for premium Sri Lanka travel planning, private guiding, boutique stays, chauffeur routing and nearby hotel discovery.`,
    tags: poi.tags,
    isSecret: poi.isSecret,
  };
});

const hotelItems: Item[] = hotels.map((hotel) => ({
  id: hotel.id,
  cat: 'hotels',
  title: hotel.name,
  sub: hotel.id === 'hotel-01' ? 'Dambulla' : hotel.area,
  bookingUrl: hotel.bookingUrl,
  image: propertyPhotos[hotel.id] || ({Sigiriya:img.hero,Kandy:require('../assets/pois/temple-tooth/cover.jpg'),Galle:img.galle,Mirissa:img.mirissa,Weligama:img.mirissa,Ella:img.ella,Yala:img.yala} as Record<string,number>)[hotel.area] || img.package,
  desc: `${hotel.name} is a curated stay in ${hotel.area}, selected for Sri Lanka travel planning, chauffeur routing, and live Booking.com availability.`,
  tags: ['Curated stay', hotel.area, 'Booking.com partner'],
}));

const regionalPackageItems: Item[] = REGIONAL_TOURS.map((tour) => ({
  id: tour.id,
  cat: 'packages',
  region: tour.region,
  regionalTour: tour,
  title: tour.title,
  sub: `${tour.duration} · ${tour.bestSeason}`,
  price: 'Quote on request',
  image: tour.region==='northern' ? getVerifiedPoiCoverImage('nallur-temple')?.source ?? img.package : tour.region==='eastern' ? getVerifiedPoiCoverImage('pasikuda-beach')?.source ?? img.package : regionalCoverImage[tour.coverKey],
  imageVerified: true,
  desc: tour.subtitle,
  tags: [tour.shortName, tour.bestSeason, `${tour.poiIds.length} Stops`, 'Private Chauffeur'],
}));

const packageItems: Item[] = [
  ...regionalPackageItems,
  { id: 'six-days', cat: 'packages', title: '6D Best of Sri Lanka', sub: '6 Days / 5 Nights · Island-wide', price: 'Quote on request', image: img.sigiriya, desc: 'Curated cultural triangle, hill country and beach route with private vehicle.', tags: ['Hotels', 'Breakfast', 'Private Vehicle', 'Activities'] },
  { id: 'honeymoon-royal', cat: 'packages', title: '8D Royal Honeymoon', sub: '8 Days / 7 Nights · Island-wide', price: 'Quote on request', image: img.mirissa, desc: 'Honeymoon route with villa stays, sunset dining, spa time and chauffeur transfers.', tags: ['Honeymoon', 'Villa', 'Spa', 'Sunset'] },
];

// There's no licensed photography or live inventory for 20 individual named
// vehicles, so rather than presenting 20 "distinct" listings that all share
// identical stock photos per type (misleading — looks like a data bug, isn't
// one), the fleet is organized by class. Each card aggregates the real
// vehicles.ts records of that type into an honest price/seat range, with the
// actual model names listed as plain text rather than faked as unique cards.
const VEHICLE_CATEGORY_ORDER: VehicleRecord['type'][] = ['luxury', 'suv', 'van', 'car'];
// English display fallback for the few spots that render item.title directly
// without routing through catalogueItemTitle (detail hero, editorial "Featured
// Vehicle" card, share sheet) — matches how destination/hotel titles already
// go untranslated in those same spots.
const VEHICLE_CATEGORY_TITLE: Record<VehicleRecord['type'], string> = {
  car: 'Economy Cars',
  suv: 'SUVs & 4x4s',
  van: 'Vans & Minibuses',
  luxury: 'Luxury Fleet',
};
const vehicleItems: Item[] = VEHICLE_CATEGORY_ORDER.map((type) => {
  const inCategory = vehicles.filter((vehicle) => vehicle.type === type);
  const prices = inCategory.map((vehicle) => vehicle.pricePerDayLkr);
  const seatCounts = inCategory.map((vehicle) => vehicle.seats);
  const minPrice = Math.min(...prices);
  const minSeats = Math.min(...seatCounts);
  const maxSeats = Math.max(...seatCounts);
  const featureCounts = new Map<string, number>();
  inCategory.forEach((vehicle) => vehicle.features.forEach((feature) => featureCounts.set(feature, (featureCounts.get(feature) ?? 0) + 1)));
  const topFeatures = [...featureCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([feature]) => feature);

  return {
    id: `fleet-${type}`,
    vehicleType: type,
    vehicleSeats: minSeats,
    vehicleSeatsMax: maxSeats,
    vehiclePriceLkr: minPrice,
    vehicleModels: inCategory.map((vehicle) => vehicle.name),
    vehicleCount: inCategory.length,
    cat: 'vehicles',
    title: VEHICLE_CATEGORY_TITLE[type],
    sub: `${type.toUpperCase()} · ${minSeats}-${maxSeats} seats`,
    price: `From LKR ${minPrice.toLocaleString()} / day guide`,
    image: getCategoryCoverImage(type),
    imageVerified: true,
    desc: `Premium ${type} rental for Sri Lanka airport transfers, city rides, hill-country trips, and custom tours with Royal Concierge route planning.`,
    tags: topFeatures,
  };
});

const DATA: Item[] = [...destinationItems, ...hotelItems, ...packageItems, ...vehicleItems];

export function PremiumFlow({
  screen,
  setScreen,
  onNavigateBack,
  initialSearchQuery = '',
  initialPoiId,
  poiDeepLink = false,
  onPoiOpened,
  initialItemId,
  onItemOpened,
  onViewOnMap,
  onAskConcierge,
}: {
  screen: Cat;
  setScreen: (screen: Screen) => void;
  onNavigateBack?: () => void;
  initialSearchQuery?: string;
  initialPoiId?: string;
  poiDeepLink?: boolean;
  onPoiOpened?: () => void;
  initialItemId?: string;
  onItemOpened?: () => void;
  onViewOnMap?: (poiId: string) => void;
  onAskConcierge?: (context?: ConciergeContext) => void;
}) {
  const { registerChildBackHandler, pendingTourId, handleTourOpened, openPoiGuide } = useAppSession();
  const [selected, setSelected] = useState<Item | null>(null);
  const [openedFromDirectItem, setOpenedFromDirectItem] = useState(false);
  const items = DATA.filter((x) => x.cat === screen);

  // PremiumFlow is the same component instance across destinations/hotels/
  // packages/vehicles (MainAppShell renders it for all four `screen` values
  // at the same JSX position), so `selected` otherwise survives a tab switch:
  // opening a vehicle then tapping "Explore" left the old vehicle Detail on
  // screen since nothing cleared it. Reset whenever the active tab changes.
  useEffect(() => {
    setSelected(null);
    setOpenedFromDirectItem(false);
  }, [screen]);

  const handleCloseDetail = () => {
    setSelected(null);
    if (openedFromDirectItem && onNavigateBack) {
      setOpenedFromDirectItem(false);
      onNavigateBack();
    }
  };

  useEffect(() => {
    if (!selected) {
      registerChildBackHandler(null);
      return undefined;
    }
    registerChildBackHandler(() => {
      handleCloseDetail();
      return true;
    });
    return () => registerChildBackHandler(null);
  }, [selected, openedFromDirectItem, onNavigateBack, registerChildBackHandler]);

  useEffect(() => {
    if (Platform.OS === 'web' || !selected) return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handleCloseDetail();
      return true;
    });
    return () => subscription.remove();
  }, [selected, openedFromDirectItem, onNavigateBack]);

  useEffect(() => {
    if (!initialItemId) return;
    const candidateId =
      screen === 'hotels'
        ? resolveHotelId(initialItemId)
        : screen === 'destinations'
          ? resolveDestinationItemId(initialItemId)
          : initialItemId;
    const legacyVehicle =
      screen === 'vehicles' && initialItemId.startsWith('vehicle-')
        ? vehicles.find((v) => v.id === initialItemId)
        : undefined;
    const vehicleTargetId = legacyVehicle ? `fleet-${legacyVehicle.type}` : candidateId;
    const match = DATA.find(
      (item) =>
        item.cat === screen &&
        (item.id === vehicleTargetId ||
          item.id === candidateId ||
          item.poiId === candidateId ||
          item.id === initialItemId),
    );
    if (match) {
      setSelected(match);
      setOpenedFromDirectItem(true);
      onItemOpened?.();
    } else {
      onItemOpened?.();
    }
  }, [initialItemId, screen, onItemOpened]);

  useEffect(() => {
    if (!initialPoiId || screen !== 'destinations') return;
    const normalizedId = resolveDestinationItemId(initialPoiId);
    const match = DATA.find(
      (item) => item.cat === 'destinations' && (
        item.id === normalizedId
        || item.poiId === normalizedId
        || item.id === initialPoiId
        || item.poiId === initialPoiId
      ),
    );
    if (match) {
      setSelected(match);
    }
  }, [initialPoiId, screen]);

  useEffect(() => {
    if (!selected || !initialPoiId || screen !== 'destinations') return;
    onPoiOpened?.();
  }, [selected, initialPoiId, screen, onPoiOpened]);

  useEffect(() => {
    if (!pendingTourId || screen !== 'packages') return;
    const match = DATA.find((item) => item.cat === 'packages' && item.id === pendingTourId);
    if (match) {
      setSelected(match);
      handleTourOpened();
    }
  }, [pendingTourId, screen, handleTourOpened]);

  if (selected) {
    return (
      <MobileHeroEntrance key={selected.id}>
        <Detail
          item={selected}
          onBack={handleCloseDetail}
          onAskConcierge={() => {
            const context: ConciergeContext | undefined = selected.cat === 'vehicles'
              ? {
                  vehicleId: selected.id,
                  vehicleName: selected.title,
                  vehicleType: selected.vehicleType,
                  vehicleSeats: selected.vehicleSeats,
                  vehiclePriceLkr: selected.vehiclePriceLkr,
                }
              : selected.cat === 'destinations'
                ? {
                    poiId: selected.poiId || selected.id,
                    poiName: selected.title,
                    poiArea: selected.sub,
                  }
                : selected.cat === 'hotels'
                  ? {
                      poiName: selected.title,
                      poiArea: selected.sub,
                    }
                  : undefined;
            if (onAskConcierge) {
              onAskConcierge(context);
            } else {
              setScreen('ai');
            }
          }}
          onViewOnMap={onViewOnMap}
          onOpenPoi={openPoiGuide}
        />
      </MobileHeroEntrance>
    );
  }

  return (
    <Catalogue
      cat={screen}
      items={items}
      setScreen={setScreen}
      onBack={() => {
        if (onNavigateBack) {
          onNavigateBack();
          return;
        }
        setScreen('home');
      }}
      onOpen={setSelected}
      initialSearchQuery={initialSearchQuery}
      bypassSecretPaywall={poiDeepLink}
    />
  );
}

function Catalogue({ cat, items, setScreen, onBack, onOpen, initialSearchQuery = '', bypassSecretPaywall = false }: { cat: Cat; items: Item[]; setScreen: (screen: Screen) => void; onBack: () => void; onOpen: (item: Item) => void; initialSearchQuery?: string; bypassSecretPaywall?: boolean }) {
  const { language, tMain, selectedRegion, setSelectedRegion, isFavorite, toggleFavorite } = useAppSession();
  const tCat = createCatalogueTranslator(language);
  const destFilters = destinationFilterOptions(tCat);
  const [savedOnly,setSavedOnly] = useState(false);
  const [destFilter, setDestFilter] = useState<DestFilter>('all');
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [subStatus, setSubStatus] = useState<SubStatus>('free');
  const [showPaywall, setShowPaywall] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { getSubscriptionStatus().then(setSubStatus); }, []);
  useEffect(() => { setSearchQuery(initialSearchQuery); }, [initialSearchQuery]);

  const title = cat === 'destinations'
    ? tMain('catalogue.destinations')
    : cat === 'hotels'
      ? tMain('catalogue.hotels')
      : cat === 'packages'
        ? tMain('catalogue.packages')
        : tMain('catalogue.vehicles');

  let visibleItems = items;
  if (cat === 'destinations') {
    visibleItems = items.filter((item) => {
      if (!matchesDestFilter(item, destFilter)) return false;
      if (selectedRegion === 'all') return true;
      const poi = pois.find((p) => p.id === item.poiId);
      return poi ? poiMatchesRegion(poi, selectedRegion) : item.region === selectedRegion;
    });
  } else if (cat === 'packages' && selectedRegion !== 'all') {
    visibleItems = items.filter((item) => item.region === selectedRegion);
  }

  const filteredItems = visibleItems.filter((item) => {
    const q = searchQuery.toLowerCase();
    return item.title.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q) || item.tags.some((tag) => tag.toLowerCase().includes(q));
  });

  const { width } = useWindowDimensions();
  const [showRegions, setShowRegions] = useState(false);
  const regionOptions = getLocalizedRegionOptions(language);
  const isLocked = (item: Item) => Boolean(item.isSecret && subStatus === 'free' && !bypassSecretPaywall);
  const available = filteredItems.filter(item => !isLocked(item));
  const editorialPick = cat === 'destinations'
    ? available.find(item => item.id === 'temple-tooth') || available.find(item => item.imageVerified && typeof item.image==='number')
    : cat === 'vehicles'
      ? available.find(item => item.vehicleType === 'luxury')
      : undefined;
  const preview = filteredItems.find(isLocked);
  const rows = available.filter(item => item !== editorialPick && (cat!=='hotels' || !savedOnly || isFavorite(item.id)));
  if (preview) rows.push(preview);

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
    <View style={s.page}>
      <RoyalScreenHeader
        title={title}
        subtitle={cat==='hotels' ? catalogueSubtitle(tCat, cat) : undefined}
        onBack={onBack}
        rightSlot={
          cat === 'destinations' || cat === 'packages' ? (
            <RoyalIconButton
              icon="map-outline"
              accessibilityLabel={tMain('nav.map')}
              onPress={() => setScreen('map')}
            />
          ) : undefined
        }
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.catalogueScroll}>
        {cat === 'destinations' || cat === 'hotels' || cat === 'packages' ? (
          <RoyalExploreChips
            active={cat as ExploreCatalogue}
            onChange={(next) => {
              royalHaptics.selection();
              setScreen(next);
            }}
          />
        ) : null}
        <RoyalSearchBar compact value={searchQuery} onChangeText={setSearchQuery} placeholder={tCat('catalogue.searchPlaceholder')} />

        {cat === 'destinations' ? (
          <>
            <RoyalFilterChips wrap options={destFilters} active={destFilter} onChange={setDestFilter} />
            <Pressable accessibilityRole="button" accessibilityState={{expanded:showRegions}}
              style={s.regionToggle} onPress={()=> setShowRegions(!showRegions)}>
              <Ionicons name="location-outline" size={17} color={royalTheme.colors.gold}/>
              <Text style={s.regionLabel}>{regionOptions.find(r=>r.id===selectedRegion)?.label}</Text>
              <Ionicons name={showRegions ? "chevron-up" : "chevron-down"} size={15} color={royalTheme.colors.gold}/>
            </Pressable>
            {showRegions && <RoyalFilterChips wrap options={regionOptions} active={selectedRegion} onChange={id=>{setSelectedRegion(id);setShowRegions(false)}}/>}
            {!loading && editorialPick ? (
              <MobilePressableScale onPress={() => onOpen(editorialPick)} style={s.editorialPress}>
                <ImageBackground source={editorialPick.image} style={[s.editorialHero,width>=680 && {height:285}]} imageStyle={s.editorialHeroRadius}>
                  <LinearGradient colors={['rgba(0,0,0,0.08)', 'rgba(0,18,15,0.92)']} style={StyleSheet.absoluteFill} />
                  <View style={s.editorialCopy}>
                    <Text style={s.editorialKicker}>{tCat('catalogue.featuredDestination')}</Text>
                    <Text style={s.editorialTitle}>{catalogueItemTitle(editorialPick,tCat)}</Text>
                    <Text style={s.editorialSub}>{editorialPick.sub}</Text>
                  </View>
                </ImageBackground>
              </MobilePressableScale>
            ) : null}
          </>
        ) : null}

        {cat === 'vehicles' ? (
          <>
            <View style={s.catalogueNote}>
              <Ionicons name="car-sport-outline" size={18} color={royalTheme.colors.gold} />
              <Text style={s.aiText}>{tCat('catalogue.vehicleNote', { count: filteredItems.length })}</Text>
            </View>
            {!loading && editorialPick ? (
              <MobilePressableScale onPress={() => onOpen(editorialPick)} style={s.editorialPress}>
                <ImageBackground source={editorialPick.image} style={[s.editorialHero,width>=680 && {height:285}]} imageStyle={s.editorialHeroRadius}>
                  <LinearGradient colors={['rgba(0,0,0,0.08)', 'rgba(0,18,15,0.92)']} style={StyleSheet.absoluteFill} />
                  <View style={s.editorialCopy}>
                    <Text style={s.editorialKicker}>{tCat('catalogue.featuredVehicle')}</Text>
                    <Text style={s.editorialTitle}>{catalogueItemTitle(editorialPick,tCat)}</Text>
                    <Text style={s.editorialSub}>{catalogueItemSubtitle(editorialPick,tCat)} · {formatCataloguePrice(editorialPick,tCat)}</Text>
                  </View>
                </ImageBackground>
              </MobilePressableScale>
            ) : null}
          </>
        ) : null}

        {cat === 'hotels' ? (
          <>
          <View style={s.hotelControls}>
            <Pressable accessibilityRole="button" accessibilityState={{selected:savedOnly}} style={[s.filterButton,savedOnly&&s.on]} onPress={()=>setSavedOnly(!savedOnly)}>
              <Ionicons name={savedOnly?'heart':'heart-outline'} color="#f1c575" size={16}/><Text style={s.small}>{language==='fr'?'Favoris':'Saved'}</Text>
            </Pressable>
          </View>
          <View style={s.catalogueNote}>
            <Ionicons name="bed-outline" size={18} color={royalTheme.colors.gold} />
            <Text style={s.aiText}>{tCat('catalogue.hotelNote', { count: rows.length })} {bookingAffiliateDisclosure(language)}</Text>
          </View></>
        ) : null}

        {cat === 'packages' ? (
          <>
            <View style={s.catalogueNote}>
              <Ionicons name="map-outline" size={18} color={royalTheme.colors.gold} />
              <Text style={s.aiText}>{tCat('catalogue.packageNote', { count: filteredItems.length })}</Text>
            </View>
            <RoyalFilterChips wrap options={getLocalizedRegionOptions(language)} active={selectedRegion} onChange={setSelectedRegion} />
          </>
        ) : null}

        {loading ? (
          <MobileSkeletonCatalogueList count={5} />
        ) : cat==='hotels' && savedOnly && !rows.length ? (
          <RoyalEmptyState icon="heart-outline" title={language==='fr'?'Aucun favori':'No saved stays here'} text={language==='fr'?'Utilisez le cœur pour enregistrer un hôtel.':'Turn off Saved and tap the heart on a hotel to keep it here.'}/>
        ) : filteredItems.length === 0 ? (
          <RoyalEmptyState icon="search-outline" title={tCat('catalogue.emptyTitle')} text={tCat('catalogue.emptyText')} />
        ) : (
          <View style={s.resultGrid}>{rows.map((item, index) => {
            const isSecretLocked = Boolean(item.isSecret && subStatus === 'free' && !bypassSecretPaywall);
            const handlePress = () => {
              if (isSecretLocked) {
                setShowPaywall(true);
                return;
              }
              onOpen(item);
            };

            return (
              <MobileFadeIn key={item.id} style={{width: width >= 680 ? '49.2%' : '100%'}} delay={Math.min(index,5) * 42}>
              {item.cat==='hotels' ?
                <View style={s.stay}>
                  <Pressable accessibilityRole="button" accessibilityLabel={item.title} onPress={handlePress} style={s.stayBody}>
                    {propertyPhotos[item.id] && <Image source={propertyPhotos[item.id]} style={s.property} resizeMode="cover"/>}
                    <View style={{padding:15,gap:7}}>
                      <Text style={[s.rowTitle,{paddingRight:36,fontSize:17}]}>{item.title}</Text>
                      <Text style={s.area}>{item.sub}{stayDetails[item.id] && language==='en'?'  ·  '+stayDetails[item.id].features.join('  ·  '):''}</Text>
                      <View style={s.stayFoot}>
                        <Text style={s.price}>{language === 'fr' ? 'Tarifs en direct sur Booking.com' : 'Live rates on Booking.com'}</Text>
                        <Ionicons name="arrow-forward" size={19} color="#f1c575"/>
                      </View>
                    </View>
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel={'Save '+item.title} accessibilityState={{selected:isFavorite(item.id)}}
                    onPress={()=>{royalHaptics.selection();toggleFavorite({type:'hotel',id:item.id,title:item.title})}} style={s.saveStay}>
                    <Ionicons name={isFavorite(item.id)?'heart':'heart-outline'} size={21} color={isFavorite(item.id)?'#f1c575':'#fff'}/>
                  </Pressable>
                </View> :
              <MobilePressableScale onPress={handlePress} style={s.rowPressable}>
                <RoyalCard style={s.rowCard} contentStyle={s.row}>
                  <View style={s.thumbWrap}>
                    <LinearGradient colors={['#26544b','#12342f']} style={[StyleSheet.absoluteFill,{alignItems:'center',justifyContent:'center'}]}>
                      <Ionicons name={item.cat==='packages'?'map-outline':'location-outline'} size={25} color={royalTheme.colors.goldSoft}/>
                    </LinearGradient>
                    <Image source={item.image} style={[s.thumb, isSecretLocked && { opacity: 0.5 }]} resizeMode="cover" />
                    {isSecretLocked ? (
                      <View style={StyleSheet.absoluteFill}>
                        <BlurView intensity={20} style={[StyleSheet.absoluteFill, s.lockOverlay]}>
                          <Ionicons name="lock-closed" size={24} color={royalTheme.colors.gold} />
                        </BlurView>
                      </View>
                    ) : null}
                    {item.cat === 'destinations' && !item.imageVerified && !isSecretLocked ? (
                      <View style={s.pendingBadge}>
                        <Ionicons name="image-outline" size={14} color={royalTheme.colors.gold} />
                      </View>
                    ) : null}
                  </View>
                  <View style={s.rowCopy}>
                    <Text style={s.rowTitle}>{isSecretLocked ? tCat('catalogue.secretLocation') : catalogueItemTitle(item, tCat)}</Text>
                    <Text style={s.rowSub}>{isSecretLocked ? tCat('catalogue.royalMembersOnly') : catalogueItemSubtitle(item, tCat)}</Text>
                    {item.price != null && !isSecretLocked ? (
                      <Text style={s.price}>{formatCataloguePrice(item, tCat)}</Text>
                    ) : null}
                  </View>
                  <Ionicons name={isSecretLocked?'lock-closed-outline':'chevron-forward'} size={17} color={royalTheme.colors.gold}/>
                </RoyalCard>
              </MobilePressableScale>}
              </MobileFadeIn>
            );
          })}</View>
        )}
      </ScrollView>
    </View>
  );
}

function favoriteTypeForItem(item: Item): MobileFavorite['type'] {
  if (item.cat === 'destinations') return 'destination';
  if (item.cat === 'hotels') return 'hotel';
  if (item.cat === 'packages') return 'package';
  return 'vehicle';
}

function deepLinkPathForItem(item: Item) {
  if (item.poiId) return `poi/${item.poiId}`;
  return `${item.cat}/${item.id}`;
}

function Detail({ item, onBack, onAskConcierge, onViewOnMap, onOpenPoi }: { item: Item; onBack: () => void; onAskConcierge: () => void; onViewOnMap?: (poiId: string) => void; onOpenPoi?: (poiId: string) => void }) {
  const { isFavorite, toggleFavorite, shareItem, language, subStatus, tMain, textAlign } = useAppSession();
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const tCat = createCatalogueTranslator(language);
  const scrollY = useRef(new Animated.Value(0)).current;
  const saved = isFavorite(item.id);
  const displayDesc = catalogueItemDescription(item, tCat);
  const favoritePayload: MobileFavorite = {
    id: item.id,
    title: item.title,
    type: favoriteTypeForItem(item),
  };

  const handleFavoritePress = () => {
    royalHaptics.selection();
    void toggleFavorite(favoritePayload);
  };

  const handleSharePress = () => {
    royalHaptics.light();
    void shareItem(item.title, deepLinkPathForItem(item));
  };
  const verifiedPoiImages = item.poiId ? getVerifiedPoiImages(item.poiId) : [];
  const vehicleImages = item.cat === 'vehicles' && item.vehicleType ? getCategoryGalleryImages(item.vehicleType as VehicleRecord['type']) : [];
  const hasPremiumHotelAi = canUsePremiumHotelAi(subStatus === 'royal' ? 'royal' : 'explorer');
  const nearbyHotels = item.poiId ? findCheapestHotelsNearPoi(item.poiId, hasPremiumHotelAi ? 5 : 3, hasPremiumHotelAi) : [];
  const regionalTour = item.regionalTour ? localizeRegionalTour(item.regionalTour, language) : undefined;
  const isFr = language === 'fr';
  const regionalStops = regionalTour ? pois.filter((p) => regionalTour.poiIds.includes(p.id)) : [];
  const regionalHotels = regionalTour ? getHotelsForRegion(regionalTour.region, hotels, pois).slice(0, 4) : [];
  const conciergeCta =
    item.cat === 'vehicles'
      ? tMain('detail.concierge.vehicle')
      : item.cat === 'destinations'
        ? tMain('detail.concierge.destination')
        : tMain('detail.concierge.default');
  const heroKicker =
    item.cat === 'destinations'
      ? tMain('detail.hero.destination')
      : item.cat === 'vehicles'
        ? tMain('detail.hero.vehicle')
        : tMain('detail.hero.catalogue');
  const {height} = useWindowDimensions();

  return (
    <View style={s.detailRoot}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.detailScroll}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
      >
      <RoyalParallaxHero source={item.image} scrollY={scrollY} height={Math.max(305, Math.min(430,height*.43))} style={{minHeight:305}}>
        <View style={s.heroTop}>
          <RoyalIconButton accessibilityLabel="Back" icon="chevron-back" onPress={onBack} />
          <View style={s.heroActions}>
            <RoyalIconButton accessibilityLabel={saved ? 'Remove from favorites' : 'Add to favorites'} icon={saved ? 'heart' : 'heart-outline'} onPress={handleFavoritePress} />
            <RoyalIconButton icon="share-social-outline" accessibilityLabel="Share" onPress={handleSharePress} />
          </View>
        </View>
        <View style={s.heroText}>
          <Text style={s.heroKicker}>
            {heroKicker}
          </Text>
          <Text style={s.heroTitle}>{item.title}</Text>
          <Text style={s.heroSub}>{catalogueItemSubtitle(item,tCat)}</Text>
          {item.cat === 'hotels' && !propertyPhotos[item.id] && <Text style={s.heroSub}>{language==='fr'?'Illustration de la région':'Illustrative travel photo'}</Text>}
          {item.cat === 'destinations' && item.imageVerified ? (
            <View style={s.heroVerifiedRow}>

              {onViewOnMap && item.poiId ? (
                <Pressable onPress={() => onViewOnMap(item.poiId!)} style={s.mapLink}>
                  <Ionicons name="map-outline" size={14} color={royalTheme.colors.gold} />
                  <Text style={s.mapLinkText}>{tMain('detail.viewOnMap')}</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
          {item.cat === 'destinations' && !item.imageVerified ? <Text style={s.heroPending}>{tMain('detail.imagePending')}</Text> : null}
        </View>
      </RoyalParallaxHero>

      <View style={s.body}>
        {item.price != null ? <Text style={s.bigPrice}>{formatCataloguePrice(item, tCat)}</Text> : null}
        {item.cat==='hotels' && item.bookingUrl && <>
          {stayDetails[item.id] && <Pressable accessibilityRole="link" onPress={()=>Linking.openURL(stayDetails[item.id].url)} style={{minHeight:46}}>
            <Text style={s.area}>{stayDetails[item.id].features.join('   ·   ')}  ↗</Text>
          </Pressable>}
          <RoyalButton label={bookingCtaLabel(language)} icon="open-outline" onPress={()=>void openBookingAffiliateUrl(item.bookingUrl!)}/>
          <Text style={[s.disclaimer,{textAlign,marginBottom:16}]}>{bookingAffiliateDisclosure(language)}</Text>
        </>}
        <Text style={[s.h2, { textAlign }]}>{tMain('detail.overview')}</Text>
        <Text style={[s.p, { textAlign }]}>{displayDesc}</Text>

        {item.cat === 'destinations' ? <DestinationIntel item={item} tCat={tCat} tMain={tMain} /> : null}
        {item.cat === 'vehicles' ? <VehicleSpecs item={item} tCat={tCat} /> : null}
        {item.cat === 'destinations' ? (
          <Gallery title={tMain('detail.gallery.destination')} count={verifiedPoiImages.length ? tMain('detail.gallery.verified').replace('{count}', String(verifiedPoiImages.length)) : tMain('detail.gallery.pending')} images={verifiedPoiImages} itemTitle={item.title} />
        ) : null}
        {item.cat === 'vehicles' && vehicleImages.length ? (
          <Gallery title={tMain('detail.gallery.fleet')} count={String(vehicleImages.length)} images={vehicleImages} itemTitle={item.title} />
        ) : null}
        {item.cat === 'vehicles' ? (
          <>
            <Text style={[s.h2, { textAlign }]}>{tMain('detail.routeFit')}</Text>
            <Text style={[s.p, { textAlign }]}>{vehicleRouteTipFor(item, tCat)}</Text>

          </>
        ) : null}

        {item.cat === 'vehicles' && item.vehicleModels?.length ? (
          <View>
            <View style={s.sectionHeader}>
              <Text style={[s.h2, { textAlign }]}>{tCat('vehicle.category.modelsHeading')}</Text>
              <Text style={s.galleryCount}>{tCat('vehicle.category.count', { count: item.vehicleCount ?? item.vehicleModels.length })}</Text>
            </View>
            <View style={s.tags}>
              {item.vehicleModels.map((model) => (
                <View key={model} style={s.tag}>
                  <Ionicons name="car-sport-outline" size={14} color={royalTheme.colors.gold} />
                  <Text style={s.tagText}>{model}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {nearbyHotels.length ? (
          <View>
            <View style={s.sectionHeader}>
              <Text style={[s.h2, { textAlign }]}>{tMain('detail.luxuryHotelsNearby')}</Text>
              <Text style={s.galleryCount}>{hasPremiumHotelAi ? tMain('detail.aiUnlocked') : tMain('detail.aiPreview')}</Text>
            </View>
            <View style={hasPremiumHotelAi ? s.aiUnlocked : s.aiLocked}>
              <Ionicons name={hasPremiumHotelAi ? 'sparkles-outline' : 'lock-closed-outline'} size={18} color={royalTheme.colors.gold} />
              <Text style={s.aiText}>{hasPremiumHotelAi ? tMain('detail.aiUnlockedText') : tMain('detail.aiLockedText')}</Text>
            </View>
            {nearbyHotels.map((hotel) => (
              <View key={hotel.id} style={s.hotelCard}>
                <View style={s.hotelRowTop}>
                  <View style={s.hotelIcon}><Ionicons name="bed-outline" size={22} color={royalTheme.colors.gold} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.rowTitle}>{hotel.name}</Text>
                    <Text style={s.rowSub}>{hotel.area}</Text>
                    <Text style={s.price}>{language === 'fr' ? 'Tarifs en direct sur Booking.com' : 'Live rates on Booking.com'}</Text>
                  </View>
                </View>
                <RoyalButton
                  label={bookingCtaLabel(language)}
                  icon="open-outline"
                  variant="outline"
                  onPress={() => void openBookingAffiliateUrl(hotel.bookingUrl)}
                  style={s.hotelButton}
                />
              </View>
            ))}
            <Text style={[s.disclaimer, { textAlign }]}>{tMain('detail.ratesDisclaimer')} {bookingAffiliateDisclosure(language)}</Text>
          </View>
        ) : null}

        {regionalTour ? (
          <View style={s.regionalSection}>
            <View style={s.intelGrid}>
              <Intel icon="sunny-outline" title={isFr ? 'Meilleure saison' : 'Best Season'} text={regionalTour.bestSeason} />
              <Intel icon="time-outline" title={isFr ? 'Durée' : 'Duration'} text={regionalTour.duration} />
              <Intel icon="git-branch-outline" title={isFr ? 'Itinéraire' : 'Route'} text={regionalTour.routeSummary} />
              <Intel icon="car-sport-outline" title={isFr ? 'Véhicule recommandé' : 'Recommended Vehicle'} text={regionalTour.recommendedVehicle} />
            </View>

            <Text style={[s.h2, { textAlign }]}>{isFr ? 'Itinéraire jour par jour' : 'Day-by-Day Route'}</Text>
            {regionalTour.dayByDay.map((day) => (
              <View key={day.day} style={s.tourDayCard}>
                <View style={s.tourDayHeader}>
                  <Text style={s.tourDayBadge}>{isFr ? `JOUR ${day.day}` : `DAY ${day.day}`}</Text>
                  <Text style={s.tourDayStay}>{day.stayArea}</Text>
                </View>
                <Text style={s.tourDayTitle}>{day.title}</Text>
                <Text style={s.tourDayLine}><Text style={s.tourDayLabel}>{isFr ? 'Matin : ' : 'Morning: '}</Text>{day.morning}</Text>
                <Text style={s.tourDayLine}><Text style={s.tourDayLabel}>{isFr ? 'Après-midi : ' : 'Afternoon: '}</Text>{day.afternoon}</Text>
                <Text style={s.tourDayLine}><Text style={s.tourDayLabel}>{isFr ? 'Soirée : ' : 'Evening: '}</Text>{day.evening}</Text>
              </View>
            ))}

            {regionalStops.length ? (
              <View>
                <Text style={[s.h2, { textAlign }]}>{isFr ? 'Étapes emblématiques de la région' : 'Signature Stops in This Region'}</Text>
                <View style={s.tags}>
                  {regionalStops.map((stop) => (
                    <Pressable
                      key={stop.id}
                      onPress={() => (onOpenPoi ? onOpenPoi(stop.id) : onViewOnMap?.(stop.id))}
                      style={s.tag}
                    >
                      <Ionicons name="location-outline" size={14} color={royalTheme.colors.gold} />
                      <Text style={s.tagText}>{stop.name}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            {regionalHotels.length ? (
              <View>
                <Text style={[s.h2, { textAlign }]}>{isFr ? 'Séjours sélectionnés sur ce parcours' : 'Curated Stays Along This Route'}</Text>
                {regionalHotels.map((hotel) => (
                  <View key={hotel.id} style={s.hotelCard}>
                    <View style={s.hotelRowTop}>
                      <View style={s.hotelIcon}><Ionicons name="bed-outline" size={22} color={royalTheme.colors.gold} /></View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.rowTitle}>{hotel.name}</Text>
                        <Text style={s.rowSub}>{hotel.area}</Text>
                        <Text style={s.price}>{language === 'fr' ? 'Tarifs en direct sur Booking.com' : 'Live rates on Booking.com'}</Text>
                      </View>
                    </View>
                    <RoyalButton
                      label={bookingCtaLabel(language)}
                      icon="open-outline"
                      variant="outline"
                      onPress={() => void openBookingAffiliateUrl(hotel.bookingUrl)}
                      style={s.hotelButton}
                    />
                  </View>
                ))}
                <Text style={[s.disclaimer, { textAlign }]}>{bookingAffiliateDisclosure(language)}</Text>
              </View>
            ) : null}

            <Text style={[s.h2, { textAlign }]}>{isFr ? 'Inclus dans le circuit' : 'Tour Inclusions'}</Text>
            <View style={s.tags}>
              {regionalTour.inclusions.map((inc) => (
                <View key={inc} style={s.tag}>
                  <Ionicons name="checkmark-circle-outline" size={14} color={royalTheme.colors.gold} />
                  <Text style={s.tagText}>{inc}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <Text style={[s.h2, { textAlign }]}>{tMain('detail.highlights')}</Text>
        <View style={s.tags}>
          {(regionalTour ? regionalTour.highlights : item.tags).map((tag) => (
            <View key={tag} style={s.tag}>
              <Ionicons name="checkmark" size={14} color={royalTheme.colors.gold} />
              <Text style={s.tagText}>{tag}</Text>
            </View>
          ))}
        </View>

        <View style={s.detailActionDock}>
          {item.cat === 'hotels' && item.bookingUrl ? (
            <>
              <RoyalButton label="Request Royal Quote" icon="paper-plane-outline" variant="outline" onPress={() => setInquiryOpen(true)} />
            </>
          ) : (
            <>
              <Text style={s.detailActionHint}>
                {item.cat === 'vehicles' ? tMain('detail.sticky.vehicleHint') : tMain('detail.sticky.defaultHint')}
              </Text>
              <RoyalButton label="Request Royal Quote" icon="paper-plane-outline" onPress={() => setInquiryOpen(true)} />
            </>
          )}
          <RoyalButton label={conciergeCta} icon="sparkles" variant="outline" onPress={onAskConcierge} />
        </View>

        <View style={s.detailSpacer} />
      </View>
      </Animated.ScrollView>
      <RoyalInquirySheet
        visible={inquiryOpen}
        title={item.title}
        summary={regionalTour ? `${regionalTour.routeSummary} · ${regionalTour.duration}` : `${item.sub} · ${item.desc}`}
        itemId={item.id}
        category={item.cat === 'destinations' ? 'destination' : item.cat === 'hotels' ? 'hotel' : item.cat === 'vehicles' ? 'vehicle' : 'package'}
        onClose={() => setInquiryOpen(false)}
      />
    </View>
  );
}

function VehicleSpecs({ item, tCat }: { item: Item; tCat: ReturnType<typeof createCatalogueTranslator> }) {
  return (
    <View style={s.vehicleSpecs}>
      {vehicleSpecsFor(item, tCat).map((spec) => (
        <View key={spec.label} style={s.vehicleSpecCard}>
          <Ionicons name={spec.icon} size={16} color={royalTheme.colors.gold} />
          <Text style={s.vehicleSpecText}>{spec.label}</Text>
        </View>
      ))}
    </View>
  );
}

function DestinationIntel({ item, tCat, tMain }: { item: Item; tCat: ReturnType<typeof createCatalogueTranslator>; tMain: (key: MainAppTranslationKey) => string }) {
  return (
    <View style={s.intelGrid}>
      <Intel icon="sunny-outline" title={tMain('detail.intel.bestTime')} text={seasonFor(item, tCat)} />
      <Intel icon="shield-checkmark-outline" title={tMain('detail.intel.safety')} text={safetyFor(item, tCat)} />
      <Intel icon="car-sport-outline" title={tMain('detail.intel.routeFit')} text={routeFor(item, tCat)} />
      <Intel icon="diamond-outline" title={tMain('detail.intel.royalTip')} text={royalTipFor(item, tCat)} />
    </View>
  );
}

function Intel({ icon, title, text }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string }) {
  return (
    <View style={s.intelCard}>
      <Ionicons name={icon} size={18} color={royalTheme.colors.gold} />
      <Text style={s.intelTitle}>{title}</Text>
      <Text style={s.intelText}>{text}</Text>
    </View>
  );
}

function Gallery({ title, count, images, itemTitle }: { title: string; count: string; images: { key: string; label: string; source: number }[]; itemTitle: string }) {
  return (
    <View>
      <View style={s.sectionHeader}>
        <Text style={s.h2}>{title}</Text>
        <Text style={s.galleryCount}>{count}</Text>
      </View>
      {images.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.gallery}>
          {images.map((image) => (
            <View key={image.key} style={s.galleryCard}>
              <RoyalFadeImage source={image.source} style={s.galleryImage} resizeMode="cover" />
              <Text style={s.galleryLabel}>{image.label}</Text>
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={s.pendingPanel}>
          <Ionicons name="shield-checkmark-outline" size={26} color={royalTheme.colors.gold} />
          <Text style={s.pendingTitle}>Exact images pending</Text>
          <Text style={s.pendingBody}>No image is shown here until a real local file is verified to match {itemTitle}.</Text>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 18, paddingTop: 12 },
  catalogueScroll: { paddingBottom: 28 },
  detailRoot: { flex: 1 },
  detailScroll: { paddingBottom: 36 },
  detailSpacer: { height: 40 },
  detailActionDock: {
    marginTop: 22,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: royalTheme.colors.borderStrong,
    backgroundColor: royalTheme.colors.surface,
    padding: 16,
    gap: 10,
  },
  detailActionHint: {
    color: royalTheme.colors.textFaint,
    fontSize: 11,
    textAlign: 'center',
    fontFamily: royalFonts.ui,
    lineHeight: 16,
  },
  regionalSection: { marginTop: 8, gap: 6 },
  tourDayCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    backgroundColor: royalTheme.colors.surface,
    padding: 14,
    marginTop: 10,
    gap: 5,
  },
  tourDayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tourDayBadge: { color: royalTheme.colors.goldSoft, fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 1.4 },
  tourDayStay: { color: royalTheme.colors.textFaint, fontSize: 11, fontFamily: royalFonts.uiBold },
  tourDayTitle: { color: royalTheme.colors.text, fontSize: 14, fontFamily: royalFonts.uiExtraBold, marginTop: 2 },
  tourDayLine: { color: royalTheme.colors.textMuted, fontSize: 12, lineHeight: 17, fontFamily: royalFonts.ui },
  tourDayLabel: { color: royalTheme.colors.gold, fontFamily: royalFonts.uiBold },
  rowPressable: { marginBottom: 10 },
  rowCard: { borderRadius: 18 },
  editorialPress: { marginBottom: 12 },
  editorialHero: { height: 208, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: royalTheme.colors.borderStrong },
  editorialHeroRadius: { borderRadius: 20,width:'100%',height:'100%' },
  editorialCopy: { position: 'absolute', left: 16, right: 16, bottom: 16 },
  editorialKicker: { color: royalTheme.colors.goldSoft, fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 2 },
  editorialTitle: { color: royalTheme.colors.text, fontSize: 22, fontFamily: royalFonts.display, marginTop: 6 },
  editorialSub: { color: 'rgba(255,255,255,0.78)', fontSize: 12, fontFamily: royalFonts.ui, marginTop: 5 },
  verifiedThumbBadge: {
    position: 'absolute',
    left: 6,
    top: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,18,15,0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: royalTheme.colors.borderStrong,
  },
  heroVerifiedRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10, flexWrap: 'wrap' },
  mapLink: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: royalTheme.radius.pill, borderWidth: 1, borderColor: royalTheme.colors.border, backgroundColor: 'rgba(0,18,15,0.55)' },
  mapLinkText: { color: royalTheme.colors.gold, fontSize: 11, fontFamily: royalFonts.uiExtraBold },
  vehicleSpecs: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14, marginBottom: 4 },
  vehicleSpecCard: {
    width: '47%',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    backgroundColor: royalTheme.colors.goldSurface,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  vehicleSpecText: { color: royalTheme.colors.text, fontSize: 11, fontFamily: royalFonts.uiExtraBold, flex: 1 },
  regionToggle: {flexDirection:'row',gap:6,alignItems:'center',minHeight:44,alignSelf:'flex-start',marginBottom:4},
  regionLabel: {color:royalTheme.colors.gold,fontFamily:royalFonts.uiSemiBold,fontSize:13},
  stay:{borderRadius:20,overflow:'hidden',marginBottom:14,backgroundColor:'#112f29',borderWidth:1,borderColor:'#25493f'},
  stayBody:{flex:1},property:{width:'100%',height:155},saveStay:{position:'absolute',top:7,right:7,width:44,height:44,borderRadius:22,alignItems:'center',justifyContent:'center',backgroundColor:'#031d18cc'},
  hotelControls:{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:12},filterButton:{borderWidth:1,borderRadius:24,borderColor:'#31564c',flexDirection:'row',gap:7,paddingHorizontal:14,minHeight:44,alignItems:'center'},
  small:{color:royalTheme.colors.text,fontFamily:royalFonts.uiSemiBold,fontSize:13},on:{backgroundColor:'#234b3f',borderColor:'#f1c575'},
  area:{color:'#c3d6cd',fontFamily:royalFonts.ui,fontSize:13,lineHeight:19},
  stayFoot:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',marginTop:3},
  resultGrid: {flexDirection:'row', flexWrap:'wrap', justifyContent:'space-between'},
  catalogueNote: {flexDirection:'row',alignItems:'center',gap:10,marginBottom:16,marginTop:3},
  row: {
    minHeight: 94,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 9,
  },
  thumbWrap: { width: 88, height: 74, borderRadius: 12, overflow: 'hidden', position: 'relative' },
  thumb: { width: '100%', height: '100%' },
  lockOverlay: { alignItems: 'center', justifyContent: 'center' },
  pendingBadge: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(0,18,15,0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: royalTheme.colors.borderStrong,
  },
  rowCopy: { flex: 1 },
  rowTitle: { color: royalTheme.colors.text, fontSize: 15, fontFamily: royalFonts.uiSemiBold },
  rowSub: { color: royalTheme.colors.textMuted, fontSize: 12, marginTop: 4, fontFamily: royalFonts.ui },
  price: { color: royalTheme.colors.gold, fontSize: 12, fontFamily: royalFonts.uiExtraBold, marginTop: 5 },


  heroTop: { paddingHorizontal: 18, paddingTop: 14, flexDirection: 'row', justifyContent: 'space-between' },
  heroActions: { flexDirection: 'row', gap: 10 },
  heroText: { position: 'absolute', left: 22, right: 22, bottom: 28 },
  heroKicker: { color: royalTheme.colors.goldSoft, fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 2 },
  heroTitle: { color: royalTheme.colors.text, fontSize: 28, fontFamily: royalFonts.display, marginTop: 7 },
  heroSub: { color: 'rgba(255,255,255,0.8)', marginTop: 7, fontFamily: royalFonts.ui },
  heroPills: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 11 },
  heroPill: {
    color: royalTheme.colors.goldOnDark,
    backgroundColor: royalTheme.colors.goldSoft,
    borderRadius: royalTheme.radius.pill,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 11,
    fontFamily: royalFonts.uiExtraBold,
  },
  heroPending: { color: royalTheme.colors.gold, marginTop: 8, fontSize: 12, fontFamily: royalFonts.uiExtraBold },
  body: { padding: 20, width:'100%',maxWidth:760,alignSelf:'center' },
  bigPrice: { color: royalTheme.colors.gold, fontSize: 19, fontFamily: royalFonts.uiExtraBold, marginBottom: 16 },
  h2: { color: royalTheme.colors.text, fontSize: 18, fontFamily: royalFonts.uiExtraBold, marginTop: 14 },
  p: { color: royalTheme.colors.textMuted, lineHeight: 21, marginTop: 8, fontFamily: royalFonts.ui },
  sectionHeader: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 8 },
  galleryCount: { color: royalTheme.colors.textFaint, fontSize: 11, fontFamily: royalFonts.uiExtraBold },
  gallery: { gap: 12, paddingTop: 12, paddingRight: 18 },
  galleryCard: { width: 190, borderRadius: 16, borderWidth: 1, borderColor: royalTheme.colors.border, backgroundColor: royalTheme.colors.surface, overflow: 'hidden' },
  galleryImage: { height: 118, width: '100%' },
  galleryLabel: { color: royalTheme.colors.text, fontSize: 12, fontFamily: royalFonts.uiExtraBold, lineHeight: 17, padding: 12 },
  pendingPanel: { borderRadius: 17, borderWidth: 1, borderColor: royalTheme.colors.border, backgroundColor: royalTheme.colors.goldSurface, padding: 16, marginTop: 12 },
  pendingTitle: { color: royalTheme.colors.text, fontSize: 15, fontFamily: royalFonts.uiExtraBold, marginTop: 10 },
  pendingBody: { color: royalTheme.colors.textMuted, fontSize: 12, lineHeight: 18, marginTop: 7, fontFamily: royalFonts.ui },
  intelGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  intelCard: { width: '48%', borderRadius: 17, borderWidth: 1, borderColor: royalTheme.colors.border, backgroundColor: royalTheme.colors.goldSurface, padding: 13 },
  intelTitle: { color: royalTheme.colors.text, fontSize: 13, fontFamily: royalFonts.uiExtraBold, marginTop: 7 },
  intelText: { color: royalTheme.colors.textMuted, fontSize: 11, lineHeight: 16, marginTop: 5, fontFamily: royalFonts.ui },
  aiLocked: { borderRadius: 15, borderWidth: 1, borderColor: royalTheme.colors.border, backgroundColor: royalTheme.colors.goldSurface, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, marginTop: 10 },
  aiUnlocked: { borderRadius: 15, borderWidth: 1, borderColor: royalTheme.colors.borderStrong, backgroundColor: royalTheme.colors.goldSurfaceStrong, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, marginTop: 10 },
  aiText: { color: royalTheme.colors.textMuted, flex:1,fontSize:13,lineHeight:19,fontFamily:royalFonts.ui },
  hotelCard: { borderRadius: 16, borderWidth: 1, borderColor: royalTheme.colors.border, backgroundColor: royalTheme.colors.surface, gap: 10, padding: 12, marginTop: 10 },
  hotelRowTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hotelIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: royalTheme.colors.goldSurface, alignItems: 'center', justifyContent: 'center' },
  hotelButton: { width: '100%', minHeight: 42 },
  disclaimer: { color: royalTheme.colors.textFaint, fontSize: 10, lineHeight: 15, marginTop: 10, fontFamily: royalFonts.ui },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: royalTheme.radius.pill, borderWidth: 1, borderColor: royalTheme.colors.border, backgroundColor: royalTheme.colors.goldSurface, paddingHorizontal: 10, paddingVertical: 7 },
  tagText: { color: royalTheme.colors.text, fontSize: 11, fontFamily: royalFonts.uiExtraBold },
});
