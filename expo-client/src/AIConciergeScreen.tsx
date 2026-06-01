import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MobileLanguage } from './mobileI18n';
import { getAICopy } from './mobileScreenCopy';
import { ConciergeChatMessage, sendConciergeChatMessage } from './tourismApi';
import { getSubscriptionStatus, setSubscriptionStatus, type SubStatus } from './SubscriptionState';
import { SubscriptionPaywallScreen } from './SubscriptionPaywallScreen';
import { RoyalCard } from './components/RoyalCard';
import { RoyalButton } from './components/RoyalButton';
import { royalTheme } from './theme/royalTheme';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
};

const quickPrompts = [
  'Plan 5 days luxury Sri Lanka',
  'Family halal-friendly route',
  'Beach + safari itinerary',
  'Hill country slow luxury',
];

const quickPromptsArabic = [
  'خطط رحلة فاخرة 5 أيام',
  'رحلة عائلية حلال',
  'شاطئ + سفاري',
  'رحلة فاخرة للمرتفعات',
];

function buildLocalReply(prompt: string, rtl = false) {
  const lower = prompt.toLowerCase();
  if (rtl) {
    if (prompt.includes('حلال') || prompt.includes('عائل')) return 'الاقتراح: الوصول إلى كولومبو، إقامة ثقافية في كاندي، منطقة الشاي في نوارا إليا، ثم فيلا شاطئية في بنتوتا. أضف سيارة خاصة، فنادق مناسبة للعائلة، ومطاعم حلال.';
    if (prompt.includes('سفاري') || prompt.includes('شاطئ')) return 'الاقتراح: قلعة جالي، ساحل ميريسا أو بنتوتا، ثم سفاري يالا أو أوداوالاوي. مناسب للفلل الفاخرة، سفاري خاص، ومطاعم بحرية.';
    return 'خطة فاخرة مبدئية: وصول VIP إلى كولومبو، تراث سيجيريا، ثقافة كاندي، منطقة الشاي في إيلا، قلعة جالي والساحل الجنوبي. الرد المباشر من الخادم غير متاح مؤقتاً.';
  }
  if (lower.includes('halal') || lower.includes('family')) {
    return 'Suggested route: Colombo arrival, Kandy cultural stay, Nuwara Eliya tea country, Bentota beach villa. Add private van, family-friendly hotels, halal-friendly restaurants, and slower travel days.';
  }
  if (lower.includes('safari') || lower.includes('beach')) {
    return 'Suggested route: Galle Fort, Mirissa or Bentota coast, then Yala or Udawalawe safari. Best for luxury villas, private jeep safari, seafood dining, and scenic coastal drives.';
  }
  if (lower.includes('hill') || lower.includes('tea')) {
    return 'Suggested route: Kandy, Hatton, Nuwara Eliya, Ella. Best for tea bungalows, scenic train views, waterfalls, cool weather, and relaxed premium travel.';
  }
  return 'Suggested luxury starter plan: Colombo VIP arrival, Sigiriya heritage, Kandy culture, Ella tea country, Galle Fort and south coast. The live concierge is temporarily unavailable, so this premium fallback reply is shown.';
}

export function AIConciergeScreen({ language = 'en' }: { language?: MobileLanguage }) {
  const copy = getAICopy(language);
  const isRTL = language === 'ar';
  const textAlign = isRTL ? 'right' : 'left';
  const rowDirection = isRTL ? 'row-reverse' : 'row';
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [replyMode, setReplyMode] = useState<'local' | 'live' | 'fallback'>('local');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'welcome', role: 'assistant', text: isRTL ? 'مرحباً. أستطيع مساعدتك في تصميم routes فاخرة، فنادق، سيارات، خطط حلال، رحلات عائلية، وسفاري مع الساحل.' : 'Welcome to your Royal Concierge. I can design luxury routes, hotel combinations, vehicle plans, halal-friendly journeys, family trips, safari routes and coastal escapes.' },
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

    const apiHistory: ConciergeChatMessage[] = nextMessages
      .filter((message) => message.role === 'user' || message.role === 'assistant')
      .map((message) => ({ role: message.role, text: message.text }));

    const reply = await sendConciergeChatMessage({ language, message: prompt, history: apiHistory });

    if (subStatus === 'free') {
      const newCount = messageCount + 1;
      setMessageCount(newCount);
      await AsyncStorage.setItem('ceylon_free_messages_count', String(newCount));
    }

    const finalReply = reply || buildLocalReply(prompt, isRTL);
    setReplyMode(reply ? 'live' : 'fallback');
    setMessages((current) => [
      ...current,
      { id: `assistant-${Date.now()}`, role: 'assistant', text: finalReply },
    ]);
    setIsSending(false);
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
            <Text style={[styles.kicker, { textAlign }]}>{replyMode === 'live' ? 'LIVE CONCIERGE' : replyMode === 'fallback' ? 'PREMIUM FALLBACK' : 'ROYAL AI CONCIERGE'}</Text>
            <Text style={[styles.title, { textAlign }]}>{copy.title}</Text>
          </View>
        </View>
        <Text style={[styles.text, { textAlign }]}>{copy.text}</Text>
        <View style={[styles.intelRow, { flexDirection: rowDirection }]}> 
          <IntelPill icon="bed-outline" label="Hotels" />
          <IntelPill icon="car-sport-outline" label="Vehicles" />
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

      <Text style={[styles.sectionLabel, { textAlign }]}>{isRTL ? 'اقتراحات سريعة' : 'Curated quick starts'}</Text>
      <View style={[styles.quickWrap, { flexDirection: rowDirection }]}> 
        {suggested.map((prompt) => (
          <Pressable key={prompt} style={styles.quickChip} onPress={() => sendPrompt(prompt)} disabled={isSending}>
            <Ionicons name="flash" size={13} color={royalTheme.colors.gold} />
            <Text style={[styles.quickText, { textAlign }]}>{prompt}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.chatBox}>
        {messages.map((message) => {
          const userAlign = isRTL ? 'flex-start' : 'flex-end';
          const assistantAlign = isRTL ? 'flex-end' : 'flex-start';
          const isUser = message.role === 'user';
          return (
            <View key={message.id} style={[styles.message, isUser ? styles.userMessage : styles.assistantMessage, { alignSelf: isUser ? userAlign : assistantAlign }]}> 
              {!isUser && <Text style={styles.assistantBadge}>ROYAL ADVISOR</Text>}
              <Text style={[styles.messageText, isUser ? styles.userText : styles.assistantText, { textAlign }]}>{message.text}</Text>
            </View>
          );
        })}
        {isSending && (
          <View style={[styles.message, styles.assistantMessage, { alignSelf: isRTL ? 'flex-end' : 'flex-start' }]}> 
            <View style={[styles.typingRow, { flexDirection: rowDirection }]}> 
              <ActivityIndicator size="small" color={royalTheme.colors.gold} />
              <Text style={[styles.assistantText, { textAlign }]}>{isRTL ? 'يكتب المساعد...' : 'Royal Concierge is crafting your answer...'}</Text>
            </View>
          </View>
        )}
      </View>

      <View style={[styles.inputRow, { flexDirection: rowDirection }]}> 
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder={isRTL ? 'اسأل عن خطة فاخرة في سريلانكا...' : 'Ask for a luxury Sri Lanka plan...'}
          placeholderTextColor="rgba(255,255,255,0.35)"
          style={[styles.input, { textAlign }]}
        />
        <Pressable onPress={() => sendPrompt(input)} disabled={!canSend} style={[styles.sendButton, !canSend && styles.sendButtonDisabled]}>
          {isSending ? <ActivityIndicator size="small" color="#080705" /> : <Ionicons name="send" size={18} color="#080705" />}
        </Pressable>
      </View>

      <RoyalButton label={isRTL ? 'طلب عرض سفر فاخر' : 'Request luxury quote'} icon="diamond-outline" variant="outline" onPress={() => sendPrompt(isRTL ? 'أريد عرض سعر لرحلة فاخرة' : 'I want a luxury quote for this trip')} style={styles.quoteButton} />
      <Text style={[styles.note, { textAlign }]}>{isRTL ? 'إذا انتهت حصة Gemini، سيظهر رد بديل فاخر تلقائياً.' : 'If Gemini quota is unavailable, a premium fallback concierge reply is shown automatically.'}</Text>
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
  quickWrap: { flexWrap: 'wrap', gap: 8 },
  quickChip: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(212,175,55,0.22)', backgroundColor: 'rgba(212,175,55,0.08)', paddingHorizontal: 12, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 6 },
  quickText: { color: '#d4af37', fontSize: 11, fontWeight: '900' },
  chatBox: { gap: 10, marginTop: 2 },
  message: { borderRadius: 22, padding: 14 },
  userMessage: { backgroundColor: '#d4af37', maxWidth: '86%' },
  assistantMessage: { backgroundColor: 'rgba(255,255,255,0.075)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', maxWidth: '92%' },
  assistantBadge: { color: royalTheme.colors.gold, fontSize: 9, fontWeight: '900', letterSpacing: 1.1, marginBottom: 6 },
  messageText: { fontSize: 13, lineHeight: 20, fontWeight: '700' },
  userText: { color: '#080705' },
  assistantText: { color: 'rgba(255,255,255,0.80)' },
  typingRow: { alignItems: 'center', gap: 8 },
  inputRow: { gap: 10, alignItems: 'center', marginTop: 2 },
  input: { flex: 1, minHeight: 52, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(0,0,0,0.24)', paddingHorizontal: 15, color: '#fff' },
  sendButton: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#d4af37', alignItems: 'center', justifyContent: 'center' },
  sendButtonDisabled: { opacity: 0.42 },
  quoteButton: { marginTop: 2 },
  note: { color: 'rgba(255,255,255,0.38)', fontSize: 11, lineHeight: 17 },
  gatingBanner: { alignItems: 'center', gap: 8, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(244,183,68,0.22)', backgroundColor: 'rgba(244,183,68,0.08)', padding: 12 },
  gatingBannerText: { color: 'rgba(255,255,255,0.76)', fontSize: 12, flex: 1, fontWeight: '700' },
  gatingBannerLink: { color: '#f4b744', fontSize: 12, fontWeight: '900', textDecorationLine: 'underline' },
});
