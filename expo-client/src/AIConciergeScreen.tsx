import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MobileLanguage } from './mobileI18n';
import { getAICopy } from './mobileScreenCopy';
import { ConciergeChatMessage, sendConciergeChatMessage } from './tourismApi';
import { getSubscriptionStatus, setSubscriptionStatus, type SubStatus } from './SubscriptionState';
import { SubscriptionPaywallScreen } from './SubscriptionPaywallScreen';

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
    { id: 'welcome', role: 'assistant', text: isRTL ? 'مرحباً. أستطيع مساعدتك في تصميم routes فاخرة، فنادق، سيارات، خطط حلال، رحلات عائلية، وسفاري مع الساحل.' : 'Welcome. I can help you design luxury routes, hotels, vehicles, halal-friendly plans, family trips and safari/coast combinations.' },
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
      {subStatus === 'free' && (
        <View style={styles.gatingBanner}>
          <Ionicons name="lock-closed" size={14} color="#ffd275" />
          <Text style={styles.gatingBannerText}>🔒 Free plan: {messageCount}/3 messages today.</Text>
          <Pressable onPress={() => setShowPaywall(true)}>
            <Text style={styles.gatingBannerLink}>Upgrade to Royal</Text>
          </Pressable>
        </View>
      )}
      <View style={[styles.iconCircle, isRTL && styles.iconCircleRTL]}><Ionicons name="sparkles" size={30} color="#d4af37" /></View>
      <Text style={[styles.title, { textAlign }]}>{copy.title}</Text>
      <Text style={[styles.text, { textAlign }]}>{copy.text}</Text>

      <View style={[styles.statusPill, { alignSelf: isRTL ? 'flex-end' : 'flex-start' }]}>
        <Text style={styles.statusText}>{replyMode === 'live' ? 'Live Vercel Concierge' : replyMode === 'fallback' ? 'Fallback concierge' : 'Ready'}</Text>
      </View>

      <View style={[styles.quickWrap, { flexDirection: rowDirection }]}>
        {suggested.map((prompt) => (
          <Pressable key={prompt} style={styles.quickChip} onPress={() => sendPrompt(prompt)} disabled={isSending}>
            <Text style={[styles.quickText, { textAlign }]}>{prompt}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.chatBox}>
        {messages.map((message) => {
          const userAlign = isRTL ? 'flex-start' : 'flex-end';
          const assistantAlign = isRTL ? 'flex-end' : 'flex-start';
          return (
            <View key={message.id} style={[styles.message, message.role === 'user' ? styles.userMessage : styles.assistantMessage, { alignSelf: message.role === 'user' ? userAlign : assistantAlign }]}>
              <Text style={[styles.messageText, message.role === 'user' ? styles.userText : styles.assistantText, { textAlign }]}>{message.text}</Text>
            </View>
          );
        })}
        {isSending && (
          <View style={[styles.message, styles.assistantMessage, { alignSelf: isRTL ? 'flex-end' : 'flex-start' }]}>
            <View style={[styles.typingRow, { flexDirection: rowDirection }]}>
              <ActivityIndicator size="small" color="#d4af37" />
              <Text style={[styles.assistantText, { textAlign }]}>{isRTL ? 'يكتب المساعد...' : 'Concierge is typing...'}</Text>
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

      <Text style={[styles.note, { textAlign }]}>{isRTL ? 'إذا انتهت حصة Gemini، سيظهر رد بديل فاخر تلقائياً.' : 'If Gemini quota is unavailable, a premium fallback concierge reply is shown automatically.'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 20 },
  iconCircle: { width: 62, height: 62, borderRadius: 31, borderWidth: 1, borderColor: 'rgba(212,175,55,0.28)', backgroundColor: 'rgba(212,175,55,0.08)', alignItems: 'center', justifyContent: 'center' },
  iconCircleRTL: { alignSelf: 'flex-end' },
  title: { color: '#fff', fontSize: 28, fontWeight: '900', marginTop: 16 },
  text: { color: 'rgba(255,255,255,0.62)', fontSize: 14, lineHeight: 22, marginTop: 10 },
  statusPill: { marginTop: 12, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(212,175,55,0.08)', paddingHorizontal: 10, paddingVertical: 6 },
  statusText: { color: '#d4af37', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  quickWrap: { flexWrap: 'wrap', gap: 8, marginTop: 18 },
  quickChip: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(212,175,55,0.08)', paddingHorizontal: 12, paddingVertical: 9 },
  quickText: { color: '#d4af37', fontSize: 11, fontWeight: '900' },
  chatBox: { gap: 10, marginTop: 18 },
  message: { borderRadius: 18, padding: 13 },
  userMessage: { backgroundColor: '#d4af37', maxWidth: '86%' },
  assistantMessage: { backgroundColor: 'rgba(255,255,255,0.07)', maxWidth: '92%' },
  messageText: { fontSize: 13, lineHeight: 20, fontWeight: '700' },
  userText: { color: '#080705' },
  assistantText: { color: 'rgba(255,255,255,0.78)' },
  typingRow: { alignItems: 'center', gap: 8 },
  inputRow: { gap: 10, alignItems: 'center', marginTop: 18 },
  input: { flex: 1, minHeight: 48, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(0,0,0,0.20)', paddingHorizontal: 14, color: '#fff' },
  sendButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#d4af37', alignItems: 'center', justifyContent: 'center' },
  sendButtonDisabled: { opacity: 0.42 },
  note: { color: 'rgba(255,255,255,0.38)', fontSize: 11, lineHeight: 17, marginTop: 14 },
  gatingBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(244,183,68,0.12)', borderWidth: 1, borderColor: 'rgba(244,183,68,0.3)', borderRadius: 12, padding: 10, marginBottom: 14, gap: 6, flexWrap: 'wrap' },
  gatingBannerText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  gatingBannerLink: { color: '#f4b744', fontSize: 12, fontWeight: '900', textDecorationLine: 'underline' },
});