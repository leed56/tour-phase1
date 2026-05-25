import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { MobileFavorite } from './favorites';
import { MobileLanguage } from './mobileI18n';
import { getItineraryCopy } from './mobileScreenCopy';
import { saveGeneratedItinerary } from './savedItineraries';
import { buildLuxuryRouteSuggestions } from './TravelRecommendation';
import { GeneratedItinerary, generateTourismItinerary } from './tourismApi';

type TravelStyle = 'Royal Heritage' | 'Coast & Safari' | 'Tea Country' | 'Family Comfort';

const stylesList: TravelStyle[] = ['Royal Heritage', 'Coast & Safari', 'Tea Country', 'Family Comfort'];
const arabicStyleLabels: Record<TravelStyle, string> = {
  'Royal Heritage': 'تراث ملكي',
  'Coast & Safari': 'الساحل والسفاري',
  'Tea Country': 'بلاد الشاي',
  'Family Comfort': 'راحة العائلة',
};

function makeDays(style: TravelStyle, rtl = false) {
  if (rtl) {
    if (style === 'Coast & Safari') {
      return [
        ['اليوم 1', 'وصول فاخر إلى قلعة جالي', 'نقل خاص، جولة في القلعة، عشاء على المحيط'],
        ['اليوم 2', 'إقامة في فيلا الساحل الجنوبي', 'شاطئ ميريسا أو بنتوتا، سبا وغروب الشمس'],
        ['اليوم 3', 'مخيم سفاري فاخر في يالا', 'سفاري خاص، دليل للحياة البرية وعشاء في المخيم'],
      ];
    }
    if (style === 'Tea Country') {
      return [
        ['اليوم 1', 'ترحيب ثقافي في كاندي', 'زيارة المعبد، حديقة وفندق فاخر'],
        ['اليوم 2', 'إقامة في مزرعة شاي', 'طريق جميل، تذوق الشاي وطقس بارد'],
        ['اليوم 3', 'إيلا الهادئة', 'Nine Arch Bridge، مناظر طبيعية وعشاء مريح'],
      ];
    }
    if (style === 'Family Comfort') {
      return [
        ['اليوم 1', 'وصول مريح إلى كولومبو', 'استقبال المطار، دخول الفندق وعشاء عائلي'],
        ['اليوم 2', 'طريق عائلي إلى كاندي', 'توقفات قصيرة، سيارة خاصة وفندق مناسب للأطفال'],
        ['اليوم 3', 'راحة شاطئية في بنتوتا', 'يوم شاطئ هادئ، فيلا بمسبح ورحلة قارب اختيارية'],
      ];
    }
    return [
      ['اليوم 1', 'وصول VIP إلى كولومبو', 'استقبال المطار، دخول فاخر وعشاء عند الغروب'],
      ['اليوم 2', 'تراث سيجيريا الملكي', 'دليل خاص، صعود وقت الشروق وإقامة بوتيك'],
      ['اليوم 3', 'طريق ثقافي إلى كاندي', 'زيارة المعبد، طريق جميل وفندق في المرتفعات'],
    ];
  }

  if (style === 'Coast & Safari') {
    return [
      ['Day 1', 'Galle Fort boutique arrival', 'Private transfer, fort walk, ocean dinner'],
      ['Day 2', 'South coast villa stay', 'Mirissa or Bentota beach, spa and sunset'],
      ['Day 3', 'Yala safari luxury camp', 'Private jeep safari, wildlife guide and camp dinner'],
    ];
  }
  if (style === 'Tea Country') {
    return [
      ['Day 1', 'Kandy cultural welcome', 'Temple visit, garden walk and luxury hotel'],
      ['Day 2', 'Tea estate bungalow', 'Scenic drive, tea tasting and cool weather stay'],
      ['Day 3', 'Ella slow luxury', 'Nine Arch Bridge, viewpoints and relaxed dining'],
    ];
  }
  if (style === 'Family Comfort') {
    return [
      ['Day 1', 'Colombo soft arrival', 'Airport pickup, easy check-in and family dinner'],
      ['Day 2', 'Kandy family route', 'Short cultural stops, private van and child-friendly hotel'],
      ['Day 3', 'Bentota beach comfort', 'Slow beach day, pool villa and optional boat safari'],
    ];
  }
  return [
    ['Day 1', 'Colombo VIP arrival', 'Airport meet, luxury check-in and sunset dining'],
    ['Day 2', 'Sigiriya royal heritage', 'Private guide, sunrise climb and boutique stay'],
    ['Day 3', 'Kandy culture route', 'Temple visit, scenic drive and hill-country hotel'],
  ];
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
    })),
    suggestedPois: [],
    estimatedStyle: style,
    disclaimer: 'Local preview itinerary. Final availability must be checked before booking.',
  };
}

export function ItineraryGeneratorPreview({ favorites = [], language = 'en' }: { favorites?: MobileFavorite[]; language?: MobileLanguage }) {
  const copy = getItineraryCopy(language);
  const isRTL = language === 'ar';
  const textAlign = isRTL ? 'right' : 'left';
  const rowDirection = isRTL ? 'row-reverse' : 'row';
  const [style, setStyle] = useState<TravelStyle>('Royal Heritage');
  const [generated, setGenerated] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved' | 'failed'>('idle');
  const [apiItinerary, setApiItinerary] = useState<GeneratedItinerary | null>(null);
  const [apiStatus, setApiStatus] = useState<'idle' | 'live' | 'fallback'>('idle');
  const suggestions = useMemo(() => buildLuxuryRouteSuggestions(favorites), [favorites]);
  const days = useMemo(() => makeDays(style, isRTL), [style, isRTL]);
  const savedBoost = favorites.length > 0
    ? isRTL ? `تم استخدام ${favorites.length} أماكن محفوظة كتفضيلات.` : `${favorites.length} saved places used as preference signals.`
    : isRTL ? 'لا توجد أماكن محفوظة بعد. احفظ POIs أو الفنادق لتخصيص هذا المسار.' : 'No saved places yet. Save POIs/hotels to personalize this route.';

  const runGenerate = async () => {
    setGenerated(false);
    setApiItinerary(null);
    setApiStatus('idle');
    setSaveStatus('idle');
    setIsGenerating(true);

    const result = await generateTourismItinerary({
      language,
      days: 5,
      travelers: 2,
      budgetLevel: 'luxury',
      interests: interestsForStyle(style),
      startLocation: 'Colombo',
      halalFriendly: true,
      familyFriendly: style === 'Family Comfort',
    });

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
      style,
      source: apiItinerary ? (apiStatus === 'live' ? 'gemini' : 'fallback') : 'local',
    });
    setSaveStatus(saved ? 'saved' : 'failed');
    setIsSaving(false);
  };

  return (
    <View style={screenStyles.panel}>
      <View style={[screenStyles.topRow, { flexDirection: rowDirection }]}>
        <View style={screenStyles.iconCircle}><Ionicons name="git-branch" size={28} color="#d4af37" /></View>
        <View style={{ flex: 1 }}>
          <Text style={[screenStyles.title, { textAlign }]}>{copy.title}</Text>
          <Text style={[screenStyles.text, { textAlign }]}>{copy.text}</Text>
        </View>
      </View>

      <Text style={[screenStyles.sectionTitle, { textAlign }]}>{isRTL ? 'اختر نمط السفر' : 'Choose travel style'}</Text>
      <View style={[screenStyles.chips, { flexDirection: rowDirection }]}>
        {stylesList.map((item) => (
          <Pressable key={item} onPress={() => { setStyle(item); setGenerated(false); setApiItinerary(null); setApiStatus('idle'); setSaveStatus('idle'); }} style={[screenStyles.chip, style === item && screenStyles.chipActive]}>
            <Text style={[screenStyles.chipText, style === item && screenStyles.chipTextActive, { textAlign }]}>{isRTL ? arabicStyleLabels[item] : item}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={runGenerate} disabled={isGenerating} style={[screenStyles.generateButton, isGenerating && screenStyles.generateButtonDisabled, { flexDirection: rowDirection }]}>
        {isGenerating ? <ActivityIndicator size="small" color="#080705" /> : <Ionicons name="sparkles" size={18} color="#080705" />}
        <Text style={screenStyles.generateText}>{isGenerating ? (isRTL ? 'جاري إنشاء الرحلة...' : 'Generating with AI...') : (isRTL ? 'إنشاء الرحلة بالذكاء الاصطناعي' : 'Generate AI itinerary')}</Text>
      </Pressable>

      {generated && (
        <View style={screenStyles.generatedBox}>
          <Text style={[screenStyles.routeKicker, { textAlign }]}>
            {apiStatus === 'live'
              ? (isRTL ? 'Gemini مباشر · Vercel API' : 'Live Gemini · Vercel API')
              : (isRTL ? 'معاينة محلية · تعذر الاتصال بالذكاء الاصطناعي' : 'Local fallback · AI API unavailable')}
          </Text>

          {apiItinerary ? (
            <>
              <Text style={[screenStyles.routeTitle, { textAlign }]}>{apiItinerary.title || `${style} Route`}</Text>
              <Text style={[screenStyles.routeText, { textAlign }]}>{apiItinerary.summary || savedBoost}</Text>
              {apiItinerary.days?.map((day, index) => (
                <View key={`${day.day}-${index}`} style={screenStyles.dayCard}>
                  <Text style={[screenStyles.day, { textAlign }]}>{isRTL ? `اليوم ${day.day || index + 1}` : `Day ${day.day || index + 1}`}</Text>
                  <Text style={[screenStyles.dayTitle, { textAlign }]}>{day.title}</Text>
                  <Text style={[screenStyles.dayText, { textAlign }]}>{[day.morning, day.afternoon, day.evening].filter(Boolean).join(' · ')}</Text>
                  {!!day.hotelSuggestion && <Text style={[screenStyles.goldText, { textAlign }]}>{day.hotelSuggestion}</Text>}
                  {!!day.chauffeurNote && <Text style={[screenStyles.dayText, { textAlign }]}>{day.chauffeurNote}</Text>}
                </View>
              ))}
              {!!apiItinerary.disclaimer && <Text style={[screenStyles.disclaimer, { textAlign }]}>{apiItinerary.disclaimer}</Text>}
            </>
          ) : (
            <>
              <Text style={[screenStyles.routeTitle, { textAlign }]}>{isRTL ? arabicStyleLabels[style] : style} {isRTL ? 'Route' : 'Route'}</Text>
              <Text style={[screenStyles.routeText, { textAlign }]}>{savedBoost}</Text>
              {days.map(([day, title, text]) => (
                <View key={day} style={screenStyles.dayCard}>
                  <Text style={[screenStyles.day, { textAlign }]}>{day}</Text>
                  <Text style={[screenStyles.dayTitle, { textAlign }]}>{title}</Text>
                  <Text style={[screenStyles.dayText, { textAlign }]}>{text}</Text>
                </View>
              ))}
            </>
          )}

          <Pressable onPress={runSave} disabled={isSaving} style={[screenStyles.saveButton, { flexDirection: rowDirection }]}>
            {isSaving ? <ActivityIndicator size="small" color="#d4af37" /> : <Ionicons name={saveStatus === 'saved' ? 'checkmark-circle' : 'bookmark'} size={17} color="#d4af37" />}
            <Text style={screenStyles.saveText}>{saveStatus === 'saved' ? (isRTL ? 'تم حفظ الرحلة' : 'Itinerary saved') : saveStatus === 'failed' ? (isRTL ? 'فشل الحفظ' : 'Save failed') : (isRTL ? 'حفظ الرحلة' : 'Save itinerary')}</Text>
          </Pressable>
        </View>
      )}

      <Text style={[screenStyles.sectionTitle, { textAlign }]}>{copy.smartRoutes}</Text>
      {suggestions.slice(0, 2).map((route) => (
        <View key={route.id} style={screenStyles.suggestionCard}>
          <Text style={[screenStyles.routeKicker, { textAlign }]}>{route.theme} · {route.days} {copy.days}</Text>
          <Text style={[screenStyles.routeTitle, { textAlign }]}>{route.title}</Text>
          <Text style={[screenStyles.routeText, { textAlign }]}>{route.subtitle}</Text>
          <Text style={[screenStyles.goldText, { textAlign }]}>{route.matchingPOIs.length} {copy.matchedPois}</Text>
        </View>
      ))}
    </View>
  );
}

const screenStyles = StyleSheet.create({
  panel: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 20 },
  topRow: { gap: 14, alignItems: 'flex-start' },
  iconCircle: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, borderColor: 'rgba(212,175,55,0.28)', backgroundColor: 'rgba(212,175,55,0.08)', alignItems: 'center', justifyContent: 'center' },
  title: { color: '#fff', fontSize: 26, fontWeight: '900' },
  text: { color: 'rgba(255,255,255,0.62)', fontSize: 13, lineHeight: 21, marginTop: 8 },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: '900', marginTop: 22 },
  chips: { flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chip: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 12, paddingVertical: 9 },
  chipActive: { borderColor: 'rgba(212,175,55,0.70)', backgroundColor: 'rgba(212,175,55,0.14)' },
  chipText: { color: 'rgba(255,255,255,0.60)', fontSize: 11, fontWeight: '900' },
  chipTextActive: { color: '#d4af37' },
  generateButton: { marginTop: 18, alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 18, backgroundColor: '#d4af37', paddingVertical: 14 },
  generateButtonDisabled: { opacity: 0.72 },
  generateText: { color: '#080705', fontWeight: '900' },
  saveButton: { marginTop: 14, alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(212,175,55,0.28)', backgroundColor: 'rgba(0,0,0,0.18)', paddingVertical: 12 },
  saveText: { color: '#d4af37', fontWeight: '900', fontSize: 12 },
  generatedBox: { marginTop: 18, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(212,175,55,0.22)', backgroundColor: 'rgba(212,175,55,0.08)', padding: 16 },
  suggestionCard: { marginTop: 12, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(212,175,55,0.16)', backgroundColor: 'rgba(255,255,255,0.05)', padding: 15 },
  routeKicker: { color: '#d4af37', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '900' },
  routeTitle: { color: '#fff', fontSize: 19, fontWeight: '900', marginTop: 8 },
  routeText: { color: 'rgba(255,255,255,0.62)', fontSize: 13, lineHeight: 20, marginTop: 5 },
  goldText: { color: '#d4af37', fontSize: 12, fontWeight: '900', marginTop: 9 },
  dayCard: { marginTop: 12, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.20)', padding: 13 },
  day: { color: '#d4af37', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '900' },
  dayTitle: { color: '#fff', fontSize: 16, fontWeight: '900', marginTop: 5 },
  dayText: { color: 'rgba(255,255,255,0.58)', fontSize: 12, lineHeight: 19, marginTop: 4 },
  disclaimer: { color: 'rgba(255,255,255,0.46)', fontSize: 11, lineHeight: 17, marginTop: 12 },
});
