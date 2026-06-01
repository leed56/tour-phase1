import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MobileFavorite } from './favorites';
import { MobileLanguage } from './mobileI18n';
import { getItineraryCopy } from './mobileScreenCopy';
import { saveGeneratedItinerary } from './savedItineraries';
import { buildLuxuryRouteSuggestions } from './TravelRecommendation';
import { GeneratedItinerary, GeneratedItineraryDay, generateTourismItinerary } from './tourismApi';
import { getSubscriptionStatus, setSubscriptionStatus, type SubStatus } from './SubscriptionState';
import { SubscriptionPaywallScreen } from './SubscriptionPaywallScreen';
import { RoyalCard } from './components/RoyalCard';
import { RoyalButton } from './components/RoyalButton';
import { royalTheme } from './theme/royalTheme';

type TravelStyle = 'Royal Heritage' | 'Coast & Safari' | 'Tea Country' | 'Family Comfort';
type BudgetLevel = 'premium' | 'luxury' | 'ultra-luxury';

const stylesList: TravelStyle[] = ['Royal Heritage', 'Coast & Safari', 'Tea Country', 'Family Comfort'];
const daysOptions = [3, 5, 7, 10];
const travelerOptions = [1, 2, 4, 6];
const startLocations = ['Colombo', 'Negombo', 'Kandy', 'Galle'];
const budgetOptions: BudgetLevel[] = ['premium', 'luxury', 'ultra-luxury'];

const arabicStyleLabels: Record<TravelStyle, string> = {
  'Royal Heritage': 'تراث ملكي',
  'Coast & Safari': 'الساحل والسفاري',
  'Tea Country': 'بلاد الشاي',
  'Family Comfort': 'راحة العائلة',
};

const budgetLabels: Record<BudgetLevel, string> = {
  premium: 'Premium',
  luxury: 'Luxury',
  'ultra-luxury': 'Ultra Luxury',
};

const costRange: Record<BudgetLevel, string> = {
  premium: 'USD 180-350 / day',
  luxury: 'USD 350-750 / day',
  'ultra-luxury': 'USD 750+ / day',
};

function makeDays(style: TravelStyle, rtl = false) {
  if (rtl) {
    if (style === 'Coast & Safari') return [['اليوم 1', 'وصول فاخر إلى قلعة جالي', 'نقل خاص، جولة في القلعة، عشاء على المحيط'], ['اليوم 2', 'إقامة في فيلا الساحل الجنوبي', 'شاطئ ميريسا أو بنتوتا، سبا وغروب الشمس'], ['اليوم 3', 'مخيم سفاري فاخر في يالا', 'سفاري خاص، دليل للحياة البرية وعشاء في المخيم']];
    if (style === 'Tea Country') return [['اليوم 1', 'ترحيب ثقافي في كاندي', 'زيارة المعبد، حديقة وفندق فاخر'], ['اليوم 2', 'إقامة في مزرعة شاي', 'طريق جميل، تذوق الشاي وطقس بارد'], ['اليوم 3', 'إيلا الهادئة', 'Nine Arch Bridge، مناظر طبيعية وعشاء مريح']];
    if (style === 'Family Comfort') return [['اليوم 1', 'وصول مريح إلى كولومبو', 'استقبال المطار، دخول الفندق وعشاء عائلي'], ['اليوم 2', 'طريق عائلي إلى كاندي', 'توقفات قصيرة، سيارة خاصة وفندق مناسب للأطفال'], ['اليوم 3', 'راحة شاطئية في بنتوتا', 'يوم شاطئ هادئ، فيلا بمسبح ورحلة قارب اختيارية']];
    return [['اليوم 1', 'وصول VIP إلى كولومبو', 'استقبال المطار، دخول فاخر وعشاء عند الغروب'], ['اليوم 2', 'تراث سيجيريا الملكي', 'دليل خاص، صعود وقت الشروق وإقامة بوتيك'], ['اليوم 3', 'طريق ثقافي إلى كاندي', 'زيارة المعبد، طريق جميل وفندق في المرتفعات']];
  }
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
    days: days.map(([day, title, text], index) => ({
      day: index + 1,
      title,
      morning: day,
      afternoon: text,
      evening: '',
      hotelSuggestion: 'Suggested stay: boutique luxury hotel or private villa matched to route pace.',
      chauffeurNote: 'Chauffeur note: keep private transfer windows relaxed with scenic rest stops.',
    })),
    suggestedPois: [],
    estimatedStyle: style,
    disclaimer: 'Local preview itinerary. Final availability must be checked before booking.',
  };
}

function normalizeDays(apiItinerary: GeneratedItinerary | null, fallbackDays: string[][]): GeneratedItineraryDay[] {
  if (apiItinerary?.days?.length) return apiItinerary.days;
  return fallbackDays.map(([day, title, text], index) => ({
    day: index + 1,
    title,
    morning: day,
    afternoon: text,
    evening: 'Slow dinner, rest and concierge check-in.',
    hotelSuggestion: 'Boutique luxury hotel or private villa based on region.',
    chauffeurNote: 'Private chauffeur with flexible timing and comfort stops.',
  }));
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
  const [halalFriendly, setHalalFriendly] = useState(true);
  const [familyFriendly, setFamilyFriendly] = useState(false);
  const [generated, setGenerated] = useState(false);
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
  const proposalDays = normalizeDays(apiItinerary, days);
  const savedBoost = favorites.length > 0
    ? isRTL ? `تم استخدام ${favorites.length} أماكن محفوظة كتفضيلات.` : `${favorites.length} saved places used as preference signals.`
    : isRTL ? 'لا توجد أماكن محفوظة بعد. احفظ POIs أو الفنادق لتخصيص هذا المسار.' : 'No saved places yet. Save POIs/hotels to personalize this route.';

  const resetOutput = () => {
    setGenerated(false);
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
    const result = await generateTourismItinerary({
      language,
      days: tripDays,
      travelers,
      budgetLevel,
      interests: [...interestsForStyle(style), halalFriendly ? 'halal friendly' : '', familyFriendly ? 'family friendly' : ''].filter(Boolean),
      startLocation,
      halalFriendly,
      familyFriendly,
    });
    if (subStatus === 'free') {
      const newCount = messageCount + 1;
      setMessageCount(newCount);
      await AsyncStorage.setItem('ceylon_free_messages_count', String(newCount));
    }
    if (result) {
      setApiItinerary(result);
      setApiStatus('live');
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
    const saved = await saveGeneratedItinerary({
      itinerary,
      language,
      style: `${style} · ${tripDays} days · ${budgetLabels[budgetLevel]} · ${startLocation}`,
      source: apiItinerary ? (apiStatus === 'live' ? 'gemini' : 'fallback') : 'local',
    });
    setSaveStatus(saved ? 'saved' : 'failed');
    setIsSaving(false);
  };

  const requestQuote = () => {
    if (!generated) void runGenerate();
  };

  if (showPaywall) {
    return (
      <SubscriptionPaywallScreen
        onSubscribe={async () => { await setSubscriptionStatus('royal'); setSubStatus('royal'); setShowPaywall(false); }}
        onSkip={() => setShowPaywall(false)}
        onRestore={async () => { await setSubscriptionStatus('royal'); setSubStatus('royal'); setShowPaywall(false); }}
      />
    );
  }

  const proposalLabel = apiStatus === 'live' && !!apiItinerary ? 'LIVE GEMINI PROPOSAL' : 'PREMIUM FALLBACK PROPOSAL';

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
        <View style={[screenStyles.metaGrid, { flexDirection: rowDirection }]}> 
          <MetaPill icon="calendar" label={`${tripDays} days`} />
          <MetaPill icon="people" label={`${travelers} travelers`} />
          <MetaPill icon="diamond" label={budgetLabels[budgetLevel]} />
        </View>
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

      <RoyalButton label={isGenerating ? (isRTL ? 'جاري إنشاء الرحلة...' : 'Generating with AI...') : (isRTL ? 'إنشاء الرحلة بالذكاء الاصطناعي' : `Generate ${tripDays}-day proposal`)} icon="sparkles" onPress={runGenerate} style={isGenerating ? screenStyles.disabledButton : undefined} />

      {generated && (
        <RoyalCard variant="gold" style={screenStyles.generatedBox} contentStyle={screenStyles.generatedContent}>
          <Text style={[screenStyles.routeKickerDark, { textAlign }]}>{proposalLabel}</Text>
          <Text style={[screenStyles.proposalTitle, { textAlign }]}>{apiItinerary?.title || `${isRTL ? arabicStyleLabels[style] : style} Route`}</Text>
          <Text style={[screenStyles.proposalText, { textAlign }]}>{apiItinerary?.summary || savedBoost}</Text>
          <View style={[screenStyles.proposalStats, { flexDirection: rowDirection }]}><ProposalStat label="Route" value={startLocation} /><ProposalStat label="Style" value={budgetLabels[budgetLevel]} /><ProposalStat label="Estimate" value={costRange[budgetLevel]} /></View>
          {proposalDays.map((day, index) => <DayProposal key={`${day.day}-${index}`} day={day} index={index} isRTL={isRTL} textAlign={textAlign} />)}
          {!!apiItinerary?.disclaimer && <Text style={[screenStyles.disclaimerDark, { textAlign }]}>{apiItinerary.disclaimer}</Text>}
          <View style={[screenStyles.actionRow, { flexDirection: rowDirection }]}><Pressable onPress={runSave} disabled={isSaving} style={screenStyles.saveButton}>{isSaving ? <ActivityIndicator size="small" color="#d4af37" /> : <Ionicons name={saveStatus === 'saved' ? 'checkmark-circle' : 'bookmark'} size={17} color="#d4af37" />}<Text style={screenStyles.saveText}>{saveStatus === 'saved' ? 'Saved' : saveStatus === 'failed' ? 'Retry save' : 'Save'}</Text></Pressable><Pressable onPress={requestQuote} style={screenStyles.quoteButton}><Ionicons name="mail" size={17} color="#ffd275" /><Text style={screenStyles.quoteText}>Request quote</Text></Pressable></View>
        </RoyalCard>
      )}

      <Text style={[screenStyles.sectionTitle, { textAlign }]}>{copy.smartRoutes}</Text>
      {suggestions.slice(0, 2).map((route) => <View key={route.id} style={screenStyles.suggestionCard}><Text style={[screenStyles.routeKicker, { textAlign }]}>{route.theme} · {route.days} {copy.days}</Text><Text style={[screenStyles.routeTitle, { textAlign }]}>{route.title}</Text><Text style={[screenStyles.routeText, { textAlign }]}>{route.subtitle}</Text><Text style={[screenStyles.goldText, { textAlign }]}>{route.matchingPOIs.length} {copy.matchedPois}</Text></View>)}
    </View>
  );
}

function MetaPill({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return <View style={screenStyles.metaPill}><Ionicons name={icon} size={14} color={royalTheme.colors.goldSoft} /><Text style={screenStyles.metaText}>{label}</Text></View>;
}

function ProposalStat({ label, value }: { label: string; value: string }) {
  return <View style={screenStyles.proposalStat}><Text style={screenStyles.proposalStatLabel}>{label}</Text><Text style={screenStyles.proposalStatValue}>{value}</Text></View>;
}

function DayProposal({ day, index, isRTL, textAlign }: { day: GeneratedItineraryDay; index: number; isRTL: boolean; textAlign: 'left' | 'right' }) {
  return <View style={screenStyles.dayCard}><View style={screenStyles.dayNumber}><Text style={screenStyles.dayNumberText}>{String(day.day || index + 1).padStart(2, '0')}</Text></View><View style={{ flex: 1 }}><Text style={[screenStyles.day, { textAlign }]}>{isRTL ? `اليوم ${day.day || index + 1}` : `Day ${day.day || index + 1}`}</Text><Text style={[screenStyles.dayTitle, { textAlign }]}>{day.title}</Text><TimeBlock icon="sunny" label="Morning" text={day.morning} textAlign={textAlign} /><TimeBlock icon="partly-sunny" label="Afternoon" text={day.afternoon} textAlign={textAlign} /><TimeBlock icon="moon" label="Evening" text={day.evening} textAlign={textAlign} />{day.hotelSuggestion ? <InfoBlock icon="bed" label="Hotel recommendation" text={day.hotelSuggestion} textAlign={textAlign} /> : null}{day.chauffeurNote ? <InfoBlock icon="car-sport" label="Chauffeur note" text={day.chauffeurNote} textAlign={textAlign} /> : null}</View></View>;
}

function TimeBlock({ icon, label, text, textAlign }: { icon: keyof typeof Ionicons.glyphMap; label: string; text?: string; textAlign: 'left' | 'right' }) {
  if (!text) return null;
  return <View style={screenStyles.timeBlock}><Ionicons name={icon} size={14} color="#6c4a14" /><View style={{ flex: 1 }}><Text style={[screenStyles.timeLabel, { textAlign }]}>{label}</Text><Text style={[screenStyles.timeText, { textAlign }]}>{text}</Text></View></View>;
}

function InfoBlock({ icon, label, text, textAlign }: { icon: keyof typeof Ionicons.glyphMap; label: string; text: string; textAlign: 'left' | 'right' }) {
  return <View style={screenStyles.infoBlock}><Ionicons name={icon} size={14} color="#6c4a14" /><View style={{ flex: 1 }}><Text style={[screenStyles.timeLabel, { textAlign }]}>{label}</Text><Text style={[screenStyles.timeText, { textAlign }]}>{text}</Text></View></View>;
}

function ControlGroup({ label, values, active, onPick, rowDirection, textAlign }: { label: string; values: string[]; active: string; onPick: (value: string) => void; rowDirection: 'row' | 'row-reverse'; textAlign: 'left' | 'right' }) {
  return <View><Text style={[screenStyles.controlLabel, { textAlign }]}>{label}</Text><View style={[screenStyles.chips, { flexDirection: rowDirection }]}>{values.map((item) => <ControlChip key={item} label={item} active={active === item} onPress={() => onPick(item)} />)}</View></View>;
}

function ControlChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} style={[screenStyles.controlChip, active && screenStyles.controlChipActive]}><Text style={[screenStyles.controlChipText, active && screenStyles.controlChipTextActive]}>{label}</Text></Pressable>;
}

function TogglePill({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} style={[screenStyles.togglePill, active && screenStyles.togglePillActive]}><Ionicons name={active ? 'checkmark-circle' : 'ellipse-outline'} size={15} color={active ? '#080705' : '#d4af37'} /><Text style={[screenStyles.toggleText, active && screenStyles.toggleTextActive]}>{label}</Text></Pressable>;
}

const screenStyles = StyleSheet.create({
  panel: { gap: 15, paddingBottom: 26 },
  heroCard: { borderRadius: 30 },
  heroContent: { padding: 18 },
  topRow: { gap: 14, alignItems: 'flex-start' },
  iconCircle: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, borderColor: 'rgba(212,175,55,0.28)', backgroundColor: 'rgba(212,175,55,0.08)', alignItems: 'center', justifyContent: 'center' },
  title: { color: '#fff', fontSize: 26, fontWeight: '900' },
  text: { color: 'rgba(255,255,255,0.66)', fontSize: 13, lineHeight: 21, marginTop: 8 },
  metaGrid: { flexWrap: 'wrap', gap: 8, marginTop: 16 },
  metaPill: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(244,183,68,0.18)', backgroundColor: 'rgba(244,183,68,0.08)', paddingHorizontal: 10, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { color: royalTheme.colors.goldSoft, fontSize: 11, fontWeight: '900' },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: '900', marginTop: 6 },
  sectionTitleSmall: { color: '#fff', fontSize: 15, fontWeight: '900' },
  chips: { flexWrap: 'wrap', gap: 8, marginTop: 10 },
  chip: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 12, paddingVertical: 9 },
  chipActive: { borderColor: 'rgba(212,175,55,0.70)', backgroundColor: 'rgba(212,175,55,0.14)' },
  chipText: { color: 'rgba(255,255,255,0.60)', fontSize: 11, fontWeight: '900' },
  chipTextActive: { color: '#d4af37' },
  controlPanel: { borderRadius: 24 },
  controlContent: { padding: 16 },
  controlLabel: { color: 'rgba(255,255,255,0.72)', fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1, marginTop: 13 },
  controlChip: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 11, paddingVertical: 8 },
  controlChipActive: { borderColor: 'rgba(212,175,55,0.70)', backgroundColor: 'rgba(212,175,55,0.16)' },
  controlChipText: { color: 'rgba(255,255,255,0.58)', fontSize: 11, fontWeight: '900' },
  controlChipTextActive: { color: '#d4af37' },
  toggleRow: { flexWrap: 'wrap', gap: 8, marginTop: 16 },
  togglePill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(212,175,55,0.22)', backgroundColor: 'rgba(212,175,55,0.08)', paddingHorizontal: 12, paddingVertical: 9 },
  togglePillActive: { backgroundColor: '#d4af37', borderColor: '#d4af37' },
  toggleText: { color: '#d4af37', fontSize: 11, fontWeight: '900' },
  toggleTextActive: { color: '#080705' },
  disabledButton: { opacity: 0.72 },
  generatedBox: { marginTop: 4, borderColor: 'rgba(255,210,117,0.48)' },
  generatedContent: { padding: 16 },
  routeKicker: { color: '#d4af37', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '900' },
  routeKickerDark: { color: '#3a280a', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '900' },
  tripMeta: { color: 'rgba(255,255,255,0.50)', fontSize: 11, lineHeight: 17, marginTop: 7 },
  routeTitle: { color: '#fff', fontSize: 19, fontWeight: '900', marginTop: 8 },
  routeText: { color: 'rgba(255,255,255,0.62)', fontSize: 13, lineHeight: 20, marginTop: 5 },
  proposalTitle: { color: '#120d05', fontSize: 21, fontWeight: '900', marginTop: 8 },
  proposalText: { color: 'rgba(18,13,5,0.78)', fontSize: 13, lineHeight: 20, marginTop: 5, fontWeight: '800' },
  proposalStats: { flexWrap: 'wrap', gap: 8, marginTop: 14 },
  proposalStat: { flexGrow: 1, borderRadius: 16, backgroundColor: 'rgba(18,13,5,0.10)', padding: 10 },
  proposalStatLabel: { color: 'rgba(18,13,5,0.56)', fontSize: 9, fontWeight: '900', textTransform: 'uppercase' },
  proposalStatValue: { color: '#120d05', fontSize: 12, fontWeight: '900', marginTop: 3 },
  goldText: { color: '#d4af37', fontSize: 12, fontWeight: '900', marginTop: 9 },
  dayCard: { marginTop: 14, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.54)', padding: 13, flexDirection: 'row', gap: 12 },
  dayNumber: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#120d05', alignItems: 'center', justifyContent: 'center' },
  dayNumberText: { color: '#ffd275', fontWeight: '900', fontSize: 13 },
  day: { color: '#5b3b0c', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '900' },
  dayTitle: { color: '#120d05', fontSize: 16, fontWeight: '900', marginTop: 5 },
  timeBlock: { flexDirection: 'row', gap: 8, marginTop: 10, borderRadius: 14, backgroundColor: 'rgba(18,13,5,0.07)', padding: 10 },
  infoBlock: { flexDirection: 'row', gap: 8, marginTop: 10, borderRadius: 14, backgroundColor: 'rgba(212,175,55,0.20)', padding: 10 },
  timeLabel: { color: '#6c4a14', fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  timeText: { color: '#120d05', fontSize: 12, lineHeight: 18, marginTop: 3, fontWeight: '800' },
  actionRow: { gap: 10, marginTop: 16 },
  saveButton: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(18,13,5,0.22)', backgroundColor: 'rgba(18,13,5,0.08)', flexDirection: 'row' },
  saveText: { color: '#120d05', fontWeight: '900', fontSize: 12 },
  quoteButton: { flex: 1.3, minHeight: 50, alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 16, backgroundColor: '#120d05', flexDirection: 'row' },
  quoteText: { color: '#ffd275', fontWeight: '900', fontSize: 12 },
  disclaimerDark: { color: 'rgba(18,13,5,0.62)', fontSize: 11, lineHeight: 17, marginTop: 12, fontWeight: '800' },
  suggestionCard: { marginTop: 12, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(255,255,255,0.05)', padding: 15 },
  gatingBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(244,183,68,0.12)', borderWidth: 1, borderColor: 'rgba(244,183,68,0.3)', borderRadius: 12, padding: 10, gap: 6, flexWrap: 'wrap' },
  gatingBannerText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  gatingBannerLink: { color: '#f4b744', fontSize: 12, fontWeight: '900', textDecorationLine: 'underline' },
});
