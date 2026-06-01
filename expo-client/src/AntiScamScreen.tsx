import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { getSubscriptionStatus, type SubStatus, setSubscriptionStatus } from './SubscriptionState';
import { SubscriptionPaywallScreen } from './SubscriptionPaywallScreen';

export function AntiScamScreen({ onBack }: { onBack: () => void }) {
  const [subStatus, setSubStatus] = useState<SubStatus>('free');
  const [showPaywall, setShowPaywall] = useState(false);
  const [kmStr, setKmStr] = useState('5');
  
  useEffect(() => {
    getSubscriptionStatus().then(status => {
      setSubStatus(status);
      if (status === 'free') {
        setShowPaywall(true);
      }
    });
  }, []);

  if (showPaywall) {
    return (
      <SubscriptionPaywallScreen
        onSubscribe={async () => { await setSubscriptionStatus('royal'); setSubStatus('royal'); setShowPaywall(false); }}
        onSkip={() => onBack()}
        onRestore={async () => { await setSubscriptionStatus('royal'); setSubStatus('royal'); setShowPaywall(false); }}
      />
    );
  }

  // Only render content if they are royal
  if (subStatus === 'free') return null;

  const km = parseFloat(kmStr) || 0;
  // Standard Tuk-Tuk rate calculation: roughly 120 LKR for first km, 100 LKR per km after
  const fareLkr = km > 0 ? (120 + Math.max(0, km - 1) * 100) : 0;
  const fareUsd = (fareLkr / 300).toFixed(2); // Approximate conversion

  return (
    <View style={s.page}>
      <Top title="Travel Intelligence" onBack={onBack} />
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        
        <View style={s.headerBox}>
          <Ionicons name="shield-checkmark" size={32} color="#f4b744" />
          <Text style={s.headerTitle}>Anti-Scam Guide</Text>
          <Text style={s.headerSub}>Exclusive Royal Member protection</Text>
        </View>

        <Text style={s.h2}>Tuk-Tuk Fare Calculator</Text>
        <View style={s.card}>
          <Text style={s.p}>Enter estimated distance (km) to get the fair local rate. Do not pay more than this.</Text>
          <View style={s.inputRow}>
            <TextInput
              style={s.input}
              value={kmStr}
              onChangeText={setKmStr}
              keyboardType="numeric"
              placeholder="e.g. 5"
              placeholderTextColor="#555"
              maxLength={3}
            />
            <Text style={s.inputLabel}>Kilometers</Text>
          </View>
          <View style={s.resultBox}>
            <Text style={s.resultLabel}>FAIR PRICE ESTIMATE</Text>
            <Text style={s.resultValue}>LKR {fareLkr.toLocaleString()} <Text style={s.resultSub}>(~${fareUsd})</Text></Text>
          </View>
        </View>

        <Text style={s.h2}>Common Tourist Traps</Text>
        <TrapCard 
          icon="cart-outline"
          title="The 'Spice Garden' Tour" 
          desc="Tuk-Tuk drivers will offer a 'free' tour to a spice or herbal garden. The products there are heavily marked up (often 10x the price) and they receive a huge commission. Politely decline."
        />
        <TrapCard 
          icon="diamond-outline"
          title="Fake Gem Shops" 
          desc="Beware of massive discounts on sapphires or gems from unauthorized dealers, especially near major tourist hubs. Always demand a certified gemological certificate."
        />
        <TrapCard 
          icon="train-outline"
          title="The 'Train is Full' Scam" 
          desc="Scammers near train stations (especially Kandy) will tell you the train to Ella is cancelled or fully booked, to sell you an expensive private taxi. Always check the official counter."
        />
      </ScrollView>
    </View>
  );
}

function TrapCard({ title, desc, icon }: { title: string; desc: string; icon: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={s.card}>
      <View style={s.trapHeader}>
        <Ionicons name={icon} size={22} color="#f4b744" />
        <Text style={s.trapTitle}>{title}</Text>
      </View>
      <Text style={s.p}>{desc}</Text>
    </View>
  );
}

function Top({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={s.top}>
      <Pressable onPress={onBack} style={s.backBtn}>
        <Ionicons name="chevron-back" size={24} color="#fff" />
      </Pressable>
      <Text style={s.topTitle}>{title}</Text>
      <View style={{ width: 40 }} />
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#00120f' },
  top: { height: 60, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  topTitle: { flex: 1, textAlign: 'center', color: '#fff', fontSize: 17, fontWeight: '700' },
  content: { padding: 16, paddingBottom: 100 },
  headerBox: { alignItems: 'center', paddingVertical: 20, marginBottom: 10 },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '800', marginTop: 10 },
  headerSub: { color: '#f4b744', fontSize: 14, marginTop: 4 },
  h2: { color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 12, marginTop: 24 },
  card: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', marginBottom: 12 },
  p: { color: 'rgba(255,255,255,0.7)', fontSize: 14, lineHeight: 22 },
  inputRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16, marginBottom: 16 },
  input: { flex: 1, height: 50, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 8, paddingHorizontal: 16, color: '#fff', fontSize: 18, fontWeight: '600' },
  inputLabel: { color: '#aaa', fontSize: 16, marginLeft: 12 },
  resultBox: { backgroundColor: 'rgba(244,183,68,0.1)', borderRadius: 8, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(244,183,68,0.3)' },
  resultLabel: { color: '#f4b744', fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: 4 },
  resultValue: { color: '#fff', fontSize: 24, fontWeight: '800' },
  resultSub: { color: 'rgba(255,255,255,0.5)', fontSize: 16, fontWeight: '500' },
  trapHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  trapTitle: { color: '#f4b744', fontSize: 16, fontWeight: '700' }
});
