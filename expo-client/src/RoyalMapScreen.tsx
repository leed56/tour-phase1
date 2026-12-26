import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import { Image, ImageBackground, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MobilePressableScale } from './MobileAnimated';
import { MobileSkeletonPanel } from './MobileSkeleton';
import { RoyalFilterChips } from './components/RoyalFilterChips';
import { RoyalMapCanvas, type MapPoiPin } from './components/RoyalMapCanvas';
import { RoyalScreenHeader } from './components/RoyalScreenHeader';
import { RoyalVerifiedBadge } from './components/RoyalVerifiedBadge';
import { pois } from './PoiHotelVehicleData';
import { REGIONAL_FILTER_OPTIONS, poiMatchesRegion } from './regionalToursData';
import { getLocalizedRegionOptions } from './extraI18n';
import { getSubscriptionStatus, purchaseRoyalSubscription, restoreRoyalSubscription, type SubStatus } from './SubscriptionState';
import { SubscriptionPaywallScreen } from './SubscriptionPaywallScreen';
import { royalFonts } from './theme/royalFonts';
import { royalTheme } from './theme/royalTheme';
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

export function RoyalMapScreen({ onOpenPoi, highlightPoiId }: RoyalMapScreenProps) {
  const { language, selectedRegion, setSelectedRegion } = useAppSession();
  const tMap = createMapTranslator(language);
  const filters = mapFilterOptions(tMap);
  const [filter, setFilter] = useState<MapFilter>('all');
  const [activeId, setActiveId] = useState<string | null>(highlightPoiId ?? null);
  const [subStatus, setSubStatus] = useState<SubStatus>('free');
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => { getSubscriptionStatus().then(setSubStatus); }, []);
  useEffect(() => {
    if (highlightPoiId) setActiveId(highlightPoiId);
  }, [highlightPoiId]);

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

  const activePoi = useMemo(() => {
    const visibleIds = new Set(pins.map((p) => p.id));
    const match = activeId && visibleIds.has(activeId) ? pois.find((poi) => poi.id === activeId) : null;
    if (!match) return pins[0] ? pois.find((poi) => poi.id === pins[0].id) ?? null : null;
    return match;
  }, [activeId, pins]);

  const activeCover = activePoi ? getVerifiedPoiCoverImage(activePoi.id) : null;
  const activeLocked = Boolean(activePoi?.isSecret && subStatus === 'free');
  const verifiedCount = pins.filter((pin) => pin.verified).length;

  const handlePinSelect = (pin: MapPoiPin) => {
    if (pin.locked) {
      setShowPaywall(true);
      return;
    }
    setActiveId(pin.id);
  };

  if (showPaywall) {
    return (
      <SubscriptionPaywallScreen
        language={language}
        onSubscribe={async () => { if (await purchaseRoyalSubscription()) { setSubStatus('royal'); setShowPaywall(false); } }}
        onSkip={() => setShowPaywall(false)}
        onRestore={async () => { if (await restoreRoyalSubscription()) { setSubStatus('royal'); setShowPaywall(false); } }}
      />
    );
  }

  return (
    <View style={styles.root}>
      <RoyalScreenHeader title={tMap('map.title')} subtitle={tMap('map.subtitle')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <RoyalFilterChips options={filters} active={filter} onChange={setFilter} />
        <RoyalFilterChips options={getLocalizedRegionOptions(language)} active={selectedRegion} onChange={setSelectedRegion} />

        <View style={styles.statsRow}>
          <Text style={styles.statsText}>{tMap('map.stats', { count: pins.length, verified: verifiedCount })}</Text>
          <RoyalVerifiedBadge compact label={tMap('map.exactCoords')} />
        </View>

        <RoyalMapCanvas pois={pins} activeId={activePoi?.id ?? null} onSelect={handlePinSelect} />

        {activePoi ? (
          <MobilePressableScale onPress={() => (activeLocked ? setShowPaywall(true) : onOpenPoi(activePoi.id))}>
            <View style={styles.previewCard}>
              {activeCover && !activeLocked ? (
                <ImageBackground source={activeCover.source} style={styles.previewHero} imageStyle={styles.previewHeroRadius}>
                  <LinearGradient colors={['rgba(0,0,0,0.05)', 'rgba(0,18,15,0.88)']} style={StyleSheet.absoluteFill} />
                  {activeCover ? <View style={styles.previewBadge}><RoyalVerifiedBadge compact /></View> : null}
                </ImageBackground>
              ) : (
                <View style={[styles.previewHero, styles.previewHeroFallback]}>
                  {activeLocked ? (
                    <BlurView intensity={24} style={StyleSheet.absoluteFill}>
                      <View style={styles.lockCenter}>
                        <Ionicons name="lock-closed" size={28} color={royalTheme.colors.gold} />
                        <Text style={styles.lockText}>{tMap('map.royalMembersOnly')}</Text>
                      </View>
                    </BlurView>
                  ) : (
                    <Ionicons name="image-outline" size={28} color={royalTheme.colors.gold} />
                  )}
                </View>
              )}

              <View style={styles.previewBody}>
                <Text style={styles.previewKicker}>{activePoi.category.toUpperCase()} · {activePoi.area}</Text>
                <Text style={styles.previewTitle}>{activeLocked ? tMap('map.secretLocation') : activePoi.name}</Text>
                <Text style={styles.previewSub}>{formatProvinceLine(tMap, activePoi.province, activePoi.lat, activePoi.lng)}</Text>
                <Pressable
                  onPress={() => (activeLocked ? setShowPaywall(true) : onOpenPoi(activePoi.id))}
                  style={styles.openBtn}
                >
                  <Ionicons name="compass-outline" size={16} color="#080705" />
                  <Text style={styles.openBtnText}>{activeLocked ? tMap('map.unlockRoyal') : tMap('map.openPoi')}</Text>
                </Pressable>
              </View>
            </View>
          </MobilePressableScale>
        ) : null}

        <Text style={styles.note}>
          {Platform.OS === 'web' ? tMap('map.note.web') : tMap('map.note.native')}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 18, paddingTop: 12 },
  scroll: { paddingBottom: 130, gap: 12 },
  statsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  statsText: { color: royalTheme.colors.textMuted, fontSize: 11, fontFamily: royalFonts.uiSemiBold, flex: 1 },
  previewCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    backgroundColor: royalTheme.colors.surface,
    overflow: 'hidden',
    ...royalTheme.shadow,
  },
  previewHero: { height: 140 },
  previewHeroRadius: { width: '100%', height: '100%', borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  previewHeroFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: royalTheme.colors.goldSurface,
  },
  previewBadge: { position: 'absolute', top: 12, left: 12 },
  lockCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  lockText: { color: royalTheme.colors.gold, fontFamily: royalFonts.uiExtraBold, fontSize: 12 },
  previewBody: { padding: 14 },
  previewKicker: { color: royalTheme.colors.goldSoft, fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 1.5 },
  previewTitle: { color: royalTheme.colors.text, fontSize: 18, fontFamily: royalFonts.uiExtraBold, marginTop: 6 },
  previewSub: { color: royalTheme.colors.textMuted, fontSize: 11, fontFamily: royalFonts.ui, marginTop: 5 },
  openBtn: {
    marginTop: 12,
    height: 44,
    borderRadius: 14,
    backgroundColor: royalTheme.colors.gold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  openBtnText: { color: '#080705', fontFamily: royalFonts.uiExtraBold, fontSize: 13 },
  note: { color: royalTheme.colors.textFaint, fontSize: 10, lineHeight: 15, fontFamily: royalFonts.ui, textAlign: 'center', marginTop: 4 },
});
