import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { MobileFavorite } from './favorites';
import { MobileLanguage } from './mobileI18n';
import { getItineraryCopy } from './mobileScreenCopy';
import { saveGeneratedItinerary } from './savedItineraries';
import { getSubscriptionStatus, setSubscriptionStatus, type SubStatus } from './SubscriptionState';
import { SubscriptionPaywallScreen } from './SubscriptionPaywallScreen';
import { buildLuxuryRouteSuggestions } from './TravelRecommendation';
import { GeneratedItinerary, generateTourismItinerary } from './tourismApi';
import { RoyalButton } from './components/RoyalButton';
import { RoyalCard } from './components/RoyalCard';
import { royalTheme } from './theme/royalTheme';

type TravelStyle = 'Royal Heritage' | 'Coast & Safari' | 'Tea Country' | 'Family Comfort';
type BudgetLevel = 'premium' | 'luxury' | 'ultra-luxury';
type TravelMonth = 'This month' | 'Next month' | 'Flexible';

const stylesList: TravelStyle[] = ['Royal Heritage', 'Coast & Safari', 'Tea Country', 'Family Comfort'];
const daysOptions = [3, 5, 7, 10];
const travelerOptions = [1, 2, 4, 6];
const startLocations = ['Colombo', 'Negombo', 'Kandy', 'Galle'];
const budgetOptions: BudgetLevel[] = ['premium', 'luxury', 'ultra-luxury'];
const monthOptions: TravelMonth[] = ['This month', 'Next month', 'Flexible'];

const arabicStyleLabels: Record<TravelStyle, string> = {
  'Royal Heritage': 'تراث ملكي',
  'Coast & Safari': 'الساحل والسفاري',
  'Tea Country': 'بلاد الشاي',
  'Family Comfort': 'راحة العائلة',
};
const budgetLabels: Record<BudgetLevel, string> = { premium: 'Premium', luxury: 'Luxury', 'ultra-luxury': 'Ultra Luxury' };
const costRange: Record<BudgetLevel, string> = { premium: 'USD 180-350 / day', luxury: 'USD 350-750 / day', 'ultra-luxury': 'USD 750+ / day' };
const totalRange: Record<BudgetLevel, string> = { premium: 'USD 900-1,750', luxury: 'USD 1,750-3,750', 'ultra-luxury': 'USD 3,750+' };
const hotelPlan: Record<TravelStyle, string[]> = {
  'Royal Heritage': ['Shangri-La Colombo', 'Water Garden Sigiriya', 'Kings Pavilion Kandy', 'Cape Weligama'],
  'Coast & Safari': ['Galle Fort Hotel', 'Cape Weligama', 'Wild Coast Tented Lodge', 'Anantara Kalutara'],
  'Tea Country': ['Kings Pavilion Kandy', 'Ceylon Tea Trails', '98 Acres Resort', 'Jetwing St. Andrews'],
  'Family Comfort': ['Shangri-La Colombo', 'Cinnamon Bentota Beach', 'Amaya Hills Kandy', 'Heritance Negombo'],
};

function makeDays(style: TravelStyle, rtl = false) {
  if (rtl) return [['اليوم 1', 'وصول VIP إلى كولومبو', 'استقبال المطار، دخول فاخر وعشاء عند الغروب'], ['اليوم 2', 'تراث سيجيريا الملكي', 'دليل خاص، صعود وقت الشروق وإقامة بوتيك'], ['اليوم 3', 'طريق ثقافي إلى كاندي', 'زيارة المعبد، طريق جميل وفندق في المرتفعات']];
  if (style === 'Coast & Safari') return [['Day 1', 'Galle Fort boutique arrival', 'Private transfer, fort walk, ocean dinner'], ['Day 2', 'South coast villa stay', 'Mirissa or Bentota beach, spa and sunset'], ['Day 3', 'Yala safari luxury camp', 'Private jeep safari, wildlife guide and camp dinner']];
  if (style === 'Tea Country') return [['Day 1', 'Kandy cultural welcome', 'Temple visit, garden walk and luxury hotel'], ['Day 2', 'Tea estate bungalow', 'Scenic drive, tea tasting and cool weather stay'], ['Day 3', 'Ella slow luxury', 'Nine Arch Bridge, viewpoints and relaxed dining']];
  if (style === 'Family Comfort') return [['Day 1', 'Colombo soft arrival', 'Airport pickup, easy check-in and family dinner'], ['Day 2', 'Kandy family route', 'Short cultural stops, private van and child-friendly hotel'], ['Day 3', 'Bentota beach comfort', 'Slow beach day, pool villa and optional boat safari']];
  return [['Day 1', 'Colombo VIP arrival', 'Airport meet, luxury check-in and sunset dining'], ['Day 2', 'Sigiriya royal heritage', 'Private guide, sunrise climb and boutique stay'], ['Day 3', 'Kandy culture route', 'Temple visit, scenic drive and hill-country hotel']];
}

function interestsForStyle(style: TravelStyle) {
  if (style === 'Coast & Safari') return ['beaches', 'safari', 'wildlife', 'villa stay', 'seafood'];
  if (style === 'Tea Country') return ['tea country', 'hill country', 'scenic train', 'cool climate', 'boutique stays'];
  if (style === 'Family Comfort') return ['family friendly', 'slow route', 'private van', 'beach comfort', 'short travel distances'];
  return ['heritage', 'luxury hotels', 'private guide', 'culture', 'Sigiriya'];
}

function localItineraryFromStyle(style: TravelStyle, days: string[][], savedBoost: string): GeneratedItinerary {
  return {
    title: `${style} Route`,
    summary: savedBoost,
    days: days.map(([day, title, text], index) => ({ day: index + 1, title, morning: day, afternoon: text, evening: '', hotelSuggestion: 'Suggested stay: boutique luxury hotel or private villa matched to route pace.', chauffeurNote: 'Chauffeur note: keep private transfer windows relaxed with scenic rest stops.' })),
    suggestedPois: [],
    estimatedStyle: style,
    disclaimer: 'Local preview itinerary. Final availability must be checked before booking.',
  };
}

function isRealGeminiResult(itinerary: GeneratedItinerary | null, status: 'idle' | 'live' | 'fallback') {
  const combined = `${itinerary?.title || ''} ${itinerary?.summary || ''} ${itinerary?.disclaimer || ''}`.toLowerCase();
  const fallbackWords = ['quota', 'fallback', 'temporarily unavailable', 'unavailable', 'local preview'];
  return status === 'live' && !!itinerary && !fallbackWords.some((word) => combined.includes(word));
}

export function ItineraryGeneratorPreview({ favorites = [], language = 'en' }: { favorites?: MobileFavorite[]; language?: MobileLanguage }) {
  const copy = getItineraryCopy(language);
  const isRTL = language === 'ar';
  const textAlign = isRTL ? 'right' : 'left';
  const rowDirection = isRTL ? 'row-reverse' : 'row';
  const [style, setStyle] = useState<TravelStyle>('Royal Heritage');
  const [tripDays, setTripDays] = useState(5);
  const [travelers, setTravelers] = useState(2);
  const [budgetLevel, setBudgetLevel] = useState<BudgetLevel>('luxury');
  const [startLocation, setStartLocation] = useState('Colombo');
  const [travelMonth, setTravelMonth] = useState<TravelMonth>('Flexible');
  const [halalFriendly, setHalalFriendly] = useState(true);
  const [familyFriendly, setFamilyFriendly] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteSent, setQuoteSent] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved' | 'failed'>('idle');
  const [apiItinerary, setApiItinerary] = useState<GeneratedItinerary | null>(null);
  const [apiStatus, setApiStatus] = useState<'idle' | 'live' | 'fallback'>('idle');
  const [subStatus, setSubStatus] = useState<SubStatus>('free');
  const [messageCount, setMessageCount] = useState(0);
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => {
    async function checkSub() {
      const status = await getSubscriptionStatus();
      setSubStatus(status);
      const countRaw = await AsyncStorage.getItem('ceylon_free_messages_count');
      setMessageCount(countRaw ? Number(countRaw) : 0);
    }
    void checkSub();
  }, []);

  const suggestions = useMemo(() => buildLuxuryRouteSuggestions(favorites), [favorites]);
  const days = useMemo(() => makeDays(style, isRTL), [style, isRTL]);
  const savedBoost = favorites.length > 0 ? `${favorites.length} saved places used as preference signals.` : 'No saved places yet. Save POIs/hotels to personalize this route.';
  const proposalTitle = apiItinerary?.title || `${isRTL ? arabicStyleLabels[style] : style} Route`;
  const proposalSummary = apiItinerary?.summary || savedBoost;
  const firstDay = apiItinerary?.days?.[0];
  const secondDay = apiItinerary?.days?.[1];
  const fallbackOne = days[0];
  const fallbackTwo = days[1];
  const selectedHotels = hotelPlan[style];
  const proposalLabel = isRealGeminiResult(apiItinerary, apiStatus) ? 'LIVE GEMINI PROPOSAL' : 'CURATED FALLBACK PROPOSAL';

  const resetOutput = () => {
    setGenerated(false);
    setQuoteOpen(false);
    setQuoteSent(false);
    setApiItinerary(null);
    setApiStatus('idle');
    setSaveStatus('idle');
  };

  const runGenerate = async () => {
    if (subStatus === 'free' && messageCount >= 3) {
      setShowPaywall(true);
      return;
    }
    resetOutput();
    setIsGenerating(true);
    const result = await generateTourismItinerary({ language, days: tripDays, travelers, budgetLevel, interests: [...interestsForStyle(style), halalFriendly ? 'halal friendly' : '', familyFriendly ? 'family friendly' : ''].filter(Boolean), startLocation, halalFriendly, familyFriendly });
    if (subStatus === 'free') {
      const newCount = messageCount + 1;
      setMessageCount(newCount);
      await AsyncStorage.setItem('ceylon_free_messages_count', String(newCount));
    }
    if (result) {
      setApiItinerary(result);
      setApiStatus(isRealGeminiResult(result, 'live') ? 'live' : 'fallback');
    } else {
      setApiStatus('fallback');
    }
    setGenerated(true);
    setIsGenerating(false);
  };

  const runSave = async () => {
    if (!generated || isSaving) return;
    setIsSaving(true);
    const itinerary = apiItinerary || localItineraryFromStyle(style, days, savedBoost);
    const saved = await saveGeneratedItinerary({ itinerary, language, style: `${style} · ${tripDays} days · ${budgetLabels[budgetLevel]} · ${startLocation}`, source: isRealGeminiResult(apiItinerary, apiStatus) ? 'gemini' : 'fallback' });
    setSaveStatus(saved ? 'saved' : 'failed');
    setIsSaving(false);
  };

  const openQuote = () => {
    if (!generated) {
      void runGenerate();
      return;
    }
    setQuoteOpen(true);
  };

  const sendQuote = () => {
    setQuoteSent(true);
  };

  const openWhatsApp = () => {
    const message = `Ceylon Royal Travels quote request%0A${proposalTitle}%0A${tripDays} days · ${travelers} travelers · ${budgetLabels[budgetLevel]}%0AStart: ${startLocation}%0ATravel: ${travelMonth}`;
    Linking.openURL(`https://wa.me/?text=${message}`).catch(() => setQuoteSent(true));
  };

  const openEmail = () => {
    const subject = encodeURIComponent(`Quote request: ${proposalTitle}`);
    const body = encodeURIComponent(`${tripDays} days · ${travelers} travelers · ${budgetLabels[budgetLevel]}\nStart city: ${startLocation}\nTravel window: ${travelMonth}\nHotels: ${selectedHotels.join(', ')}\nEstimated budget: ${totalRange[budgetLevel]}`);
    Linking.openURL(`mailto:?subject=${subject}&body=${body}`).catch(() => setQuoteSent(true));
  };

  if (showPaywall) return <SubscriptionPaywallScreen onSubscribe={async () => { await setSubscriptionStatus('royal'); setSubStatus('royal'); setShowPaywall(false); }} onSkip={() => setShowPaywall(false)} onRestore={async () => { await setSubscriptionStatus('royal'); setSubStatus('royal'); setShowPaywall(false); }} />;

  return (
    <View style={screenStyles.panel}>
      <RoyalCard variant="emerald" style={screenStyles.heroCard} contentStyle={screenStyles.heroContent}>
        <View style={[screenStyles.topRow, { flexDirection: rowDirection }]}>
          <View style={screenStyles.iconCircle}><Ionicons name="map" size={28} color={royalTheme.colors.gold} /></View>
          <View style={{ flex: 1 }}>
            <Text style={[screenStyles.routeKicker, { textAlign }]}>ROYAL ITINERARY PROPOSAL</Text>
            <Text style={[screenStyles.title, { textAlign }]}>{copy.title}</Text>
            <Text style={[screenStyles.text, { textAlign }]}>Generate a private Sri Lanka route with hotels, chauffeur notes, safety tips and quote-ready planning.</Text>
          </View>
        </View>
        <View style={[screenStyles.metaGrid, { flexDirection: rowDirection }]}><MetaPill icon="calendar" label={`${tripDays} days`} /><MetaPill icon="people" label={`${travelers} travelers`} /><MetaPill icon="diamond" label={budgetLabels[budgetLevel]} /></View>
      </RoyalCard>

      {subStatus === 'free' && <View style={screenStyles.gatingBanner}><Ionicons name="lock-closed" size={14} color="#ffd275" /><Text style={screenStyles.gatingBannerText}>Free plan: {messageCount}/3 generations today.</Text><Pressable onPress={() => setShowPaywall(true)}><Text style={screenStyles.gatingBannerLink}>Upgrade</Text></Pressable></View>}

      <Text style={[screenStyles.sectionTitle, { textAlign }]}>{isRTL ? 'اختر نمط السفر' : 'Choose travel style'}</Text>
      <View style={[screenStyles.chips, { flexDirection: rowDirection }]}>{stylesList.map((item) => <Pressable key={item} onPress={() => { setStyle(item); resetOutput(); }} style={[screenStyles.chip, style === item && screenStyles.chipActive]}><Text style={[screenStyles.chipText, style === item && screenStyles.chipTextActive, { textAlign }]}>{isRTL ? arabicStyleLabels[item] : item}</Text></Pressable>)}</View>

      <RoyalCard style={screenStyles.controlPanel} contentStyle={screenStyles.controlContent}>
        <Text style={[screenStyles.sectionTitleSmall, { textAlign }]}>{isRTL ? 'تفاصيل الرحلة' : 'Trip controls'}</Text>
        <ControlGroup label={isRTL ? 'عدد الأيام' : 'Days'} values={daysOptions.map(String)} active={`${tripDays}`} onPick={(value) => { setTripDays(Number(value)); resetOutput(); }} rowDirection={rowDirection} textAlign={textAlign} />
        <ControlGroup label={isRTL ? 'المسافرون' : 'Travelers'} values={travelerOptions.map(String)} active={`${travelers}`} onPick={(value) => { setTravelers(Number(value)); resetOutput(); }} rowDirection={rowDirection} textAlign={textAlign} />
        <ControlGroup label={isRTL ? 'نقطة البداية' : 'Start city'} values={startLocations} active={startLocation} onPick={(value) => { setStartLocation(value); resetOutput(); }} rowDirection={rowDirection} textAlign={textAlign} />
        <ControlGroup label={isRTL ? 'مستوى الميزانية' : 'Budget level'} values={budgetOptions.map((item) => budgetLabels[item])} active={budgetLabels[budgetLevel]} onPick={(value) => { const next = budgetOptions.find((item) => budgetLabels[item] === value) || 'luxury'; setBudgetLevel(next); resetOutput(); }} rowDirection={rowDirection} textAlign={textAlign} />
        <View style={[screenStyles.toggleRow, { flexDirection: rowDirection }]}><TogglePill label={isRTL ? 'حلال' : 'Halal friendly'} active={halalFriendly} onPress={() => { setHalalFriendly(!halalFriendly); resetOutput(); }} /><TogglePill label={isRTL ? 'عائلي' : 'Family friendly'} active={familyFriendly} onPress={() => { setFamilyFriendly(!familyFriendly); resetOutput(); }} /></View>
      </RoyalCard>

      <RoyalButton label={isGenerating ? 'Generating with AI...' : `Generate ${tripDays}-day proposal`} icon="sparkles" onPress={runGenerate} style={isGenerating ? screenStyles.disabledButton : undefined} />

      {generated && <View style={screenStyles.generatedBox}>
        <Text style={[screenStyles.routeKickerDark, { textAlign }]}>{proposalLabel}</Text>
        <Text style={[screenStyles.proposalTitle, { textAlign }]}>{proposalTitle}</Text>
        <Text style={[screenStyles.proposalText, { textAlign }]}>{proposalSummary}</Text>
        <View style={[screenStyles.proposalStats, { flexDirection: rowDirection }]}><ProposalStat label="Route" value={startLocation} /><ProposalStat label="Style" value={budgetLabels[budgetLevel]} /><ProposalStat label="Estimate" value={costRange[budgetLevel]} /></View>
        <JourneyOverview hotels={selectedHotels} total={totalRange[budgetLevel]} route={`${startLocation} → Sigiriya → Kandy → South Coast`} />
        <SimpleDay dayNumber="01" title={firstDay?.title || fallbackOne[1]} morning={firstDay?.morning || fallbackOne[0]} afternoon={firstDay?.afternoon || fallbackOne[2]} hotel={firstDay?.hotelSuggestion || selectedHotels[0]} chauffeur={firstDay?.chauffeurNote || 'Private chauffeur with scenic comfort stops.'} />
        <SimpleDay dayNumber="02" title={secondDay?.title || fallbackTwo[1]} morning={secondDay?.morning || fallbackTwo[0]} afternoon={secondDay?.afternoon || fallbackTwo[2]} hotel={secondDay?.hotelSuggestion || selectedHotels[1]} chauffeur={secondDay?.chauffeurNote || 'Flexible timing with rest stops and luggage support.'} />
        <View style={[screenStyles.actionRow, { flexDirection: rowDirection }]}><Pressable onPress={runSave} disabled={isSaving} style={screenStyles.saveButton}>{isSaving ? <ActivityIndicator size="small" color="#d4af37" /> : <Ionicons name={saveStatus === 'saved' ? 'checkmark-circle' : 'bookmark'} size={17} color="#d4af37" />}<Text style={screenStyles.saveText}>{saveStatus === 'saved' ? 'Saved' : saveStatus === 'failed' ? 'Retry save' : 'Save'}</Text></Pressable><Pressable onPress={openQuote} style={screenStyles.quoteButton}><Ionicons name="mail" size={17} color="#ffd275" /><Text style={screenStyles.quoteText}>Request quote</Text></Pressable></View>
      </View>}

      {quoteOpen && <View style={screenStyles.quotePanel}>
        <View style={screenStyles.quoteHeader}><Ionicons name="sparkles" size={22} color="#ffd275" /><View style={{ flex: 1 }}><Text style={screenStyles.quotePanelKicker}>ROYAL QUOTE REQUEST</Text><Text style={screenStyles.quotePanelTitle}>Send this itinerary to the travel desk</Text></View></View>
        <Text style={screenStyles.quotePanelText}>A consultant can verify hotels, chauffeur availability, tickets, halal dining and final route timing before confirmation.</Text>
        <ControlGroup label="Travel window" values={monthOptions} active={travelMonth} onPick={(value) => setTravelMonth(value as TravelMonth)} rowDirection="row" textAlign="left" />
        <View style={screenStyles.leadSummary}><QuoteLine label="Proposal" value={proposalTitle} /><QuoteLine label="Travelers" value={`${travelers} travelers`} /><QuoteLine label="Budget" value={totalRange[budgetLevel]} /><QuoteLine label="Hotels" value={selectedHotels.slice(0, 2).join(' · ')} /></View>
        <View style={screenStyles.quoteActions}><Pressable onPress={openWhatsApp} style={screenStyles.whatsappButton}><Ionicons name="logo-whatsapp" color="#07140f" size={18} /><Text style={screenStyles.whatsappText}>WhatsApp</Text></Pressable><Pressable onPress={openEmail} style={screenStyles.emailButton}><Ionicons name="mail" color="#ffd275" size={18} /><Text style={screenStyles.emailText}>Email</Text></Pressable></View>
        <Pressable onPress={sendQuote} style={screenStyles.submitLeadButton}><Text style={screenStyles.submitLeadText}>{quoteSent ? 'Quote request prepared' : 'Mark as request prepared'}</Text></Pressable>
      </View>}

      <Text style={[screenStyles.sectionTitle, { textAlign }]}>{copy.smartRoutes}</Text>
      {suggestions.slice(0, 2).map((route) => <View key={route.id} style={screenStyles.suggestionCard}><Text style={[screenStyles.routeKicker, { textAlign }]}>{route.theme} · {route.days} {copy.days}</Text><Text style={[screenStyles.routeTitle, { textAlign }]}>{route.title}</Text><Text style={[screenStyles.routeText, { textAlign }]}>{route.subtitle}</Text><Text style={[screenStyles.goldText, { textAlign }]}>{route.matchingPOIs.length} {copy.matchedPois}</Text></View>)}
    </View>
  );
}

function MetaPill({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) { return <View style={screenStyles.metaPill}><Ionicons name={icon} size={14} color={royalTheme.colors.goldSoft} /><Text style={screenStyles.metaText}>{label}</Text></View>; }
function ProposalStat({ label, value }: { label: string; value: string }) { return <View style={screenStyles.proposalStat}><Text style={screenStyles.proposalStatLabel}>{label}</Text><Text style={screenStyles.proposalStatValue}>{value}</Text></View>; }
function QuoteLine({ label, value }: { label: string; value: string }) { return <View style={screenStyles.quoteLine}><Text style={screenStyles.quoteLineLabel}>{label}</Text><Text style={screenStyles.quoteLineValue}>{value}</Text></View>; }
function JourneyOverview({ hotels, total, route }: { hotels: string[]; total: string; route: string }) { return <View style={screenStyles.overviewCard}><Text style={screenStyles.overviewKicker}>ROYAL JOURNEY OVERVIEW</Text><Text style={screenStyles.overviewText}>Route: {route}</Text><Text style={screenStyles.overviewText}>Estimated total: {total}</Text><Text style={screenStyles.overviewText}>Recommended hotels: {hotels.join(' · ')}</Text></View>; }
function SimpleDay({ dayNumber, title, morning, afternoon, hotel, chauffeur }: { dayNumber: string; title: string; morning: string; afternoon: string; hotel: string; chauffeur: string }) { return <View style={screenStyles.dayCard}><View style={screenStyles.dayNumber}><Text style={screenStyles.dayNumberText}>{dayNumber}</Text></View><View style={{ flex: 1 }}><Text style={screenStyles.day}>DAY {dayNumber}</Text><Text style={screenStyles.dayTitle}>{title}</Text><Text style={screenStyles.timeLabel}>MORNING</Text><Text style={screenStyles.timeText}>{morning}</Text><Text style={screenStyles.timeLabel}>AFTERNOON</Text><Text style={screenStyles.timeText}>{afternoon}</Text><Text style={screenStyles.timeLabel}>HOTEL RECOMMENDATION</Text><Text style={screenStyles.timeText}>{hotel}</Text><Text style={screenStyles.timeLabel}>CHAUFFEUR NOTE</Text><Text style={screenStyles.timeText}>{chauffeur}</Text></View></View>; }
function ControlGroup({ label, values, active, onPick, rowDirection, textAlign }: { label: string; values: string[]; active: string; onPick: (value: string) => void; rowDirection: 'row' | 'row-reverse'; textAlign: 'left' | 'right' }) { return <View><Text style={[screenStyles.controlLabel, { textAlign }]}>{label}</Text><View style={[screenStyles.chips, { flexDirection: rowDirection }]}>{values.map((item) => <ControlChip key={item} label={item} active={active === item} onPress={() => onPick(item)} />)}</View></View>; }
function ControlChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) { return <Pressable onPress={onPress} style={[screenStyles.controlChip, active && screenStyles.controlChipActive]}><Text style={[screenStyles.controlChipText, active && screenStyles.controlChipTextActive]}>{label}</Text></Pressable>; }
function TogglePill({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) { return <Pressable onPress={onPress} style={[screenStyles.togglePill, active && screenStyles.togglePillActive]}><Ionicons name={active ? 'checkmark-circle' : 'ellipse-outline'} size={15} color={active ? '#080705' : '#d4af37'} /><Text style={[screenStyles.toggleText, active && screenStyles.toggleTextActive]}>{label}</Text></Pressable>; }

const screenStyles = StyleSheet.create({
  panel: { gap: 15, paddingBottom: 42 }, heroCard: { borderRadius: 30 }, heroContent: { padding: 18 }, topRow: { gap: 14, alignItems: 'flex-start' }, iconCircle: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, borderColor: 'rgba(212,175,55,0.28)', backgroundColor: 'rgba(212,175,55,0.08)', alignItems: 'center', justifyContent: 'center' }, title: { color: '#fff', fontSize: 26, fontWeight: '900' }, text: { color: 'rgba(255,255,255,0.66)', fontSize: 13, lineHeight: 21, marginTop: 8 }, metaGrid: { flexWrap: 'wrap', gap: 8, marginTop: 16 }, metaPill: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(244,183,68,0.18)', backgroundColor: 'rgba(244,183,68,0.08)', paddingHorizontal: 10, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 5 }, metaText: { color: royalTheme.colors.goldSoft, fontSize: 11, fontWeight: '900' }, sectionTitle: { color: '#fff', fontSize: 18, fontWeight: '900', marginTop: 6 }, sectionTitleSmall: { color: '#fff', fontSize: 15, fontWeight: '900' }, chips: { flexWrap: 'wrap', gap: 8, marginTop: 10 }, chip: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 12, paddingVertical: 9 }, chipActive: { borderColor: 'rgba(212,175,55,0.70)', backgroundColor: 'rgba(212,175,55,0.14)' }, chipText: { color: 'rgba(255,255,255,0.60)', fontSize: 11, fontWeight: '900' }, chipTextActive: { color: '#d4af37' }, controlPanel: { borderRadius: 24 }, controlContent: { padding: 16 }, controlLabel: { color: 'rgba(255,255,255,0.72)', fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1, marginTop: 13 }, controlChip: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 11, paddingVertical: 8 }, controlChipActive: { borderColor: 'rgba(212,175,55,0.70)', backgroundColor: 'rgba(212,175,55,0.16)' }, controlChipText: { color: 'rgba(255,255,255,0.58)', fontSize: 11, fontWeight: '900' }, controlChipTextActive: { color: '#d4af37' }, toggleRow: { flexWrap: 'wrap', gap: 8, marginTop: 16 }, togglePill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(212,175,55,0.22)', backgroundColor: 'rgba(212,175,55,0.08)', paddingHorizontal: 12, paddingVertical: 9 }, togglePillActive: { backgroundColor: '#d4af37', borderColor: '#d4af37' }, toggleText: { color: '#d4af37', fontSize: 11, fontWeight: '900' }, toggleTextActive: { color: '#080705' }, disabledButton: { opacity: 0.72 }, generatedBox: { marginTop: 4, borderRadius: 28, borderWidth: 1, borderColor: '#e4b94e', backgroundColor: '#fff0cf', padding: 18, shadowColor: '#000', shadowOffset: { width: 0, height: 14 }, shadowOpacity: 0.22, shadowRadius: 24, elevation: 10 }, routeKicker: { color: '#d4af37', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '900' }, routeKickerDark: { color: '#8a5b10', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '900' }, routeTitle: { color: '#fff', fontSize: 19, fontWeight: '900', marginTop: 8 }, routeText: { color: 'rgba(255,255,255,0.62)', fontSize: 13, lineHeight: 20, marginTop: 5 }, proposalTitle: { color: '#120d05', fontSize: 23, fontWeight: '900', marginTop: 8 }, proposalText: { color: '#2d1f0b', fontSize: 13, lineHeight: 20, marginTop: 5, fontWeight: '800' }, proposalStats: { flexWrap: 'wrap', gap: 8, marginTop: 14 }, proposalStat: { flexGrow: 1, borderRadius: 16, backgroundColor: '#ead8b7', padding: 10 }, proposalStatLabel: { color: '#7a5316', fontSize: 9, fontWeight: '900', textTransform: 'uppercase' }, proposalStatValue: { color: '#120d05', fontSize: 12, fontWeight: '900', marginTop: 3 }, overviewCard: { marginTop: 14, borderRadius: 18, borderWidth: 1, borderColor: '#d8b45a', backgroundColor: '#fff8eb', padding: 13 }, overviewKicker: { color: '#8a5b10', fontSize: 10, fontWeight: '900', letterSpacing: 1.6 }, overviewText: { color: '#120d05', fontSize: 12, lineHeight: 18, marginTop: 6, fontWeight: '800' }, goldText: { color: '#d4af37', fontSize: 12, fontWeight: '900', marginTop: 9 }, dayCard: { marginTop: 14, borderRadius: 22, backgroundColor: '#fff8eb', padding: 14, flexDirection: 'row', gap: 12, borderWidth: 1, borderColor: '#ead8b7' }, dayNumber: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#120d05', alignItems: 'center', justifyContent: 'center' }, dayNumberText: { color: '#ffd275', fontWeight: '900', fontSize: 13 }, day: { color: '#8a5b10', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '900' }, dayTitle: { color: '#120d05', fontSize: 16, fontWeight: '900', marginTop: 5 }, timeLabel: { color: '#8a5b10', fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1, marginTop: 10 }, timeText: { color: '#120d05', fontSize: 12, lineHeight: 18, marginTop: 3, fontWeight: '800' }, actionRow: { gap: 10, marginTop: 16 }, saveButton: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 16, borderWidth: 1, borderColor: '#cfa749', backgroundColor: '#fff3d7', flexDirection: 'row' }, saveText: { color: '#120d05', fontWeight: '900', fontSize: 12 }, quoteButton: { flex: 1.3, minHeight: 50, alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 16, backgroundColor: '#120d05', flexDirection: 'row' }, quoteText: { color: '#ffd275', fontWeight: '900', fontSize: 12 }, quotePanel: { borderRadius: 26, borderWidth: 1, borderColor: 'rgba(244,183,68,0.38)', backgroundColor: '#06241e', padding: 16 }, quoteHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 }, quotePanelKicker: { color: '#d4af37', fontSize: 10, fontWeight: '900', letterSpacing: 1.8 }, quotePanelTitle: { color: '#fff', fontSize: 18, fontWeight: '900', marginTop: 3 }, quotePanelText: { color: 'rgba(255,255,255,0.68)', fontSize: 12, lineHeight: 18, marginTop: 10 }, leadSummary: { marginTop: 14, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.06)', padding: 12, gap: 10 }, quoteLine: { gap: 3 }, quoteLineLabel: { color: '#d4af37', fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 }, quoteLineValue: { color: '#fff', fontSize: 12, fontWeight: '800', lineHeight: 17 }, quoteActions: { flexDirection: 'row', gap: 10, marginTop: 14 }, whatsappButton: { flex: 1, minHeight: 48, borderRadius: 16, backgroundColor: '#d4af37', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, whatsappText: { color: '#07140f', fontSize: 13, fontWeight: '900' }, emailButton: { flex: 1, minHeight: 48, borderRadius: 16, backgroundColor: '#120d05', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, emailText: { color: '#ffd275', fontSize: 13, fontWeight: '900' }, submitLeadButton: { marginTop: 10, minHeight: 42, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(244,183,68,0.28)', alignItems: 'center', justifyContent: 'center' }, submitLeadText: { color: '#ffd275', fontSize: 12, fontWeight: '900' }, suggestionCard: { marginTop: 12, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(255,255,255,0.05)', padding: 15 }, gatingBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(244,183,68,0.12)', borderWidth: 1, borderColor: 'rgba(244,183,68,0.3)', borderRadius: 12, padding: 10, gap: 6, flexWrap: 'wrap' }, gatingBannerText: { color: '#fff', fontSize: 12, fontWeight: '700' }, gatingBannerLink: { color: '#f4b744', fontSize: 12, fontWeight: '900', textDecorationLine: 'underline' },
});
