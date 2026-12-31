import { Image, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MobileLanguage } from './mobileI18n';
import { getAICopy } from './mobileScreenCopy';
import { getExtraCopy } from './extraI18n';
import { buildSavedPlanFromReply, parseAssistantSections } from './conciergeUtils';
import { FREE_TIER_DAILY_LIMIT, getConciergeUsageCount, incrementConciergeUsageCount, setConciergeUsageCount } from './freeTierLimits';
import { ConciergeChatMessage, sendConciergeChatMessageDetailed } from './tourismApi';
import { saveGeneratedItinerary } from './savedItineraries';
import { convertGeneratedItineraryToTrip, loadScopedTrips, saveScopedTrips, syncTripToCloud } from './tripPlannerService';
import { getAuthenticatedCrowdUser } from './crowdFeedService';
import { buildMobileWhatsAppUrl, loadMobileBookingSettings, type MobileBookingSettings } from './mobileBookingSettings';
import { bookingAffiliateDisclosure, bookingAffiliateUrl, bookingCtaLabel, openBookingAffiliateUrl } from './ProductionConfig';
import { royalFonts } from './theme/royalFonts';
import { getSubscriptionStatus, purchaseRoyalSubscription, restoreRoyalSubscription, type SubStatus } from './SubscriptionState';
import { SubscriptionPaywallScreen } from './SubscriptionPaywallScreen';
import { RoyalCard } from './components/RoyalCard';
import { RoyalButton } from './components/RoyalButton';
import { royalTheme } from './theme/royalTheme';
import { useAppSession } from './navigation/AppSessionContext';
import {
  buildConciergeLocalReply,
  conciergeBadge,
  conciergeKicker,
  conciergeQuickPrompts,
  createConciergeTranslator,
  welcomeMessage,
} from './conciergeI18n';

const CONCIERGE_BOOKING_DESTINATIONS = [
  'Sigiriya',
  'Kandy',
  'Galle',
  'Mirissa',
  'Ella',
  'Colombo',
  'Nuwara Eliya',
  'Yala',
  'Trincomalee',
  'Jaffna',
  'Bentota',
  'Dambulla',
  'Anuradhapura',
  'Polonnaruwa',
  'Arugam Bay',
  'Weligama',
];

function detectBookingDestination(text: string): string | null {
  const lower = text.toLowerCase();
  const mentionsStay = /hotel|hôtel|resort|villa|stay|séjour|hébergement|lodge|bungalow|booking|accommodation/.test(lower);
  const matched = CONCIERGE_BOOKING_DESTINATIONS.find((place) => lower.includes(place.toLowerCase()));
  if (matched) return `${matched} Sri Lanka`;
  return mentionsStay ? 'Sri Lanka' : null;
}

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: 'live' | 'fallback' | 'local';
};

function buildConciergeRequest(prompt: string, language: MobileLanguage) {
  if (language === 'fr') {
    const frHint = [
      'Agis en tant que Concierge Royal pour Ceylon Royal Travels Sri Lanka.',
      'RÉPONDS EXCLUSIVEMENT EN FRANÇAIS (aucun mot anglais).',
      'Retourne une réponse prête pour devis avec ces sections exactes : Meilleur itinéraire, Programme jour par jour, Style d’hôtels, Chauffeur / véhicule, Notes gastronomie et voyage (adapte à la préférence alimentaire choisie — mentionne halal uniquement si demandé), Notes sécurité et météo, Résumé du devis.',
      'Utilise un ton de demande de devis uniquement (ne promets pas de réservation confirmée ni de tarif définitif).',
      'Reste premium, concret et spécifique au Sri Lanka.',
    ].join('\n');
    return `${frHint}\n\nMessage du voyageur :\n${prompt}`;
  }
  const hint = [
    'Act as Royal Concierge for Ceylon Royal Travels Sri Lanka.',
    `Respond exclusively in language code "${language}".`,
    'Return a quote-ready answer with these sections: Best route, Day-by-day outline, Hotel style, Chauffeur/vehicle, Dining & travel notes (tailor to the selected food preference — only mention halal if requested), Safety/weather notes, Quote summary.',
    'Use inquiry-only language. Do not promise confirmed booking, live prices, payment, or availability.',
    'Keep it premium, practical, and Sri Lanka-specific.',
  ].join('\n');
  return `${hint}\n\nTraveler message:\n${prompt}`;
}

function MessageText({
  text,
  isUser,
  textAlign,
  tConcierge,
}: {
  text: string;
  isUser: boolean;
  textAlign: 'left' | 'right';
  tConcierge: ReturnType<typeof createConciergeTranslator>;
}) {
  if (isUser) {
    return <Text style={[styles.messageText, styles.userText, { textAlign }]}>{text}</Text>;
  }

  const sections = parseAssistantSections(text, tConcierge);
  if (sections.length <= 1 && !text.includes(':')) {
    return <Text style={[styles.messageText, styles.assistantText, { textAlign }]}>{text}</Text>;
  }

  return (
    <View style={styles.structuredReply}>
      {sections.map((section) => {
        const lines = section.body.split('\n').map((l) => l.trim()).filter(Boolean);
        return (
          <View key={section.key} style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name={section.icon} size={14} color={royalTheme.colors.gold} />
              <Text style={[styles.replyHeading, { textAlign }]}>{section.title}</Text>
            </View>
            <View style={styles.sectionBodyWrap}>
              {lines.map((line, idx) => (
                <Text key={`${section.key}-${idx}`} style={[styles.assistantText, { textAlign }]}>
                  {line}
                </Text>
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function AIConciergeScreen({
  language = 'en',
  initialPrompt,
  onPromptConsumed,
}: {
  language?: MobileLanguage;
  initialPrompt?: string | null;
  onPromptConsumed?: () => void;
}) {
  const copy = getAICopy(language);
  const { tMain } = useAppSession();
  const tConcierge = useMemo(() => createConciergeTranslator(language), [language]);
  const isRTL = language === 'ar';
  const textAlign = isRTL ? 'right' : 'left';
  const rowDirection = isRTL ? 'row-reverse' : 'row';
  const [input, setInput] = useState('');
  const [foodPreference, setFoodPreference] = useState<'any' | 'halal' | 'vegetarian' | 'seafood'>('any');
  const [isSending, setIsSending] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [replyMode, setReplyMode] = useState<'local' | 'live' | 'fallback'>('local');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const canSend = input.trim().length > 0 && !isSending;

  const [subStatus, setSubStatus] = useState<SubStatus>('free');
  const [messageCount, setMessageCount] = useState(0);
  const [showPaywall, setShowPaywall] = useState(false);
  const [savingMessageId, setSavingMessageId] = useState<string | null>(null);
  const [showContactPanel, setShowContactPanel] = useState(false);
  const [bookingSettings, setBookingSettings] = useState<MobileBookingSettings | null>(null);
  const chatScrollRef = useRef<ScrollView | null>(null);

  useEffect(() => {
    async function checkSub() {
      const status = await getSubscriptionStatus();
      setSubStatus(status);
      setMessageCount(await getConciergeUsageCount());
    }
    void checkSub();
  }, []);

  useEffect(() => {
    loadMobileBookingSettings().then(setBookingSettings);
  }, []);

  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        source: 'local',
        text: welcomeMessage(tConcierge),
      },
    ]);
  }, [tConcierge]);

  useEffect(() => {
    if (!initialPrompt?.trim()) return;
    setInput(initialPrompt.trim());
    onPromptConsumed?.();
  }, [initialPrompt, onPromptConsumed]);

  const suggested = useMemo(() => conciergeQuickPrompts(tConcierge), [tConcierge]);
  const latestAssistantReply = [...messages].reverse().find((message) => message.role === 'assistant' && message.id !== 'welcome');
  const messagesRemaining = subStatus === 'royal' ? null : Math.max(0, FREE_TIER_DAILY_LIMIT - messageCount);

  useEffect(() => {
    if (messages.length > 1) chatScrollRef.current?.scrollToEnd({ animated: true });
  }, [messages, isSending]);

  const sendPrompt = async (text: string) => {
    const prompt = text.trim();
    if (!prompt || isSending) return;

    if (subStatus === 'free' && messageCount >= FREE_TIER_DAILY_LIMIT) {
      setShowPaywall(true);
      return;
    }

    const userMessage: ChatMessage = { id: `user-${Date.now()}`, role: 'user', text: prompt };
    const nextMessages = [...messages, userMessage];
    setInput('');
    setIsSending(true);
    setMessages(nextMessages);

    try {
      const apiHistory: ConciergeChatMessage[] = messages
        .filter((message) => message.role === 'user' || message.role === 'assistant')
        .map((message) => ({ role: message.role, text: message.text }));

      const foodLabelsFr = { any: '', halal: 'halal', vegetarian: 'végétarien', seafood: 'fruits de mer' };
      const foodTag =
        foodPreference === 'any'
          ? ''
          : language === 'fr'
            ? ` (Préférence alimentaire : ${foodLabelsFr[foodPreference]})`
            : ` (Food preference: ${foodPreference})`;
      const apiRes = await sendConciergeChatMessageDetailed({
        language,
        message: buildConciergeRequest(`${prompt}${foodTag}`, language),
        history: apiHistory,
      });

      if (!apiRes.ok) {
        if (apiRes.code === 'QUOTA_EXCEEDED' || apiRes.code === 'ANON_QUOTA_EXCEEDED') {
          if (apiRes.quota?.limit && apiRes.quota.limit > 0) setMessageCount(apiRes.quota.limit);
          setShowPaywall(true);
          return;
        }
        const localReply = buildConciergeLocalReply(prompt, language);
        setReplyMode('local');
        setMessages((current) => [
          ...current,
          { id: `assistant-${Date.now()}`, role: 'assistant', text: localReply, source: 'local' },
        ]);
        return;
      }

      // Preserve exact backend source: NEVER present curated_fallback as live Gemini AI.
      const source: 'live' | 'fallback' = apiRes.source === 'gemini' ? 'live' : 'fallback';
      const quotaConsumed = apiRes.quota?.consumed ?? (source === 'live');

      // Trust server-authoritative quota count when available; never consume local live allowance on curated fallback.
      if (subStatus === 'free') {
        if (apiRes.quota && apiRes.quota.limit > 0 && apiRes.quota.remaining >= 0) {
          const used = Math.max(0, apiRes.quota.limit - apiRes.quota.remaining);
          setMessageCount(used);
          await setConciergeUsageCount(used);
        } else if (source === 'live' && quotaConsumed) {
          const newCount = await incrementConciergeUsageCount();
          setMessageCount(newCount);
        }
      }

      setReplyMode(source);
      setMessages((current) => [
        ...current,
        { id: `assistant-${Date.now()}`, role: 'assistant', text: apiRes.data, source },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const saveReply = async (message: ChatMessage) => {
    if (message.role !== 'assistant' || message.id === 'welcome' || savingMessageId) return;
    setSavingMessageId(message.id);
    const mappedSource = message.source === 'live' ? 'gemini' : message.source === 'fallback' ? 'curated_fallback' : 'local';
    const plan = buildSavedPlanFromReply(message.text, language);
    const saved = await saveGeneratedItinerary({
      itinerary: plan,
      language,
      style: 'Royal Concierge Chat',
      source: mappedSource,
    });
    if (saved) {
      const uid = getAuthenticatedCrowdUser()?.uid || 'guest';
      const existing = await loadScopedTrips(uid);
      const newTrip = convertGeneratedItineraryToTrip({ itinerary: plan, scopeId: uid, source: mappedSource });
      await saveScopedTrips(uid, [newTrip, ...existing]);
      if (uid !== 'guest') void syncTripToCloud(uid, newTrip);
    }
    setSavingMessageId(null);

    Alert.alert(
      saved ? tConcierge('concierge.saveSuccessTitle') : tConcierge('concierge.saveFailTitle'),
      saved ? tConcierge('concierge.saveSuccessText') : tConcierge('concierge.saveFailText'),
    );
  };

  const saveLatestPlan = async () => {
    if (!latestAssistantReply || isSaving) return;
    setIsSaving(true);
    await saveReply(latestAssistantReply);
    setIsSaving(false);
  };

  const handleRequestQuote = () => {
    if (!latestAssistantReply) return;
    setShowContactPanel(true);
  };

  const buildContactMessage = () => {
    const userAsk = [...messages].reverse().find((message) => message.role === 'user')?.text || '';
    const plan = latestAssistantReply?.text || '';
    return `Ceylon Royal Travels — concierge quote request\n\n${userAsk}\n\n${plan}`.trim();
  };

  const handleSendWhatsApp = () => {
    const number = bookingSettings?.whatsappNumber || '94714938118';
    const url = buildMobileWhatsAppUrl(number, buildContactMessage());
    Linking.openURL(url).catch(() => undefined);
    setShowContactPanel(false);
  };

  const handleSendEmail = () => {
    const email = bookingSettings?.contactEmail || 'inquiry@disruptive.lk';
    const subject = encodeURIComponent('Ceylon Royal Travels — concierge quote request');
    const body = encodeURIComponent(buildContactMessage());
    Linking.openURL(`mailto:${email}?subject=${subject}&body=${body}`).catch(() => undefined);
    setShowContactPanel(false);
  };

  if (showPaywall) {
    return (
      <SubscriptionPaywallScreen
        language={language}
        onSubscribe={() => {
          setSubStatus('royal');
          setShowPaywall(false);
        }}
        onSkip={() => setShowPaywall(false)}
        onRestore={() => {
          setSubStatus('royal');
          setShowPaywall(false);
        }}
      />
    );
  }

  const hasConversation = messages.length > 1;

  return (
    <KeyboardAvoidingView style={styles.panel} behavior={Platform.OS==="ios"?"padding":undefined}>
      <ScrollView ref={chatScrollRef} style={styles.chatScroll} contentContainerStyle={styles.chatBox} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      {!hasConversation ? (
        <View style={styles.welcome}>
          <Image source={require('../assets/home/travel-concierge.png')} style={styles.portrait}/>
          <LinearGradient colors={['#0c3a31','#0c3a31ef','#0b332a00']} start={{x:0,y:0}} end={{x:1,y:0}} locations={[0,.49,.78]} style={StyleSheet.absoluteFill}/>
          <View style={{width:'59%',paddingVertical:18,paddingLeft:16,gap:7}}>
            <Text style={styles.kicker}>{conciergeKicker(tConcierge,replyMode)}</Text>
            <Text style={styles.title}>{language==='en'?'Where to next?':copy.title}</Text>
            <Text style={styles.intro}>{language==='en'?'Tell me your dates, interests and budget. I’ll suggest a route.':copy.text}</Text>
          </View>
        </View>
      ) : null}

      {subStatus === 'free' && (
        <View style={[styles.gatingBanner, { flexDirection: rowDirection }]}>
          <Ionicons name="lock-closed" size={14} color={royalTheme.colors.goldSoft} />
          <Text style={styles.gatingBannerText}>
            {messagesRemaining === 0
              ? tMain('freeTier.conciergeLimit')
              : tMain('freeTier.conciergeRemaining').replace('{count}', String(messagesRemaining))}
          </Text>
          <Pressable onPress={() => setShowPaywall(true)}><Text style={styles.gatingBannerLink}>{tConcierge('concierge.upgrade')}</Text></Pressable>
        </View>
      )}

      {!hasConversation ? (
        <View style={styles.quickSection}>
          <Text style={[styles.sectionLabel, { textAlign }]}>{language==='en'?'Start with an idea':tConcierge('concierge.quickStarts')}</Text>
          <View style={styles.quickWrap}>
            {suggested.map((prompt,index) => (
              <Pressable key={prompt} accessibilityRole="button" style={[styles.quickChip,{flexDirection:rowDirection}]} onPress={() => sendPrompt(prompt)} disabled={isSending}>
                <Ionicons name={(['sunny-outline','car-outline','map-outline','heart-outline'] as const)[index%4]} size={19} color={royalTheme.colors.goldSoft}/>
                <Text style={[styles.quickText, { textAlign }]}>{prompt}</Text>
                <Ionicons name="arrow-forward" size={16} color={royalTheme.colors.gold}/>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}


        {messages.filter(message=>message.id!=='welcome' || hasConversation).map((message) => {
          const userAlign = isRTL ? 'flex-start' : 'flex-end';
          const assistantAlign = isRTL ? 'flex-end' : 'flex-start';
          const isUser = message.role === 'user';
          const canSave = !isUser && message.id !== 'welcome';
          return (
            <View key={message.id} style={[styles.message, isUser ? styles.userMessage : styles.assistantMessage, { alignSelf: isUser ? userAlign : assistantAlign }]}>
              {!isUser && <Text style={styles.assistantBadge}>{conciergeBadge(tConcierge, message.source)}</Text>}
              <MessageText text={message.text} isUser={isUser} textAlign={textAlign} tConcierge={tConcierge} />
              {canSave ? (
                <View style={styles.replyFooter}>
                  <View style={[styles.replyFooterRow, { flexDirection: rowDirection }]}>
                    <Pressable onPress={() => saveReply(message)} disabled={savingMessageId === message.id} style={styles.inlineSave}>
                      {savingMessageId === message.id ? (
                        <ActivityIndicator size="small" color={royalTheme.colors.gold} />
                      ) : (
                        <>
                          <Ionicons name="bookmark-outline" size={13} color={royalTheme.colors.gold} />
                          <Text style={styles.inlineSaveText}>{tConcierge('concierge.saveInline')}</Text>
                        </>
                      )}
                    </Pressable>
                    {detectBookingDestination(message.text) ? (
                      <Pressable
                        onPress={() => void openBookingAffiliateUrl(bookingAffiliateUrl(detectBookingDestination(message.text) || 'Sri Lanka'))}
                        style={styles.inlineBookingBtn}
                      >
                        <Ionicons name="open-outline" size={13} color={royalTheme.colors.gold} />
                        <Text style={styles.inlineBookingText}>{bookingCtaLabel(language)}</Text>
                      </Pressable>
                    ) : null}
                  </View>
                  {detectBookingDestination(message.text) ? (
                    <Text style={[styles.inlineDisclosure, { textAlign }]}>{bookingAffiliateDisclosure(language)}</Text>
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        })}
        {isSending && (
          <View style={[styles.message, styles.assistantMessage, { alignSelf: isRTL ? 'flex-end' : 'flex-start' }]}>
            <View style={[styles.typingRow, { flexDirection: rowDirection }]}>
              <ActivityIndicator size="small" color={royalTheme.colors.gold} />
              <Text style={[styles.assistantText, { textAlign }]}>{tConcierge('concierge.typing')}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.composerDock}>
        {latestAssistantReply ? (
          <View style={[styles.actionRow, { flexDirection: rowDirection }]}>
            <RoyalButton label={tConcierge('concierge.requestQuote')} icon="diamond-outline" variant="outline" onPress={handleRequestQuote} style={styles.actionButton} />
            <RoyalButton label={tConcierge('concierge.saveLatest')} icon="bookmark-outline" variant="gold" onPress={saveLatestPlan} disabled={isSaving} style={styles.actionButton} />
          </View>
        ) : null}

        {showContactPanel ? (
          <View style={styles.contactPanel}>
            <View style={[styles.contactPanelHeader, { flexDirection: rowDirection }]}>
              <Ionicons name="paper-plane-outline" size={18} color={royalTheme.colors.gold} />
              <Text style={[styles.contactPanelTitle, { textAlign }]}>{tConcierge('concierge.contactPanelTitle')}</Text>
            </View>
            <Text style={[styles.contactPanelText, { textAlign }]}>{tConcierge('concierge.contactPanelText')}</Text>
            <View style={[styles.contactActions, { flexDirection: rowDirection }]}>
              <Pressable onPress={handleSendWhatsApp} style={styles.whatsappButton}>
                <Ionicons name="logo-whatsapp" color="#07140f" size={18} />
                <Text style={styles.whatsappText}>{tConcierge('concierge.sendWhatsApp')}</Text>
              </Pressable>
              <Pressable onPress={handleSendEmail} style={styles.emailButton}>
                <Ionicons name="mail" color="#ffd275" size={18} />
                <Text style={styles.emailText}>{tConcierge('concierge.sendEmail')}</Text>
              </Pressable>
            </View>
            <Pressable onPress={() => setShowContactPanel(false)}>
              <Text style={styles.contactPanelClose}>{tConcierge('concierge.contactPanelClose')}</Text>
            </Pressable>
          </View>
        ) : null}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.foodRow}>
          {([
            { id: 'any', label: getExtraCopy(language).foodAny },
            { id: 'halal', label: getExtraCopy(language).foodHalal },
            { id: 'vegetarian', label: getExtraCopy(language).foodVegetarian },
            { id: 'seafood', label: getExtraCopy(language).foodSeafood },
          ] as const).map((opt) => (
            <Pressable
              key={opt.id}
              onPress={() => setFoodPreference(opt.id)}
              style={[styles.foodChip, foodPreference === opt.id && styles.foodChipActive]}
            >
              <Text style={[styles.foodChipText, foodPreference === opt.id && styles.foodChipTextActive]}>{opt.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={[styles.inputRow, { flexDirection: rowDirection }]}> 
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder={tConcierge('concierge.inputPlaceholder')}
            placeholderTextColor="rgba(255,255,255,0.42)"
            style={[styles.input, { textAlign }]}
            multiline
            onSubmitEditing={() => { if (canSend) void sendPrompt(input); }}
          />
          <Pressable onPress={() => sendPrompt(input)} disabled={!canSend} style={[styles.sendButton, !canSend && styles.sendButtonDisabled]}>
            {isSending ? <ActivityIndicator size="small" color="#080705" /> : <Ionicons name="send" size={18} color="#080705" />}
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function IntelPill({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return <View style={styles.intelPill}><Ionicons name={icon} size={14} color={royalTheme.colors.goldSoft} /><Text style={styles.intelText}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  welcome:{borderRadius:22,overflow:'hidden',backgroundColor:'#0c3a31',minHeight:166,justifyContent:'center'},
  portrait:{position:'absolute',top:0,bottom:0,right:0,height:'100%',width:'50%'},
  intro:{fontSize:13,lineHeight:19,color:'#d5eae1',fontFamily:royalFonts.ui},
  panel: { flex:1,alignSelf:'center',width:'100%',maxWidth:700, minHeight: 0, paddingHorizontal: 14, paddingBottom: 14, gap: 10 },
  heroCard: { borderRadius: 24 },
  heroContent: { padding: 14 },
  heroTop: { alignItems: 'center', gap: 12 },
  iconCircle: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(212,175,55,0.34)', backgroundColor: 'rgba(212,175,55,0.10)', alignItems: 'center', justifyContent: 'center' },
  kicker: { color: royalTheme.colors.gold, fontSize: 10, fontFamily: royalFonts.uiBlack, textTransform: 'uppercase', letterSpacing: 1.4 },
  title: { color: '#fff', fontSize: 22, fontFamily: royalFonts.display, marginTop: 2 },
  text: { color: 'rgba(255,255,255,0.66)', fontSize: 13, lineHeight: 19, marginTop: 8, fontFamily: royalFonts.ui },
  intelRow: { flexWrap: 'wrap', gap: 6, marginTop: 10 },
  intelPill: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(244,183,68,0.18)', backgroundColor: 'rgba(244,183,68,0.08)', paddingHorizontal: 9, paddingVertical: 5, flexDirection: 'row', alignItems: 'center', gap: 5 },
  intelText: { color: royalTheme.colors.goldSoft, fontSize: 10, fontFamily: royalFonts.uiBlack },
  quickSection: { gap: 12,marginTop:8 },
  sectionLabel: { color: '#fff', fontSize: 14, fontFamily: royalFonts.uiBlack },
  quickWrap: {gap:10},
  quickChip: { minHeight:54,borderRadius:15, borderWidth: 1, borderColor: 'rgba(212,175,55,0.22)', backgroundColor: 'rgba(212,175,55,0.08)', paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 6 },
  quickText: {color:royalTheme.colors.text,fontSize:13,lineHeight:19,fontFamily:royalFonts.uiSemiBold,flex:1},
  chatScroll: { flex: 1, minHeight: 0 },
  chatBox: { gap: 10, paddingVertical: 4, paddingBottom: 12 },
  composerDock: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    paddingTop: 10,
    gap: 8,
    backgroundColor: royalTheme.colors.background,
  },
  foodRow: { gap: 6, paddingVertical: 2 },
  foodChip: { minHeight:44,justifyContent:'center',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  foodChipActive: {
    borderColor: royalTheme.colors.gold,
    backgroundColor: 'rgba(244,183,68,0.18)',
  },
  foodChipText: { color: 'rgba(255,255,255,0.65)', fontSize: 11, fontFamily: royalFonts.uiBold },
  foodChipTextActive: { color: royalTheme.colors.goldSoft, fontFamily: royalFonts.uiBlack },
  message: { borderRadius: 22, padding: 14 },
  userMessage: { backgroundColor: '#d4af37', maxWidth: '86%' },
  assistantMessage: { backgroundColor: 'rgba(255,255,255,0.065)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', maxWidth: '98%' },
  assistantBadge: { color: royalTheme.colors.gold, fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 1.1, marginBottom: 10 },
  messageText: { fontSize: 13.5, lineHeight: 21, fontFamily: royalFonts.uiBold },
  userText: { color: '#080705' },
  assistantText: { color: 'rgba(255,255,255,0.88)', fontSize: 13.5, lineHeight: 21, fontFamily: royalFonts.ui },
  structuredReply: { gap: 10 },
  sectionCard: { borderRadius: 16, borderWidth: 1, borderColor: 'rgba(244,183,68,0.18)', backgroundColor: 'rgba(0,0,0,0.22)', padding: 12, gap: 8 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(244,183,68,0.12)' },
  sectionBodyWrap: { gap: 6 },
  replyHeading: { color: royalTheme.colors.goldSoft, fontSize: 11, lineHeight: 15, fontFamily: royalFonts.uiBlack, textTransform: 'uppercase', letterSpacing: 0.8 },
  replyFooter: { marginTop: 10, gap: 6 },
  replyFooterRow: { flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  inlineSave: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(244,183,68,0.28)', paddingHorizontal: 10, paddingVertical: 6 },
  inlineSaveText: { color: royalTheme.colors.gold, fontSize: 10, fontFamily: royalFonts.uiExtraBold },
  inlineBookingBtn: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(244,183,68,0.45)', backgroundColor: 'rgba(244,183,68,0.12)', paddingHorizontal: 11, paddingVertical: 6 },
  inlineBookingText: { color: royalTheme.colors.goldSoft, fontSize: 10, fontFamily: royalFonts.uiExtraBold },
  inlineDisclosure: { color: 'rgba(255,255,255,0.48)', fontSize: 10, lineHeight: 14, fontFamily: royalFonts.ui },
  typingRow: { alignItems: 'center', gap: 8 },
  inputRow: { gap: 10, alignItems: 'center', marginTop: 2 },
  input: { flex: 1, minHeight: 52, maxHeight: 110, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(0,0,0,0.24)', paddingHorizontal: 15, paddingVertical: 12, color: '#fff' },
  sendButton: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#d4af37', alignItems: 'center', justifyContent: 'center' },
  sendButtonDisabled: { opacity: 0.42 },
  actionRow: { gap: 10, alignItems: 'center' },
  actionButton: { flex: 1 },
  note: { color: 'rgba(255,255,255,0.38)', fontSize: 11, lineHeight: 17 },
  gatingBanner: { alignItems: 'center', gap: 8, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(244,183,68,0.22)', backgroundColor: 'rgba(244,183,68,0.08)', padding: 12 },
  gatingBannerText: { color: 'rgba(255,255,255,0.76)', fontSize: 12, flex: 1, fontFamily: royalFonts.uiBold },
  gatingBannerLink: { color: '#f4b744', fontSize: 12, fontFamily: royalFonts.uiBlack, textDecorationLine: 'underline' },
  contactPanel: { borderRadius: 20, borderWidth: 1, borderColor: 'rgba(244,183,68,0.24)', backgroundColor: 'rgba(244,183,68,0.06)', padding: 16, gap: 10 },
  contactPanelHeader: { alignItems: 'center', gap: 8 },
  contactPanelTitle: { color: '#fff', fontSize: 15, fontFamily: royalFonts.uiBlack, flex: 1 },
  contactPanelText: { color: 'rgba(255,255,255,0.7)', fontSize: 12, lineHeight: 18, fontFamily: royalFonts.uiBold },
  contactActions: { gap: 10 },
  whatsappButton: { flex: 1, height: 48, borderRadius: 14, backgroundColor: '#25D366', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  whatsappText: { color: '#07140f', fontSize: 13, fontFamily: royalFonts.uiBlack },
  emailButton: { flex: 1, height: 48, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(244,183,68,0.4)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  emailText: { color: '#ffd275', fontSize: 13, fontFamily: royalFonts.uiBlack },
  contactPanelClose: { color: 'rgba(255,255,255,0.45)', fontSize: 12, fontFamily: royalFonts.uiBold, textAlign: 'center', marginTop: 4 },
});
