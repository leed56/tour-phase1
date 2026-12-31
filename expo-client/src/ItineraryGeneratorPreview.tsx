import { ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { matchPoiIdFromText } from './conciergeUtils';
import { FREE_TIER_DAILY_LIMIT, getItineraryUsageCount, incrementItineraryUsageCount, setItineraryUsageCount } from './freeTierLimits';
import { buildMobileWhatsAppUrl, loadMobileBookingSettings, type MobileBookingSettings } from './mobileBookingSettings';
import { MobileSkeletonPanel } from './MobileSkeleton';
import { MobileFavorite } from './favorites';
import { MobileLanguage } from './mobileI18n';
import { getItineraryCopy } from './mobileScreenCopy';
import {
  budgetLabel,
  budgetLevelOptions,
  createItineraryTranslator,
  travelMonthLabel,
  travelMonthOptions,
  travelStyleLabel,
  travelStyleOptions,
  type BudgetLevelKey,
  type TravelMonthKey,
  type TravelStyleKey,
} from './itineraryI18n';
import {
  buildStyleDays,
  chauffeurNote,
  createDayContentTranslator,
  dayHeading,
  eveningNote,
  exportMetaLine,
  hotelNote,
  itineraryDisclaimer,
  morningNote,
  routeTitleSuffix,
} from './itineraryDayContent';
import { saveGeneratedItinerary } from './savedItineraries';
import { convertGeneratedItineraryToTrip, loadScopedTrips, saveScopedTrips, syncTripToCloud } from './tripPlannerService';
import { getAuthenticatedCrowdUser } from './crowdFeedService';
import { getSubscriptionStatus, purchaseRoyalSubscription, restoreRoyalSubscription, type SubStatus } from './SubscriptionState';
import { SubscriptionPaywallScreen } from './SubscriptionPaywallScreen';
import { buildLuxuryRouteSuggestions } from './TravelRecommendation';
import { generateTourismItineraryDetailed, type GeneratedItinerary } from './tourismApi';
import { loadMobileUser } from './AuthStorage';
import { submitBookingInquiryOnce } from './BookingStorage';
import { REGIONAL_FILTER_OPTIONS, getHotelsForRegion, getRegionalTourByKey, type RegionalTourKey } from './regionalToursData';
import { getExtraCopy, getLocalizedRegionOptions } from './extraI18n';
import { hotels as allHotels, pois as allPois } from './PoiHotelVehicleData';
import { RoyalButton } from './components/RoyalButton';
import { RoyalCard } from './components/RoyalCard';
import { useAppSession } from './navigation/AppSessionContext';
import { royalFonts } from './theme/royalFonts';
import { royalTheme } from './theme/royalTheme';
import type { GeneratedItineraryDay } from './tourismApi';

type TravelStyle = TravelStyleKey;
type BudgetLevel = BudgetLevelKey;
type TravelMonth = TravelMonthKey;

const stylesList = travelStyleOptions;
const budgetOptions = budgetLevelOptions;
const monthOptions = travelMonthOptions();
const daysOptions = [3, 5, 7, 10];
const travelerOptions = [1, 2, 4, 6];
const startLocations = ['Colombo', 'Negombo', 'Kandy', 'Galle'];
const costRange: Record<BudgetLevel, string> = { premium: 'USD 180-350 / day', luxury: 'USD 350-750 / day', 'ultra-luxury': 'USD 750+ / day' };
const totalRange: Record<BudgetLevel, string> = { premium: 'USD 900-1,750', luxury: 'USD 1,750-3,750', 'ultra-luxury': 'USD 3,750+' };
const hotelPlan: Record<TravelStyle, string[]> = {
  'Royal Heritage': ['Shangri-La Colombo', 'Water Garden Sigiriya', 'Kings Pavilion Kandy', 'Cape Weligama'],
  'Coast & Safari': ['Galle Fort Hotel', 'Cape Weligama', 'Wild Coast Tented Lodge', 'Anantara Kalutara'],
  'Tea Country': ['Kings Pavilion Kandy', 'Ceylon Tea Trails', '98 Acres Resort', 'Jetwing St. Andrews'],
  'Family Comfort': ['Shangri-La Colombo', 'Cinnamon Bentota Beach', 'Amaya Hills Kandy', 'Heritance Negombo'],
};

function interestsForStyle(style: TravelStyle) {
  if (style === 'Coast & Safari') return ['beaches', 'safari', 'wildlife', 'villa stay', 'seafood'];
  if (style === 'Tea Country') return ['tea country', 'hill country', 'scenic train', 'cool climate', 'boutique stays'];
  if (style === 'Family Comfort') return ['family friendly', 'slow route', 'private van', 'beach comfort', 'short travel distances'];
  return ['heritage', 'luxury hotels', 'private guide', 'culture', 'Sigiriya'];
}

function localItineraryFromStyle(
  style: TravelStyle,
  days: string[][],
  savedBoost: string,
  tDay: ReturnType<typeof createDayContentTranslator>,
  regionKey: 'all' | RegionalTourKey,
  tripDays: number,
  hotelsForPlan: string[],
): GeneratedItinerary {
  const regionalTour = regionKey !== 'all' ? getRegionalTourByKey(regionKey) : undefined;
  if (regionalTour) {
    const regionalDays: GeneratedItineraryDay[] = Array.from({ length: tripDays }, (_, index) => {
      const template = regionalTour.dayByDay[index % regionalTour.dayByDay.length];
      return {
        day: index + 1,
        title: index < regionalTour.dayByDay.length ? template.title : `${regionalTour.shortName} Leisure & Extension`,
        morning: template.morning,
        afternoon: template.afternoon,
        evening: template.evening,
        hotelSuggestion: hotelsForPlan[index % hotelsForPlan.length] || template.stayArea,
        chauffeurNote: regionalTour.recommendedVehicle,
      };
    });
    return {
      title: `${regionalTour.title} (${tripDays} Days)`,
      summary: `${regionalTour.subtitle} ${savedBoost}`,
      days: regionalDays,
      suggestedPois: regionalTour.poiIds,
      estimatedStyle: `${regionalTour.shortName} · ${style}`,
      disclaimer: itineraryDisclaimer(tDay),
    };
  }
  return {
    title: `${style} Route`,
    summary: savedBoost,
    days: days.map(([, title, text], index) => ({
      day: index + 1,
      title,
      morning: morningNote(tDay),
      afternoon: text,
      evening: eveningNote(tDay),
      hotelSuggestion: hotelNote(tDay, hotelsForPlan[index % hotelsForPlan.length] || hotelsForPlan[0]),
      chauffeurNote: chauffeurNote(tDay),
    })),
    suggestedPois: [],
    estimatedStyle: style,
    disclaimer: itineraryDisclaimer(tDay),
  };
}

function isRealGeminiResult(itinerary: GeneratedItinerary | null, status: 'idle' | 'live' | 'fallback') {
  const combined = `${itinerary?.title || ''} ${itinerary?.summary || ''} ${itinerary?.disclaimer || ''}`.toLowerCase();
  const fallbackWords = ['quota', 'fallback', 'temporarily unavailable', 'unavailable', 'local preview'];
  return status === 'live' && !!itinerary && !fallbackWords.some((word) => combined.includes(word));
}

export function ItineraryGeneratorPreview({
  favorites = [],
  language = 'en',
  onOpenPoi,
}: {
  favorites?: MobileFavorite[];
  language?: MobileLanguage;
  onOpenPoi?: (poiId: string) => void;
}) {
  const copy = getItineraryCopy(language);
  const { tMain, textAlign, rowDirection, selectedRegion, setSelectedRegion } = useAppSession();
  const t = useMemo(() => createItineraryTranslator(language), [language]);
  const tDay = useMemo(() => createDayContentTranslator(language), [language]);
  const [regionKey, setRegionKey] = useState<'all' | RegionalTourKey>(selectedRegion);
  const [style, setStyle] = useState<TravelStyle>('Royal Heritage');
  const [tripDays, setTripDays] = useState(5);
  const [travelers, setTravelers] = useState(2);
  const [budgetLevel, setBudgetLevel] = useState<BudgetLevel>('luxury');
  const [startLocation, setStartLocation] = useState('Colombo');
  const [travelMonth, setTravelMonth] = useState<TravelMonth>('Flexible');
  const [halalFriendly, setHalalFriendly] = useState(false);
  const [familyFriendly, setFamilyFriendly] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteSent, setQuoteSent] = useState(false);
  const [quoteSubmitting, setQuoteSubmitting] = useState(false);
  const [quoteReference, setQuoteReference] = useState<string | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [quoteNotice, setQuoteNotice] = useState<string | null>(null);
  const [quoteEmail, setQuoteEmail] = useState('');
  const [quotePhone, setQuotePhone] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved' | 'failed'>('idle');
  const [apiItinerary, setApiItinerary] = useState<GeneratedItinerary | null>(null);
  const [apiStatus, setApiStatus] = useState<'idle' | 'live' | 'fallback'>('idle');
  const [subStatus, setSubStatus] = useState<SubStatus>('free');
  const [generationCount, setGenerationCount] = useState(0);
  const [showPaywall, setShowPaywall] = useState(false);
  const [usedLocalFallback, setUsedLocalFallback] = useState(false);
  const [bookingSettings, setBookingSettings] = useState<MobileBookingSettings | null>(null);

  useEffect(() => {
    async function checkSub() {
      const status = await getSubscriptionStatus();
      setSubStatus(status);
      setGenerationCount(await getItineraryUsageCount());
    }
    void checkSub();
  }, []);

  useEffect(() => {
    loadMobileBookingSettings().then(setBookingSettings);
  }, []);

  const generationsRemaining = subStatus === 'royal' ? null : Math.max(0, FREE_TIER_DAILY_LIMIT - generationCount);
  const liveAiBlocked = subStatus === 'free' && generationCount >= FREE_TIER_DAILY_LIMIT;

  const suggestions = useMemo(() => buildLuxuryRouteSuggestions(favorites, language), [favorites, language]);
  const days = useMemo(() => buildStyleDays(tDay, style, tripDays), [tDay, style, tripDays]);
  const savedBoost = favorites.length > 0
    ? t('itinerary.savedBoost', { count: favorites.length })
    : t('itinerary.noSavedBoost');
  const activeRegionalTour = regionKey !== 'all' ? getRegionalTourByKey(regionKey) : undefined;
  const proposalTitle = apiItinerary?.title || (activeRegionalTour ? `${activeRegionalTour.title} (${tripDays}D)` : `${travelStyleLabel(t, style)}${routeTitleSuffix(tDay)}`);
  const proposalSummary = apiItinerary?.summary || (activeRegionalTour ? activeRegionalTour.subtitle : savedBoost);
  const selectedHotels = useMemo(() => {
    if (activeRegionalTour) {
      const regionHotels = getHotelsForRegion(activeRegionalTour.region, allHotels, allPois).slice(0, 4).map((h) => h.name);
      if (regionHotels.length) return regionHotels;
    }
    return hotelPlan[style];
  }, [activeRegionalTour, style]);
  const routeOverviewText = activeRegionalTour
    ? activeRegionalTour.routeSummary
    : style === 'Coast & Safari'
      ? `${startLocation} → Galle Fort → Mirissa → Yala National Park`
      : style === 'Tea Country'
        ? `${startLocation} → Kandy → Nuwara Eliya → Scenic Train → Ella`
        : `${startLocation} → Sigiriya → Kandy → South Coast`;
  const proposalLabel = isRealGeminiResult(apiItinerary, apiStatus) ? t('itinerary.liveProposal') : t('itinerary.fallbackProposal');
  const itineraryDays: GeneratedItineraryDay[] = useMemo(() => {
    if (apiItinerary?.days?.length) return apiItinerary.days.slice(0, tripDays);
    return days.map(([, title, afternoon], index) => ({
      day: index + 1,
      title,
      morning: morningNote(tDay),
      afternoon,
      evening: eveningNote(tDay),
      hotelSuggestion: hotelNote(tDay, selectedHotels[index % selectedHotels.length] || selectedHotels[0]),
      chauffeurNote: chauffeurNote(tDay),
    }));
  }, [apiItinerary, days, tripDays, selectedHotels, tDay]);
  const disclaimerText = apiItinerary?.disclaimer || itineraryDisclaimer(tDay);

  const resetOutput = () => {
    setGenerated(false);
    setQuoteOpen(false);
    setQuoteSent(false);
    setQuoteReference(null);
    setQuoteError(null);
    setQuoteNotice(null);
    setApiItinerary(null);
    setApiStatus('idle');
    setSaveStatus('idle');
  };

  const runGenerate = async () => {
    resetOutput();
    setUsedLocalFallback(false);
    setIsGenerating(true);

    let result: GeneratedItinerary | null = null;
    let status: 'idle' | 'live' | 'fallback' = 'fallback';

    if (!liveAiBlocked) {
      const regionInterests = activeRegionalTour
        ? [`${activeRegionalTour.title}`, `Sri Lanka ${activeRegionalTour.region} region`, activeRegionalTour.routeSummary]
        : [];
      const apiRes = await generateTourismItineraryDetailed({
        language,
        days: tripDays,
        travelers,
        budgetLevel,
        interests: [...regionInterests, ...interestsForStyle(style), halalFriendly ? 'halal friendly' : '', familyFriendly ? 'family friendly' : ''].filter(Boolean),
        startLocation,
        halalFriendly,
        familyFriendly,
      });
      if (apiRes.ok) {
        result = apiRes.data;
        // Preserve exact server source: never disguise curated_fallback as live Gemini AI.
        status = apiRes.source === 'gemini' ? 'live' : 'fallback';
        const quotaConsumed = apiRes.quota?.consumed ?? (status === 'live');
        if (subStatus === 'free') {
          if (apiRes.quota && apiRes.quota.limit > 0 && apiRes.quota.remaining >= 0) {
            const used = Math.max(0, apiRes.quota.limit - apiRes.quota.remaining);
            setGenerationCount(used);
            await setItineraryUsageCount(used);
          } else if (status === 'live' && quotaConsumed) {
            const newCount = await incrementItineraryUsageCount();
            setGenerationCount(newCount);
          }
        }
      } else if (apiRes.code === 'QUOTA_EXCEEDED' || apiRes.code === 'ANON_QUOTA_EXCEEDED') {
        if (apiRes.quota?.limit && apiRes.quota.limit > 0) setGenerationCount(apiRes.quota.limit);
        setShowPaywall(true);
        setIsGenerating(false);
        return;
      }
    }

    if (!result) {
      result = localItineraryFromStyle(style, days, savedBoost, tDay, regionKey, tripDays, selectedHotels);
      status = 'fallback';
      setUsedLocalFallback(true);
    }

    setApiItinerary(result);
    setApiStatus(status);
    setGenerated(true);
    setIsGenerating(false);
  };

  const runSave = async () => {
    if (!generated || isSaving) return;
    setIsSaving(true);
    const itinerary = apiItinerary || localItineraryFromStyle(style, days, savedBoost, tDay, regionKey, tripDays, selectedHotels);
    const exactSource = apiStatus === 'live' ? 'gemini' : usedLocalFallback ? 'local' : 'curated_fallback';
    const saved = await saveGeneratedItinerary({ itinerary, language, style: `${travelStyleLabel(t, style)} · ${tripDays} days · ${budgetLabel(t, budgetLevel)} · ${startLocation}`, source: exactSource });
    if (saved) {
      const uid = getAuthenticatedCrowdUser()?.uid || 'guest';
      const existing = await loadScopedTrips(uid);
      const newTrip = convertGeneratedItineraryToTrip({
        itinerary,
        scopeId: uid,
        travelers,
        startLocation,
        budget: budgetLevel,
        regions: activeRegionalTour ? [activeRegionalTour.shortName] : [],
        source: exactSource,
      });
      await saveScopedTrips(uid, [newTrip, ...existing]);
      if (uid !== 'guest') void syncTripToCloud(uid, newTrip);
    }
    setSaveStatus(saved ? 'saved' : 'failed');
    setIsSaving(false);
  };

  const openQuote = () => {
    if (!generated) {
      void runGenerate();
      return;
    }
    loadMobileUser()
      .then((u) => {
        if (u?.contact && !quoteEmail) setQuoteEmail(u.contact);
        if (u?.phone && !quotePhone) setQuotePhone(u.phone);
      })
      .catch(() => undefined);
    setQuoteOpen(true);
  };

  const sendQuote = async () => {
    if (quoteSubmitting || quoteSent) return;
    const user = await loadMobileUser().catch(() => null);
    const email = quoteEmail.trim();
    const phone = quotePhone.trim();
    if (!email && !phone) {
      setQuoteError(
        language === 'fr'
          ? 'Veuillez saisir votre e-mail ou téléphone pour recevoir le devis.'
          : 'Please enter your email or phone/WhatsApp number so our team can respond.',
      );
      return;
    }
    setQuoteSubmitting(true);
    setQuoteError(null);
    setQuoteNotice(null);
    try {
      const uid = getAuthenticatedCrowdUser()?.uid || 'guest';
      const itemId = activeRegionalTour?.id || `itinerary-${style.toLowerCase().replace(/\s+/g, '-')}`;
      const res = await submitBookingInquiryOnce(
        {
          intentKey: `itinerary_quote_${itemId}_${tripDays}_${budgetLevel}_${travelMonth}`,
          itemId,
          itemTitle: proposalTitle,
          category: 'itinerary',
          source: 'mobile-itinerary-quote',
          price: totalRange[budgetLevel],
          name: user?.name || 'Guest Traveler',
          email,
          phone,
          date: travelMonthLabel(t, travelMonth),
          travelers: String(travelers),
          note: buildQuoteMessage(),
        },
        uid,
      );
      if (!res.ok) {
        setQuoteError(res.error || 'Could not confirm receipt. Your draft is saved so you can retry safely.');
        return;
      }
      setQuoteSent(true);
      setQuoteReference(res.referenceNumber);
    } finally {
      setQuoteSubmitting(false);
    }
  };

  const buildQuoteMessage = () =>
    `Ceylon Royal Travels quote request\n${proposalTitle}\n${tripDays} days · ${travelers} travelers · ${budgetLabel(t, budgetLevel)}\nStart: ${startLocation}\nTravel: ${travelMonthLabel(t, travelMonth)}\nHotels: ${selectedHotels.join(', ')}`;

  const openWhatsApp = () => {
    const number = bookingSettings?.whatsappNumber || '94714938118';
    Linking.openURL(buildMobileWhatsAppUrl(number, buildQuoteMessage()))
      .then(() => setQuoteNotice(language === 'fr' ? 'Brouillon WhatsApp ouvert — non envoyé tant que vous ne confirmez pas.' : 'WhatsApp draft opened — not submitted or booked until you send it.'))
      .catch(() => setQuoteError(language === 'fr' ? 'Impossible d’ouvrir WhatsApp.' : 'Could not open WhatsApp on this device.'));
  };

  const openEmail = () => {
    const email = bookingSettings?.contactEmail || 'inquiry@disruptive.lk';
    const subject = encodeURIComponent(`Quote request: ${proposalTitle}`);
    const body = encodeURIComponent(buildQuoteMessage());
    Linking.openURL(`mailto:${email}?subject=${subject}&body=${body}`)
      .then(() => setQuoteNotice(language === 'fr' ? 'Brouillon e-mail ouvert — non envoyé tant que vous ne confirmez pas.' : 'Email draft opened — not submitted or booked until you send it.'))
      .catch(() => setQuoteError(language === 'fr' ? 'Impossible d’ouvrir la messagerie.' : 'Could not open your email app on this device.'));
  };

  if (showPaywall) return <SubscriptionPaywallScreen language={language} onSubscribe={() => { setSubStatus('royal'); setShowPaywall(false); }} onSkip={() => setShowPaywall(false)} onRestore={() => { setSubStatus('royal'); setShowPaywall(false); }} />;

  return (
    <View style={screenStyles.panel}>
      <ImageBackground source={require('../assets/home/ella.png')} style={screenStyles.heroCard} imageStyle={{width:'100%',height:'100%'}}>
        <LinearGradient colors={['#00181416','#001814e8']} style={StyleSheet.absoluteFill}/>
        <Text style={[screenStyles.routeKicker,{textAlign}]}>{t('itinerary.kicker')}</Text>
        <Text style={[screenStyles.title,{textAlign}]}>{language==='en'?'Design your journey':copy.title}</Text>
        <View style={[screenStyles.metaGrid, { flexDirection: rowDirection }]}>
          <MetaPill icon="calendar" label={t('itinerary.metaDays', { count: tripDays })} />
          <MetaPill icon="people" label={t('itinerary.metaTravelers', { count: travelers })} />
          <MetaPill icon="diamond" label={budgetLabel(t, budgetLevel)} />
        </View>
      </ImageBackground>

      {subStatus === 'free' && (
        <View style={screenStyles.gatingBanner}>
          <Ionicons name="lock-closed" size={14} color="#ffd275" />
          <Text style={screenStyles.gatingBannerText}>
            {liveAiBlocked
              ? tMain('freeTier.itineraryLimit')
              : tMain('freeTier.itineraryRemaining').replace('{count}', String(generationsRemaining))}
          </Text>
          <Pressable onPress={() => setShowPaywall(true)}><Text style={screenStyles.gatingBannerLink}>{t('itinerary.upgrade')}</Text></Pressable>
        </View>
      )}

      <Text style={[screenStyles.sectionTitle, { textAlign }]}>{getExtraCopy(language).chooseRegion}</Text>
      <View style={[screenStyles.chips, { flexDirection: rowDirection }]}>
        {getLocalizedRegionOptions(language).map((option) => (
          <Pressable
            key={option.key}
            onPress={() => {
              setRegionKey(option.key);
              setSelectedRegion(option.key);
              resetOutput();
            }}
            style={[screenStyles.chip, regionKey === option.key && screenStyles.chipActive]}
          >
            <Text style={[screenStyles.chipText, regionKey === option.key && screenStyles.chipTextActive, { textAlign }]}>
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={[screenStyles.sectionTitle, { textAlign }]}>{t('itinerary.chooseStyle')}</Text>
      <View style={[screenStyles.chips, { flexDirection: rowDirection }]}>{stylesList.map((item) => <Pressable key={item} onPress={() => { setStyle(item); resetOutput(); }} style={[screenStyles.chip, style === item && screenStyles.chipActive]}><Text style={[screenStyles.chipText, style === item && screenStyles.chipTextActive, { textAlign }]}>{travelStyleLabel(t, item)}</Text></Pressable>)}</View>

      <RoyalCard style={screenStyles.controlPanel} contentStyle={screenStyles.controlContent}>
        <Text style={[screenStyles.sectionTitleSmall, { textAlign }]}>{t('itinerary.tripControls')}</Text>
        <ControlGroup label={t('itinerary.days')} values={daysOptions.map(String)} active={`${tripDays}`} onPick={(value) => { setTripDays(Number(value)); resetOutput(); }} rowDirection={rowDirection} textAlign={textAlign} />
        <ControlGroup label={t('itinerary.travelers')} values={travelerOptions.map(String)} active={`${travelers}`} onPick={(value) => { setTravelers(Number(value)); resetOutput(); }} rowDirection={rowDirection} textAlign={textAlign} />
        <ControlGroup label={t('itinerary.startCity')} values={startLocations} active={startLocation} onPick={(value) => { setStartLocation(value); resetOutput(); }} rowDirection={rowDirection} textAlign={textAlign} />
        <ControlGroup label={t('itinerary.budgetLevel')} values={budgetOptions.map((item) => budgetLabel(t, item))} active={budgetLabel(t, budgetLevel)} onPick={(value) => { const next = budgetOptions.find((item) => budgetLabel(t, item) === value) || 'luxury'; setBudgetLevel(next); resetOutput(); }} rowDirection={rowDirection} textAlign={textAlign} />
        <View style={[screenStyles.toggleRow, { flexDirection: rowDirection }]}><TogglePill label={t('itinerary.halalFriendly')} active={halalFriendly} onPress={() => { setHalalFriendly(!halalFriendly); resetOutput(); }} /><TogglePill label={t('itinerary.familyFriendly')} active={familyFriendly} onPress={() => { setFamilyFriendly(!familyFriendly); resetOutput(); }} /></View>
      </RoyalCard>

      <RoyalButton label={isGenerating ? t('itinerary.generating') : t('itinerary.generate', { days: tripDays })} icon="sparkles" onPress={runGenerate} style={isGenerating ? screenStyles.disabledButton : undefined} />

      {isGenerating ? <MobileSkeletonPanel /> : null}

      {generated && !isGenerating ? (
        <View style={screenStyles.generatedBox}>
          {usedLocalFallback ? (
            <View style={screenStyles.fallbackBanner}>
              <Ionicons name="sparkles-outline" size={16} color="#8a5b10" />
              <Text style={screenStyles.fallbackBannerText}>{t('itinerary.fallbackBanner')}</Text>
            </View>
          ) : null}
          <ExportSummaryCard
            label={proposalLabel}
            title={proposalTitle}
            summary={proposalSummary}
            startLocation={startLocation}
            tripDays={tripDays}
            travelers={travelers}
            budget={budgetLabel(t, budgetLevel)}
            estimate={totalRange[budgetLevel]}
            metaLine={exportMetaLine(tDay, startLocation, tripDays, travelers)}
            textAlign={textAlign}
          />
          <View style={[screenStyles.proposalStats, { flexDirection: rowDirection }]}>
            <ProposalStat label={t('itinerary.labelRoute')} value={startLocation} />
            <ProposalStat label={t('itinerary.labelStyle')} value={budgetLabel(t, budgetLevel)} />
            <ProposalStat label={t('itinerary.labelEstimate')} value={costRange[budgetLevel]} />
          </View>
          <JourneyOverview
            t={t}
            hotels={selectedHotels}
            total={totalRange[budgetLevel]}
            route={routeOverviewText}
          />
          <Text style={[screenStyles.sectionTitleSmall, { textAlign, marginTop: 8, color: '#0b241f' }]}>{t('itinerary.dayByDay')}</Text>
          {itineraryDays.map((day) => (
            <DayCard
              key={`day-${day.day}`}
              day={day}
              onOpenPoi={onOpenPoi}
              t={t}
              tDay={tDay}
            />
          ))}
          <Text style={[screenStyles.disclaimer, { textAlign }]}>{disclaimerText || t('itinerary.disclaimer')}</Text>
          <View style={[screenStyles.actionRow, { flexDirection: rowDirection }]}>
            <RoyalButton
              label={saveStatus === 'saved' ? t('itinerary.saved') : saveStatus === 'failed' ? t('itinerary.retrySave') : t('itinerary.save')}
              icon={saveStatus === 'saved' ? 'checkmark-circle' : 'bookmark-outline'}
              variant="outline"
              onLight
              onPress={runSave}
              disabled={isSaving}
              style={screenStyles.actionButton}
            />
            <RoyalButton label={t('itinerary.requestQuote')} icon="mail" onPress={openQuote} style={screenStyles.actionButton} />
          </View>
        </View>
      ) : null}

      {quoteOpen && <View style={screenStyles.quotePanel}>
        <View style={[screenStyles.quoteHeader, { flexDirection: rowDirection }]}><Ionicons name="sparkles" size={22} color="#ffd275" /><View style={{ flex: 1 }}><Text style={[screenStyles.quotePanelKicker, { textAlign }]}>{t('itinerary.quoteKicker')}</Text><Text style={[screenStyles.quotePanelTitle, { textAlign }]}>{t('itinerary.quoteTitle')}</Text></View></View>
        <Text style={[screenStyles.quotePanelText, { textAlign }]}>{t('itinerary.quoteText')}</Text>
        <ControlGroup label={t('itinerary.travelWindow')} values={monthOptions.map((item) => travelMonthLabel(t, item))} active={travelMonthLabel(t, travelMonth)} onPick={(value) => { const next = monthOptions.find((item) => travelMonthLabel(t, item) === value) || 'Flexible'; setTravelMonth(next); }} rowDirection={rowDirection} textAlign={textAlign} />
        <View style={screenStyles.leadSummary}><QuoteLine label={t('itinerary.labelProposal')} value={proposalTitle} /><QuoteLine label={t('itinerary.labelTravelers')} value={t('itinerary.metaTravelers', { count: travelers })} /><QuoteLine label={t('itinerary.labelBudget')} value={totalRange[budgetLevel]} /><QuoteLine label={t('itinerary.labelHotels')} value={selectedHotels.slice(0, 2).join(' · ')} /></View>
        <TextInput
          value={quoteEmail}
          onChangeText={setQuoteEmail}
          placeholder={language === 'fr' ? 'Votre e-mail' : 'Your email (e.g. name@example.com)'}
          placeholderTextColor="rgba(255,255,255,0.45)"
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!quoteSent && !quoteSubmitting}
          style={screenStyles.quoteInput}
        />
        <TextInput
          value={quotePhone}
          onChangeText={setQuotePhone}
          placeholder={language === 'fr' ? 'Téléphone / WhatsApp (optionnel si e-mail fourni)' : 'Phone / WhatsApp (optional if email provided)'}
          placeholderTextColor="rgba(255,255,255,0.45)"
          keyboardType="phone-pad"
          editable={!quoteSent && !quoteSubmitting}
          style={screenStyles.quoteInput}
        />
        {quoteError ? <Text style={screenStyles.quoteErrorText}>{quoteError}</Text> : null}
        {quoteNotice ? <Text style={screenStyles.quoteNoticeText}>{quoteNotice}</Text> : null}
        {quoteSent && quoteReference ? (
          <Text style={screenStyles.quoteConfirmedText}>
            {language === 'fr' ? `Réf. : ${quoteReference} — En attente de confirmation.` : `Ref: ${quoteReference} — Pending team confirmation.`}
          </Text>
        ) : null}
        <View style={[screenStyles.quoteActions, { flexDirection: rowDirection }]}><Pressable onPress={openWhatsApp} style={screenStyles.whatsappButton}><Ionicons name="logo-whatsapp" color="#07140f" size={18} /><Text style={screenStyles.whatsappText}>{t('itinerary.whatsApp')}</Text></Pressable><Pressable onPress={openEmail} style={screenStyles.emailButton}><Ionicons name="mail" color="#ffd275" size={18} /><Text style={screenStyles.emailText}>{t('itinerary.email')}</Text></Pressable></View>
        <Pressable disabled={quoteSubmitting || quoteSent} onPress={() => void sendQuote()} style={[screenStyles.submitLeadButton, (quoteSubmitting || quoteSent) && { opacity: 0.7 }]}><Text style={screenStyles.submitLeadText}>{quoteSubmitting ? (language === 'fr' ? 'Envoi...' : 'Sending...') : quoteSent ? (quoteReference ? `Confirmed (${quoteReference})` : t('itinerary.quotePrepared')) : (language === 'fr' ? 'Envoyer la demande de devis' : 'Send quote request')}</Text></Pressable>
      </View>}

      <Text style={[screenStyles.sectionTitle, { textAlign }]}>{copy.smartRoutes}</Text>
      {suggestions.slice(0, 2).map((route) => <View key={route.id} style={screenStyles.suggestionCard}><Text style={[screenStyles.routeKicker, { textAlign }]}>{route.theme} · {route.days} {copy.days}</Text><Text style={[screenStyles.routeTitle, { textAlign }]}>{route.title}</Text><Text style={[screenStyles.routeText, { textAlign }]}>{route.subtitle}</Text><Text style={[screenStyles.goldText, { textAlign }]}>{route.matchingPOIs.length} {copy.matchedPois}</Text></View>)}
    </View>
  );
}

function MetaPill({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) { return <View style={screenStyles.metaPill}><Ionicons name={icon} size={14} color={royalTheme.colors.goldSoft} /><Text style={screenStyles.metaText}>{label}</Text></View>; }
function ProposalStat({ label, value }: { label: string; value: string }) { return <View style={screenStyles.proposalStat}><Text style={screenStyles.proposalStatLabel}>{label}</Text><Text style={screenStyles.proposalStatValue}>{value}</Text></View>; }
function QuoteLine({ label, value }: { label: string; value: string }) { return <View style={screenStyles.quoteLine}><Text style={screenStyles.quoteLineLabel}>{label}</Text><Text style={screenStyles.quoteLineValue}>{value}</Text></View>; }
function JourneyOverview({ t, hotels, total, route }: { t: ReturnType<typeof createItineraryTranslator>; hotels: string[]; total: string; route: string }) {
  return (
    <View style={screenStyles.overviewCard}>
      <Text style={screenStyles.overviewKicker}>{t('itinerary.journeyOverview')}</Text>
      <Text style={screenStyles.overviewText}>{t('itinerary.routeLine', { route })}</Text>
      <Text style={screenStyles.overviewText}>{t('itinerary.totalLine', { total })}</Text>
      <Text style={screenStyles.overviewText}>{t('itinerary.hotelsLine', { hotels: hotels.join(' · ') })}</Text>
    </View>
  );
}
function ExportSummaryCard({
  label,
  title,
  summary,
  budget,
  estimate,
  metaLine,
  textAlign,
}: {
  label: string;
  title: string;
  summary: string;
  startLocation: string;
  tripDays: number;
  travelers: number;
  budget: string;
  estimate: string;
  metaLine: string;
  textAlign: 'left' | 'right';
}) {
  return (
    <View style={screenStyles.exportCard}>
      <Text style={[screenStyles.routeKickerDark, { textAlign }]}>{label}</Text>
      <Text style={[screenStyles.proposalTitle, { textAlign }]}>{title}</Text>
      <Text style={[screenStyles.proposalText, { textAlign }]}>{summary}</Text>
      <View style={screenStyles.exportMeta}>
        <Text style={screenStyles.exportMetaText}>{metaLine}</Text>
        <Text style={screenStyles.exportMetaGold}>{budget} · {estimate}</Text>
      </View>
    </View>
  );
}

function DayCard({ day, onOpenPoi, t, tDay }: { day: GeneratedItineraryDay; onOpenPoi?: (poiId: string) => void; t: ReturnType<typeof createItineraryTranslator>; tDay: ReturnType<typeof createDayContentTranslator> }) {
  const blob = `${day.title} ${day.morning} ${day.afternoon} ${day.evening || ''}`;
  const poiId = matchPoiIdFromText(blob);
  return (
    <View style={screenStyles.dayCard}>
      <View style={screenStyles.dayNumber}><Text style={screenStyles.dayNumberText}>{String(day.day).padStart(2, '0')}</Text></View>
      <View style={{ flex: 1 }}>
        <Text style={screenStyles.day}>{dayHeading(tDay, day.day)}</Text>
        <Text style={screenStyles.dayTitle}>{day.title}</Text>
        <Text style={screenStyles.timeLabel}>{t('itinerary.morning')}</Text>
        <Text style={screenStyles.timeText}>{day.morning}</Text>
        <Text style={screenStyles.timeLabel}>{t('itinerary.afternoon')}</Text>
        <Text style={screenStyles.timeText}>{day.afternoon}</Text>
        {day.evening ? <><Text style={screenStyles.timeLabel}>{t('itinerary.evening')}</Text><Text style={screenStyles.timeText}>{day.evening}</Text></> : null}
        {day.hotelSuggestion ? <><Text style={screenStyles.timeLabel}>{t('itinerary.hotelRec')}</Text><Text style={screenStyles.timeText}>{day.hotelSuggestion}</Text></> : null}
        {day.chauffeurNote ? <><Text style={screenStyles.timeLabel}>{t('itinerary.chauffeur')}</Text><Text style={screenStyles.timeText}>{day.chauffeurNote}</Text></> : null}
        {poiId && onOpenPoi ? (
          <Pressable onPress={() => onOpenPoi(poiId)} style={screenStyles.poiLink}>
            <Ionicons name="compass-outline" size={14} color="#8a5b10" />
            <Text style={screenStyles.poiLinkText}>{t('itinerary.openPoi')}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
function ControlGroup({ label, values, active, onPick, rowDirection, textAlign }: { label: string; values: string[]; active: string; onPick: (value: string) => void; rowDirection: 'row' | 'row-reverse'; textAlign: 'left' | 'right' }) { return <View><Text style={[screenStyles.controlLabel, { textAlign }]}>{label}</Text><View style={[screenStyles.chips, { flexDirection: rowDirection }]}>{values.map((item) => <ControlChip key={item} label={item} active={active === item} onPress={() => onPick(item)} />)}</View></View>; }
function ControlChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) { return <Pressable onPress={onPress} style={[screenStyles.controlChip, active && screenStyles.controlChipActive]}><Text style={[screenStyles.controlChipText, active && screenStyles.controlChipTextActive]}>{label}</Text></Pressable>; }
function TogglePill({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) { return <Pressable onPress={onPress} style={[screenStyles.togglePill, active && screenStyles.togglePillActive]}><Ionicons name={active ? 'checkmark-circle' : 'ellipse-outline'} size={15} color={active ? '#080705' : '#d4af37'} /><Text style={[screenStyles.toggleText, active && screenStyles.toggleTextActive]}>{label}</Text></Pressable>; }

const screenStyles = StyleSheet.create({
  panel: { gap: 15, paddingBottom: 42 }, heroCard: { borderRadius:22,overflow:'hidden',padding:17,minHeight:185,justifyContent:'flex-end',gap:5 }, heroContent: { padding: 18 }, topRow: { gap: 14, alignItems: 'flex-start' }, iconCircle: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, borderColor: 'rgba(212,175,55,0.28)', backgroundColor: 'rgba(212,175,55,0.08)', alignItems: 'center', justifyContent: 'center' }, title: { color: '#fff', fontSize: 26, fontFamily: royalFonts.display },
  exportCard: { borderRadius: 22, borderWidth: 1, borderColor: '#d8b45a', backgroundColor: '#fff8eb', padding: 16, marginBottom: 4 },
  exportMeta: { marginTop: 12, gap: 4 },
  exportMetaText: { color: '#2d1f0b', fontSize: 12, fontFamily: royalFonts.uiSemiBold },
  exportMetaGold: { color: '#8a5b10', fontSize: 12, fontFamily: royalFonts.uiExtraBold },
  disclaimer: { color: '#7a5316', fontSize: 11, lineHeight: 16, marginTop: 14, fontFamily: royalFonts.ui },
  actionButton: { flex: 1 },
  poiLink: { marginTop: 10, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, borderWidth: 1, borderColor: '#d8b45a', backgroundColor: '#fff3d7', paddingHorizontal: 10, paddingVertical: 6 },
  poiLinkText: { color: '#8a5b10', fontSize: 11, fontFamily: royalFonts.uiExtraBold },
  fallbackBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 14, borderWidth: 1, borderColor: '#d8b45a', backgroundColor: '#fff3d7', padding: 10, marginBottom: 10 },
  fallbackBannerText: { color: '#8a5b10', fontSize: 11, lineHeight: 16, flex: 1, fontFamily: royalFonts.uiSemiBold },
  quoteInput: { marginTop: 10, minHeight: 46, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(244,183,68,0.28)', backgroundColor: 'rgba(255,255,255,0.06)', color: '#fff', paddingHorizontal: 12, fontSize: 13 },
  quoteErrorText: { color: '#ffb4a2', fontSize: 12, fontWeight: '700', marginTop: 8 },
  quoteNoticeText: { color: '#ffd275', fontSize: 12, fontWeight: '600', marginTop: 8 },
  quoteConfirmedText: { color: '#20efe3', fontSize: 12, fontWeight: '800', marginTop: 8 }, text: { color: 'rgba(255,255,255,0.66)', fontSize: 13, lineHeight: 21, marginTop: 8 }, metaGrid: { flexWrap: 'wrap', gap: 8, marginTop: 16 }, metaPill: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(244,183,68,0.18)', backgroundColor: 'rgba(244,183,68,0.08)', paddingHorizontal: 10, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 5 }, metaText: { color: royalTheme.colors.goldSoft, fontSize: 11, fontWeight: '900' }, sectionTitle: { color: '#fff', fontSize: 18, fontWeight: '900', marginTop: 6 }, sectionTitleSmall: { color: '#fff', fontSize: 15, fontWeight: '900' }, chips: { flexWrap: 'wrap', gap: 8, marginTop: 10 }, chip: { minHeight:44,justifyContent:'center',borderRadius:999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 12, paddingVertical: 9 }, chipActive: { borderColor: 'rgba(212,175,55,0.70)', backgroundColor: 'rgba(212,175,55,0.14)' }, chipText: { color: 'rgba(255,255,255,0.60)', fontSize: 11, fontWeight: '900' }, chipTextActive: { color: '#d4af37' }, controlPanel: { borderRadius: 24 }, controlContent: { padding: 16 }, controlLabel: { color: 'rgba(255,255,255,0.72)', fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1, marginTop: 13 }, controlChip: { minWidth:44,minHeight:44,alignItems:'center',justifyContent:'center',borderRadius:999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 11, paddingVertical: 8 }, controlChipActive: { borderColor: 'rgba(212,175,55,0.70)', backgroundColor: 'rgba(212,175,55,0.16)' }, controlChipText: { color: 'rgba(255,255,255,0.58)', fontSize: 11, fontWeight: '900' }, controlChipTextActive: { color: '#d4af37' }, toggleRow: { flexWrap: 'wrap', gap: 8, marginTop: 16 }, togglePill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(212,175,55,0.22)', backgroundColor: 'rgba(212,175,55,0.08)', paddingHorizontal: 12, paddingVertical: 9 }, togglePillActive: { backgroundColor: '#d4af37', borderColor: '#d4af37' }, toggleText: { color: '#d4af37', fontSize: 11, fontWeight: '900' }, toggleTextActive: { color: '#080705' }, disabledButton: { opacity: 0.72 }, generatedBox: { marginTop: 4, borderRadius: 28, borderWidth: 1, borderColor: '#e4b94e', backgroundColor: '#fff0cf', padding: 18, shadowColor: '#000', shadowOffset: { width: 0, height: 14 }, shadowOpacity: 0.22, shadowRadius: 24, elevation: 10 }, routeKicker: { color: '#d4af37', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '900' }, routeKickerDark: { color: '#8a5b10', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '900' }, routeTitle: { color: '#fff', fontSize: 19, fontWeight: '900', marginTop: 8 }, routeText: { color: 'rgba(255,255,255,0.62)', fontSize: 13, lineHeight: 20, marginTop: 5 }, proposalTitle: { color: '#120d05', fontSize: 23, fontWeight: '900', marginTop: 8 }, proposalText: { color: '#2d1f0b', fontSize: 13, lineHeight: 20, marginTop: 5, fontWeight: '800' }, proposalStats: { flexWrap: 'wrap', gap: 8, marginTop: 14 }, proposalStat: { flexGrow: 1, borderRadius: 16, backgroundColor: '#ead8b7', padding: 10 }, proposalStatLabel: { color: '#7a5316', fontSize: 9, fontWeight: '900', textTransform: 'uppercase' }, proposalStatValue: { color: '#120d05', fontSize: 12, fontWeight: '900', marginTop: 3 }, overviewCard: { marginTop: 14, borderRadius: 18, borderWidth: 1, borderColor: '#d8b45a', backgroundColor: '#fff8eb', padding: 13 }, overviewKicker: { color: '#8a5b10', fontSize: 10, fontWeight: '900', letterSpacing: 1.6 }, overviewText: { color: '#120d05', fontSize: 12, lineHeight: 18, marginTop: 6, fontWeight: '800' }, goldText: { color: '#d4af37', fontSize: 12, fontWeight: '900', marginTop: 9 }, dayCard: { marginTop: 14, borderRadius: 22, backgroundColor: '#fff8eb', padding: 14, flexDirection: 'row', gap: 12, borderWidth: 1, borderColor: '#ead8b7' }, dayNumber: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#120d05', alignItems: 'center', justifyContent: 'center' }, dayNumberText: { color: '#ffd275', fontWeight: '900', fontSize: 13 }, day: { color: '#8a5b10', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '900' }, dayTitle: { color: '#120d05', fontSize: 16, fontWeight: '900', marginTop: 5 }, timeLabel: { color: '#8a5b10', fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1, marginTop: 10 }, timeText: { color: '#120d05', fontSize: 12, lineHeight: 18, marginTop: 3, fontWeight: '800' }, actionRow: { gap: 10, marginTop: 16 }, saveButton: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 16, borderWidth: 1, borderColor: '#cfa749', backgroundColor: '#fff3d7', flexDirection: 'row' }, saveText: { color: '#120d05', fontWeight: '900', fontSize: 12 }, quoteButton: { flex: 1.3, minHeight: 50, alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 16, backgroundColor: '#120d05', flexDirection: 'row' }, quoteText: { color: '#ffd275', fontWeight: '900', fontSize: 12 }, quotePanel: { borderRadius: 26, borderWidth: 1, borderColor: 'rgba(244,183,68,0.38)', backgroundColor: '#06241e', padding: 16 }, quoteHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 }, quotePanelKicker: { color: '#d4af37', fontSize: 10, fontWeight: '900', letterSpacing: 1.8 }, quotePanelTitle: { color: '#fff', fontSize: 18, fontWeight: '900', marginTop: 3 }, quotePanelText: { color: 'rgba(255,255,255,0.68)', fontSize: 12, lineHeight: 18, marginTop: 10 }, leadSummary: { marginTop: 14, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.06)', padding: 12, gap: 10 }, quoteLine: { gap: 3 }, quoteLineLabel: { color: '#d4af37', fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 }, quoteLineValue: { color: '#fff', fontSize: 12, fontWeight: '800', lineHeight: 17 }, quoteActions: { flexDirection: 'row', gap: 10, marginTop: 14 }, whatsappButton: { flex: 1, minHeight: 48, borderRadius: 16, backgroundColor: '#d4af37', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, whatsappText: { color: '#07140f', fontSize: 13, fontWeight: '900' }, emailButton: { flex: 1, minHeight: 48, borderRadius: 16, backgroundColor: '#120d05', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, emailText: { color: '#ffd275', fontSize: 13, fontWeight: '900' }, submitLeadButton: { marginTop: 10, minHeight: 42, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(244,183,68,0.28)', alignItems: 'center', justifyContent: 'center' }, submitLeadText: { color: '#ffd275', fontSize: 12, fontWeight: '900' }, suggestionCard: { marginTop: 12, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(255,255,255,0.05)', padding: 15 }, gatingBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(244,183,68,0.12)', borderWidth: 1, borderColor: 'rgba(244,183,68,0.3)', borderRadius: 12, padding: 10, gap: 6, flexWrap: 'wrap' }, gatingBannerText: { color: '#fff', fontSize: 12, fontWeight: '700' }, gatingBannerLink: { color: '#f4b744', fontSize: 12, fontWeight: '900', textDecorationLine: 'underline' },
});
