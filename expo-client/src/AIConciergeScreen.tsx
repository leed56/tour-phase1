import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MobileLanguage } from './mobileI18n';
import { getAICopy } from './mobileScreenCopy';
import { ConciergeChatMessage, sendConciergeChatMessage, type GeneratedItinerary } from './tourismApi';
import { saveGeneratedItinerary } from './savedItineraries';
import { getSubscriptionStatus, setSubscriptionStatus, type SubStatus } from './SubscriptionState';
import { SubscriptionPaywallScreen } from './SubscriptionPaywallScreen';
import { RoyalCard } from './components/RoyalCard';
import { RoyalButton } from './components/RoyalButton';
import { royalTheme } from './theme/royalTheme';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: 'live' | 'fallback' | 'local';
};

const quickPrompts = [
  'I land in Colombo 14 June, need halal food, traveling with wife',
  'Plan a 7 day luxury family route with chauffeur',
  'Beach, safari and Galle with premium hotels',
  'Quote-ready honeymoon plan under a luxury budget',
];

const quickPromptsArabic = [
  'أصل إلى كولومبو 14 يونيو وأحتاج طعام حلال مع زوجتي',
  'خطط رحلة عائلية فاخرة 7 أيام مع سائق',
  'شاطئ وسفاري وجالي مع فنادق فاخرة',
  'خطة شهر عسل جاهزة لطلب السعر',
];

const conciergeSystemHint = [
  'Act as Royal Concierge for Ceylon Royal Travels Sri Lanka.',
  'Return a quote-ready answer with these sections: Best route, Day-by-day outline, Hotel style, Chauffeur/vehicle, Halal/family notes when relevant, Safety/weather notes, Quote summary.',
  'Use inquiry-only language. Do not promise confirmed booking, live prices, payment, or availability.',
  'Keep it premium, practical, and Sri Lanka-specific.',
].join('\n');

function buildLocalReply(prompt: string, rtl = false) {
  const lower = prompt.toLowerCase();

  if (rtl) {
    if (prompt.includes('حلال') || prompt.includes('زوج') || prompt.includes('عائل')) {
      return [
        'أفضل مسار: كولومبو → كاندي → نوارا إليا → بنتوتا أو جالي.',
        'خطة الأيام: وصول هادئ في كولومبو، ثقافة كاندي، مزارع الشاي، ثم ساحل فاخر للاسترخاء.',
        'الفنادق: فنادق 5 نجوم أو فيلا خاصة مع خصوصية عالية وخدمة عائلية.',
        'السيارة والسائق: سيارة خاصة مع سائق يتحدث الإنجليزية، وتوقفات مريحة للصلاة والطعام.',
        'ملاحظات حلال: نختار مطاعم حلال أو مأكولات بحرية/نباتية موثوقة ونرتب الوجبات مسبقاً.',
        'ملخص طلب السعر: تاريخ الوصول، عدد المسافرين، مستوى الفندق، نوع السيارة، ومدة الرحلة مطلوبة لإرسال عرض رسمي.',
      ].join('\n');
    }
    if (prompt.includes('سفاري') || prompt.includes('شاطئ')) {
      return [
        'أفضل مسار: كولومبو → جالي → ميريسا أو بنتوتا → يالا أو أوداوالاوي.',
        'خطة الأيام: ساحل جنوبي فاخر، قلعة جالي، يوم استرخاء، ثم سفاري خاص في الصباح الباكر.',
        'الفنادق: منتجع شاطئي فاخر مع ليلة سفاري لودج أو فيلا قريبة من الحديقة.',
        'السيارة والسائق: سيارة خاصة طوال الرحلة مع جيب سفاري منفصل داخل الحديقة.',
        'ملاحظات الأمان: نوصي بسفاري صباحي، ملابس خفيفة، ومراجعة حالة البحر قبل أنشطة القوارب.',
        'ملخص طلب السعر: نحتاج الشهر، عدد المسافرين، فئة الفندق، وهل تفضلون ميريسا أم بنتوتا.',
      ].join('\n');
    }
    return [
      'أفضل مسار: كولومبو → سيجيريا → كاندي → إيلا → جالي والساحل الجنوبي.',
      'خطة الأيام: وصول VIP، تراث وثقافة، منطقة الشاي، ثم نهاية شاطئية فاخرة.',
      'الفنادق: مزيج من منتجع تراثي، بنغل شاي، وفيلا ساحلية.',
      'السيارة والسائق: سيارة خاصة مريحة مع سائق وخطة توقفات قصيرة.',
      'ملاحظات الأمان: تجنب الرحلات الطويلة جداً في يوم واحد، واترك وقتاً كافياً بين المدن.',
      'ملخص طلب السعر: أرسل تاريخ الوصول، عدد الأيام، عدد المسافرين، والميزانية التقريبية.',
    ].join('\n');
  }

  if (lower.includes('halal') || lower.includes('wife') || lower.includes('family')) {
    return [
      'Best route: Colombo arrival → Kandy culture → Nuwara Eliya tea country → Bentota or Galle coast.',
      'Day-by-day outline: soft arrival near Colombo, Temple of the Tooth and viewpoints in Kandy, tea estates and cool weather in Nuwara Eliya, then a relaxed beach finale.',
      'Hotel style: 5-star city comfort, a colonial tea-country hotel, and a private beach resort or villa with privacy.',
      'Chauffeur/vehicle: private sedan for couples or van for families, with flexible prayer, dining, and photo stops.',
      'Halal/family notes: prioritize halal-friendly restaurants, seafood or vegetarian alternatives, slower travel days, and family-safe evening plans.',
      'Quote summary: arrival date, travelers, hotel level, vehicle type, meal preferences, and final city are enough to prepare an inquiry quote.',
    ].join('\n');
  }
  if (lower.includes('safari') || lower.includes('beach') || lower.includes('galle')) {
    return [
      'Best route: Colombo → Galle Fort → Mirissa or Bentota → Yala or Udawalawe safari.',
      'Day-by-day outline: coastal drive, Galle heritage walk, luxury beach day, private safari morning, then return with a relaxed buffer.',
      'Hotel style: boutique Galle fort stay, premium beach resort, and safari lodge or nearby villa depending on comfort level.',
      'Chauffeur/vehicle: private chauffeur vehicle for transfers, plus a separate licensed safari jeep for the park.',
      'Safety/weather notes: start safari early, keep beach activities weather-dependent, and avoid overloading the coastal day.',
      'Quote summary: confirm month, guest count, preferred beach area, and whether safari should be Yala or Udawalawe.',
    ].join('\n');
  }
  if (lower.includes('honeymoon') || lower.includes('luxury')) {
    return [
      'Best route: Colombo VIP arrival → Sigiriya retreat → Kandy → Ella or Hatton → Galle coast.',
      'Day-by-day outline: heritage and private dining, scenic hill country, tea estate luxury, then a slow beach ending near Galle or Bentota.',
      'Hotel style: private plunge-pool resort, tea bungalow, and coastal suite with romantic dining options.',
      'Chauffeur/vehicle: premium private car with scenic stops and luggage support throughout.',
      'Safety/weather notes: keep long drives split across regions and avoid tight same-day hill-country transfers.',
      'Quote summary: travel month, number of nights, hotel category, honeymoon extras, and budget range are needed for a refined inquiry.',
    ].join('\n');
  }
  return [
    'Best route: Colombo VIP arrival → Sigiriya heritage → Kandy culture → Ella tea country → Galle Fort and south coast.',
    'Day-by-day outline: arrival recovery, cultural triangle, hill-country scenery, then premium coastal relaxation.',
    'Hotel style: luxury city hotel, nature resort, tea bungalow, and boutique beach property.',
    'Chauffeur/vehicle: private chauffeur car or van with scenic stops and flexible timing.',
    'Safety/weather notes: avoid rushed transfers, keep safari and beach plans weather-aware, and leave buffer time before departure.',
    'Quote summary: share dates, travelers, hotel level, interests, and preferred pace to turn this into an inquiry-ready proposal.',
  ].join('\n');
}

function buildConciergeRequest(prompt: string) {
  return `${conciergeSystemHint}\n\nTraveler message:\n${prompt}`;
}

function buildSavedPlan(reply: string, language: MobileLanguage): GeneratedItinerary {
  const lines = reply.split('\n').map((line) => line.trim()).filter(Boolean);
  const summary = lines.slice(0, 2).join(' ');

  return {
    title: language === 'ar' ? 'خطة من المساعد الملكي' : 'Royal Concierge Plan',
    summary: summary || reply.slice(0, 220),
    estimatedStyle: language === 'ar' ? 'طلب استشارة فاخر' : 'Luxury concierge inquiry',
    suggestedPois: ['Colombo', 'Kandy', 'Nuwara Eliya', 'Galle', 'South Coast'],
    disclaimer: language === 'ar'
      ? 'هذه خطة استشارية أولية وليست حجزاً مؤكداً أو سعراً نهائياً.'
      : 'This is an inquiry-ready concierge outline, not a confirmed booking or final price.',
    days: [
      {
        day: 1,
        title: language === 'ar' ? 'ملخص المساعد' : 'Concierge summary',
        morning: lines[0] || reply,
        afternoon: lines[1] || 'Refine route, hotel style, chauffeur needs, and traveler preferences.',
        evening: lines[2] || 'Prepare the details for a quote request when the traveler is ready.',
        hotelSuggestion: lines.find((line) => line.toLowerCase().includes('hotel') || line.includes('الفنادق')) || undefined,
        chauffeurNote: lines.find((line) => line.toLowerCase().includes('chauffeur') || line.toLowerCase().includes('vehicle') || line.includes('السيارة')) || undefined,
      },
    ],
  };
}

function MessageText({ text, isUser, textAlign }: { text: string; isUser: boolean; textAlign: 'left' | 'right' }) {
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);
  if (isUser || lines.length <= 1) {
    return <Text style={[styles.messageText, isUser ? styles.userText : styles.assistantText, { textAlign }]}>{text}</Text>;
  }

  return (
    <View style={styles.structuredReply}>
      {lines.map((line, index) => {
        const [heading, ...body] = line.split(':');
        const hasHeading = body.length > 0 && heading.length < 34;
        return (
          <View key={`${line}-${index}`} style={styles.replyLine}>
            {hasHeading ? (
              <>
                <Text style={[styles.replyHeading, { textAlign }]}>{heading}</Text>
                <Text style={[styles.assistantText, { textAlign }]}>{body.join(':').trim()}</Text>
              </>
            ) : (
              <Text style={[styles.assistantText, { textAlign }]}>{line}</Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

export function AIConciergeScreen({ language = 'en' }: { language?: MobileLanguage }) {
  const copy = getAICopy(language);
  const isRTL = language === 'ar';
  const textAlign = isRTL ? 'right' : 'left';
  const rowDirection = isRTL ? 'row-reverse' : 'row';
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [replyMode, setReplyMode] = useState<'local' | 'live' | 'fallback'>('local');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      source: 'local',
      text: isRTL
        ? 'مرحباً. أخبرني بتاريخ الوصول، عدد المسافرين، الطعام الحلال أو العائلة، الميزانية، والمدن المفضلة. سأحولها إلى خطة جاهزة لطلب السعر.'
        : 'Welcome to your Royal Concierge. Tell me your arrival date, travelers, halal/family needs, budget, and preferred pace. I will shape it into a quote-ready Sri Lanka plan.',
    },
  ]);
  const canSend = input.trim().length > 0 && !isSending;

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

  const suggested = useMemo(() => (isRTL ? quickPromptsArabic : quickPrompts), [isRTL]);
  const latestAssistantReply = [...messages].reverse().find((message) => message.role === 'assistant' && message.id !== 'welcome');

  const sendPrompt = async (text: string) => {
    const prompt = text.trim();
    if (!prompt || isSending) return;

    if (subStatus === 'free' && messageCount >= 3) {
      setShowPaywall(true);
      return;
    }

    const userMessage: ChatMessage = { id: `user-${Date.now()}`, role: 'user', text: prompt };
    const nextMessages = [...messages, userMessage];
    setInput('');
    setIsSending(true);
    setMessages(nextMessages);

    try {
      const apiHistory: ConciergeChatMessage[] = nextMessages
        .filter((message) => message.role === 'user' || message.role === 'assistant')
        .map((message) => ({ role: message.role, text: message.text }));

      const reply = await sendConciergeChatMessage({ language, message: buildConciergeRequest(prompt), history: apiHistory });

      if (subStatus === 'free') {
        const newCount = messageCount + 1;
        setMessageCount(newCount);
        await AsyncStorage.setItem('ceylon_free_messages_count', String(newCount));
      }

      const finalReply = reply || buildLocalReply(prompt, isRTL);
      const source = reply ? 'live' : 'fallback';
      setReplyMode(source);
      setMessages((current) => [
        ...current,
        { id: `assistant-${Date.now()}`, role: 'assistant', text: finalReply, source },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const saveLatestPlan = async () => {
    if (!latestAssistantReply || isSaving) return;
    setIsSaving(true);
    const saved = await saveGeneratedItinerary({
      itinerary: buildSavedPlan(latestAssistantReply.text, language),
      language,
      style: 'Royal Concierge Chat',
      source: latestAssistantReply.source === 'live' ? 'gemini' : latestAssistantReply.source || 'fallback',
    });
    setIsSaving(false);

    Alert.alert(
      saved ? (isRTL ? 'تم حفظ الخطة' : 'Plan saved') : (isRTL ? 'تعذر الحفظ' : 'Save failed'),
      saved
        ? (isRTL ? 'تمت إضافة خطة المساعد إلى My Trips.' : 'The concierge plan was added to My Trips.')
        : (isRTL ? 'حاول مرة أخرى بعد قليل.' : 'Please try again in a moment.'),
    );
  };

  if (showPaywall) {
    return (
      <SubscriptionPaywallScreen
        onSubscribe={async () => {
          await setSubscriptionStatus('royal');
          setSubStatus('royal');
          setShowPaywall(false);
        }}
        onSkip={() => setShowPaywall(false)}
        onRestore={async () => {
          await setSubscriptionStatus('royal');
          setSubStatus('royal');
          setShowPaywall(false);
        }}
      />
    );
  }

  return (
    <View style={styles.panel}>
      <RoyalCard variant="emerald" style={styles.heroCard} contentStyle={styles.heroContent}>
        <View style={[styles.heroTop, { flexDirection: rowDirection }]}> 
          <View style={styles.iconCircle}><Ionicons name="sparkles" size={30} color={royalTheme.colors.gold} /></View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.kicker, { textAlign }]}>{replyMode === 'live' ? 'LIVE CONCIERGE' : replyMode === 'fallback' ? 'QUOTE-READY FALLBACK' : 'ROYAL AI CONCIERGE'}</Text>
            <Text style={[styles.title, { textAlign }]}>{copy.title}</Text>
          </View>
        </View>
        <Text style={[styles.text, { textAlign }]}>{copy.text}</Text>
        <View style={[styles.intelRow, { flexDirection: rowDirection }]}> 
          <IntelPill icon="map-outline" label="Route" />
          <IntelPill icon="bed-outline" label="Hotels" />
          <IntelPill icon="car-sport-outline" label="Vehicle" />
          <IntelPill icon="shield-checkmark-outline" label="Safety" />
        </View>
      </RoyalCard>

      {subStatus === 'free' && (
        <View style={[styles.gatingBanner, { flexDirection: rowDirection }]}> 
          <Ionicons name="lock-closed" size={14} color={royalTheme.colors.goldSoft} />
          <Text style={styles.gatingBannerText}>Free plan: {messageCount}/3 messages today.</Text>
          <Pressable onPress={() => setShowPaywall(true)}><Text style={styles.gatingBannerLink}>Upgrade</Text></Pressable>
        </View>
      )}

      <Text style={[styles.sectionLabel, { textAlign }]}>{isRTL ? 'ابدأ بطلب جاهز' : 'Quote-ready quick starts'}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.quickWrap, { flexDirection: rowDirection }]}> 
        {suggested.map((prompt) => (
          <Pressable key={prompt} style={styles.quickChip} onPress={() => sendPrompt(prompt)} disabled={isSending}>
            <Ionicons name="flash" size={13} color={royalTheme.colors.gold} />
            <Text style={[styles.quickText, { textAlign }]}>{prompt}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.chatBox}>
        {messages.map((message) => {
          const userAlign = isRTL ? 'flex-start' : 'flex-end';
          const assistantAlign = isRTL ? 'flex-end' : 'flex-start';
          const isUser = message.role === 'user';
          return (
            <View key={message.id} style={[styles.message, isUser ? styles.userMessage : styles.assistantMessage, { alignSelf: isUser ? userAlign : assistantAlign }]}> 
              {!isUser && <Text style={styles.assistantBadge}>{message.source === 'live' ? 'LIVE ROYAL ADVISOR' : message.source === 'fallback' ? 'CURATED ROYAL ADVISOR' : 'ROYAL ADVISOR'}</Text>}
              <MessageText text={message.text} isUser={isUser} textAlign={textAlign} />
            </View>
          );
        })}
        {isSending && (
          <View style={[styles.message, styles.assistantMessage, { alignSelf: isRTL ? 'flex-end' : 'flex-start' }]}> 
            <View style={[styles.typingRow, { flexDirection: rowDirection }]}> 
              <ActivityIndicator size="small" color={royalTheme.colors.gold} />
              <Text style={[styles.assistantText, { textAlign }]}>{isRTL ? 'يجهز المساعد خطة قابلة لطلب السعر...' : 'Royal Concierge is preparing a quote-ready answer...'}</Text>
            </View>
          </View>
        )}
      </View>

      <View style={[styles.inputRow, { flexDirection: rowDirection }]}> 
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder={isRTL ? 'مثال: أصل 14 يونيو، زوجان، طعام حلال...' : 'Example: landing 14 June, couple, halal food...'}
          placeholderTextColor="rgba(255,255,255,0.35)"
          style={[styles.input, { textAlign }]}
          multiline
        />
        <Pressable onPress={() => sendPrompt(input)} disabled={!canSend} style={[styles.sendButton, !canSend && styles.sendButtonDisabled]}>
          {isSending ? <ActivityIndicator size="small" color="#080705" /> : <Ionicons name="send" size={18} color="#080705" />}
        </Pressable>
      </View>

      <View style={[styles.actionRow, { flexDirection: rowDirection }]}> 
        <RoyalButton label={isRTL ? 'طلب عرض سفر فاخر' : 'Request luxury quote'} icon="diamond-outline" variant="outline" onPress={() => sendPrompt(isRTL ? 'أريد تحويل هذه الخطة إلى طلب سعر فاخر' : 'Turn this concierge plan into a luxury quote request summary')} style={styles.actionButton} />
        <RoyalButton label={isRTL ? 'حفظ في رحلاتي' : 'Save to My Trips'} icon="bookmark-outline" variant="solid" onPress={saveLatestPlan} disabled={!latestAssistantReply || isSaving} style={styles.actionButton} />
      </View>
      <Text style={[styles.note, { textAlign }]}>{isRTL ? 'المساعد للاستشارة وطلب السعر فقط، وليس للحجز أو الدفع المباشر.' : 'Concierge answers are for discovery and quote inquiry only, not confirmed booking or payment.'}</Text>
    </View>
  );
}

function IntelPill({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return <View style={styles.intelPill}><Ionicons name={icon} size={14} color={royalTheme.colors.goldSoft} /><Text style={styles.intelText}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  panel: { gap: 14 },
  heroCard: { borderRadius: 30 },
  heroContent: { padding: 18 },
  heroTop: { alignItems: 'center', gap: 14 },
  iconCircle: { width: 62, height: 62, borderRadius: 31, borderWidth: 1, borderColor: 'rgba(212,175,55,0.34)', backgroundColor: 'rgba(212,175,55,0.10)', alignItems: 'center', justifyContent: 'center' },
  kicker: { color: royalTheme.colors.gold, fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.4 },
  title: { color: '#fff', fontSize: 28, fontWeight: '900', marginTop: 4 },
  text: { color: 'rgba(255,255,255,0.66)', fontSize: 14, lineHeight: 22, marginTop: 12 },
  intelRow: { flexWrap: 'wrap', gap: 8, marginTop: 16 },
  intelPill: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(244,183,68,0.18)', backgroundColor: 'rgba(244,183,68,0.08)', paddingHorizontal: 10, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 5 },
  intelText: { color: royalTheme.colors.goldSoft, fontSize: 11, fontWeight: '900' },
  sectionLabel: { color: '#fff', fontSize: 15, fontWeight: '900', marginTop: 4 },
  quickWrap: { gap: 8, paddingRight: 8 },
  quickChip: { maxWidth: 250, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(212,175,55,0.22)', backgroundColor: 'rgba(212,175,55,0.08)', paddingHorizontal: 12, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 6 },
  quickText: { color: '#d4af37', fontSize: 11, fontWeight: '900', flexShrink: 1 },
  chatBox: { gap: 10, marginTop: 2 },
  message: { borderRadius: 22, padding: 14 },
  userMessage: { backgroundColor: '#d4af37', maxWidth: '86%' },
  assistantMessage: { backgroundColor: 'rgba(255,255,255,0.075)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', maxWidth: '94%' },
  assistantBadge: { color: royalTheme.colors.gold, fontSize: 9, fontWeight: '900', letterSpacing: 1.1, marginBottom: 8 },
  messageText: { fontSize: 13, lineHeight: 20, fontWeight: '700' },
  userText: { color: '#080705' },
  assistantText: { color: 'rgba(255,255,255,0.82)', fontSize: 13, lineHeight: 20, fontWeight: '700' },
  structuredReply: { gap: 10 },
  replyLine: { borderLeftWidth: 2, borderLeftColor: 'rgba(212,175,55,0.35)', paddingLeft: 10 },
  replyHeading: { color: royalTheme.colors.goldSoft, fontSize: 11, lineHeight: 16, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 2 },
  typingRow: { alignItems: 'center', gap: 8 },
  inputRow: { gap: 10, alignItems: 'center', marginTop: 2 },
  input: { flex: 1, minHeight: 52, maxHeight: 110, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(0,0,0,0.24)', paddingHorizontal: 15, paddingVertical: 12, color: '#fff' },
  sendButton: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#d4af37', alignItems: 'center', justifyContent: 'center' },
  sendButtonDisabled: { opacity: 0.42 },
  actionRow: { gap: 10, alignItems: 'center' },
  actionButton: { flex: 1 },
  note: { color: 'rgba(255,255,255,0.38)', fontSize: 11, lineHeight: 17 },
  gatingBanner: { alignItems: 'center', gap: 8, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(244,183,68,0.22)', backgroundColor: 'rgba(244,183,68,0.08)', padding: 12 },
  gatingBannerText: { color: 'rgba(255,255,255,0.76)', fontSize: 12, flex: 1, fontWeight: '700' },
  gatingBannerLink: { color: '#f4b744', fontSize: 12, fontWeight: '900', textDecorationLine: 'underline' },
});
