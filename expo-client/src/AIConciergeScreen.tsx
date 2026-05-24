import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MobileLanguage } from './mobileI18n';
import { getAICopy } from './mobileScreenCopy';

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

function buildLocalReply(prompt: string) {
  const lower = prompt.toLowerCase();
  if (lower.includes('halal') || lower.includes('family')) {
    return 'Suggested route: Colombo arrival, Kandy cultural stay, Nuwara Eliya tea country, Bentota beach villa. Add private van, family-friendly hotels, halal-friendly restaurants, and slower travel days.';
  }
  if (lower.includes('safari') || lower.includes('beach')) {
    return 'Suggested route: Galle Fort, Mirissa or Bentota coast, then Yala or Udawalawe safari. Best for luxury villas, private jeep safari, seafood dining, and scenic coastal drives.';
  }
  if (lower.includes('hill') || lower.includes('tea')) {
    return 'Suggested route: Kandy, Hatton, Nuwara Eliya, Ella. Best for tea bungalows, scenic train views, waterfalls, cool weather, and relaxed premium travel.';
  }
  return 'Suggested luxury starter plan: Colombo VIP arrival, Sigiriya heritage, Kandy culture, Ella tea country, Galle Fort and south coast. Gemini live planning can be connected later.';
}

export function AIConciergeScreen({ language = 'en' }: { language?: MobileLanguage }) {
  const copy = getAICopy(language);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'welcome', role: 'assistant', text: 'Welcome. I can help you design luxury routes, hotels, vehicles, halal-friendly plans, family trips and safari/coast combinations.' },
  ]);
  const canSend = input.trim().length > 0;

  const suggested = useMemo(() => quickPrompts, []);

  const sendPrompt = (text: string) => {
    const prompt = text.trim();
    if (!prompt) return;
    setInput('');
    setMessages((current) => [
      ...current,
      { id: `user-${Date.now()}`, role: 'user', text: prompt },
      { id: `assistant-${Date.now()}`, role: 'assistant', text: buildLocalReply(prompt) },
    ]);
  };

  return (
    <View style={styles.panel}>
      <View style={styles.iconCircle}><Ionicons name="sparkles" size={30} color="#d4af37" /></View>
      <Text style={styles.title}>{copy.title}</Text>
      <Text style={styles.text}>{copy.text}</Text>

      <View style={styles.quickWrap}>
        {suggested.map((prompt) => (
          <Pressable key={prompt} style={styles.quickChip} onPress={() => sendPrompt(prompt)}>
            <Text style={styles.quickText}>{prompt}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.chatBox}>
        {messages.map((message) => (
          <View key={message.id} style={[styles.message, message.role === 'user' ? styles.userMessage : styles.assistantMessage]}>
            <Text style={[styles.messageText, message.role === 'user' ? styles.userText : styles.assistantText]}>{message.text}</Text>
          </View>
        ))}
      </View>

      <View style={styles.inputRow}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ask for a luxury Sri Lanka plan..."
          placeholderTextColor="rgba(255,255,255,0.35)"
          style={styles.input}
        />
        <Pressable onPress={() => sendPrompt(input)} disabled={!canSend} style={[styles.sendButton, !canSend && styles.sendButtonDisabled]}>
          <Ionicons name="send" size={18} color="#080705" />
        </Pressable>
      </View>

      <Text style={styles.note}>Local preview mode. Gemini live concierge can connect in the next backend phase.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 20 },
  iconCircle: { width: 62, height: 62, borderRadius: 31, borderWidth: 1, borderColor: 'rgba(212,175,55,0.28)', backgroundColor: 'rgba(212,175,55,0.08)', alignItems: 'center', justifyContent: 'center' },
  title: { color: '#fff', fontSize: 28, fontWeight: '900', marginTop: 16 },
  text: { color: 'rgba(255,255,255,0.62)', fontSize: 14, lineHeight: 22, marginTop: 10 },
  quickWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 18 },
  quickChip: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(212,175,55,0.08)', paddingHorizontal: 12, paddingVertical: 9 },
  quickText: { color: '#d4af37', fontSize: 11, fontWeight: '900' },
  chatBox: { gap: 10, marginTop: 18 },
  message: { borderRadius: 18, padding: 13 },
  userMessage: { alignSelf: 'flex-end', backgroundColor: '#d4af37', maxWidth: '86%' },
  assistantMessage: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.07)', maxWidth: '92%' },
  messageText: { fontSize: 13, lineHeight: 20, fontWeight: '700' },
  userText: { color: '#080705' },
  assistantText: { color: 'rgba(255,255,255,0.78)' },
  inputRow: { flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 18 },
  input: { flex: 1, minHeight: 48, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(0,0,0,0.20)', paddingHorizontal: 14, color: '#fff' },
  sendButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#d4af37', alignItems: 'center', justifyContent: 'center' },
  sendButtonDisabled: { opacity: 0.42 },
  note: { color: 'rgba(255,255,255,0.38)', fontSize: 11, lineHeight: 17, marginTop: 14 },
});
