import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { getSubscriptionStatus, type SubStatus, purchaseRoyalSubscription, restoreRoyalSubscription } from './SubscriptionState';
import { SubscriptionPaywallScreen } from './SubscriptionPaywallScreen';
import { useAppSession } from './navigation/AppSessionContext';
import { createAntiscamTranslator } from './antiscamI18n';
import { royalFonts } from './theme/royalFonts';

// Currency rates (approximate static rates for offline use)
const RATES = { USD: 300, EUR: 326, GBP: 380, AUD: 195, JPY: 2.1 };
type Currency = keyof typeof RATES;

export function AntiScamScreen({ onBack }: { onBack: () => void }) {
  const { language, textAlign, rowDirection } = useAppSession();
  const tAnti = createAntiscamTranslator(language);
  const [subStatus, setSubStatus] = useState<SubStatus>('free');
  const [showPaywall, setShowPaywall] = useState(false);
  const [kmStr, setKmStr] = useState('5');
  const [lkrStr, setLkrStr] = useState('1000');
  const [currency, setCurrency] = useState<Currency>('USD');
  
  useEffect(() => {
    getSubscriptionStatus().then(setSubStatus);
  }, []);

  if (showPaywall) {
    return (
      <SubscriptionPaywallScreen
        language={language}
        onSubscribe={() => { setSubStatus('royal'); setShowPaywall(false); }}
        onSkip={() => setShowPaywall(false)}
        onRestore={() => { setSubStatus('royal'); setShowPaywall(false); }}
      />
    );
  }

  const km = parseFloat(kmStr) || 0;
  const fareLkr = km > 0 ? (120 + Math.max(0, km - 1) * 100) : 0;
  const fareForeign = (fareLkr / RATES[currency]).toFixed(2);
  const lkr = parseFloat(lkrStr) || 0;
  const converted = (lkr / RATES[currency]).toFixed(2);

  return (
    <View style={s.page}>
      <Top title={tAnti('antiscam.travelIntelligence')} onBack={onBack} textAlign={textAlign} rowDirection={rowDirection} />
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        
        <View style={s.headerBox}>
          <Ionicons name="shield-checkmark" size={32} color="#f1c575" />
          <Text style={[s.headerTitle, { textAlign }]}>{tAnti('antiscam.title')}</Text>
          <Text style={[s.headerSub, { textAlign }]}>{tAnti('antiscam.subtitle')}</Text>
        </View>

        <Text style={[s.h2, { textAlign }]}>{tAnti('antiscam.tukTuk.title')}</Text>
        <View style={s.card}>
          <Text style={[s.p, { textAlign }]}>{tAnti('antiscam.tukTuk.desc')}</Text>
          <View style={[s.inputRow, { flexDirection: rowDirection }]}>
            <TextInput
              style={[s.input, { textAlign }]}
              value={kmStr}
              onChangeText={setKmStr}
              keyboardType="numeric"
              placeholder="e.g. 5"
              placeholderTextColor="#555"
              maxLength={3}
            />
            <Text style={s.inputLabel}>{tAnti('antiscam.kilometers')}</Text>
          </View>
          <View style={s.resultBox}>
            <Text style={s.resultLabel}>{tAnti('antiscam.fairPrice')}</Text>
            <Text style={s.resultValue}>LKR {fareLkr.toLocaleString()} <Text style={s.resultSub}>(~{currency} {fareForeign})</Text></Text>
          </View>
        </View>

        <Text style={[s.h2, { textAlign }]}>{tAnti('antiscam.converter.title')}</Text>
        <View style={s.card}>
          <Text style={[s.p, { textAlign }]}>{tAnti('antiscam.converter.desc')}</Text>
          <View style={[s.inputRow, { flexDirection: rowDirection }]}>
            <TextInput style={[s.input, { textAlign }]} value={lkrStr} onChangeText={setLkrStr} keyboardType="numeric" placeholder="e.g. 5000" placeholderTextColor="#555" maxLength={6} />
            <Text style={s.inputLabel}>LKR</Text>
          </View>
          <View style={[s.currencyRow, { flexDirection: rowDirection }]}>
            {(Object.keys(RATES) as Currency[]).map((c) => (
              <Pressable key={c} onPress={() => setCurrency(c)} style={[s.currChip, currency === c && s.currChipActive]}>
                <Text style={[s.currText, currency === c && s.currTextActive]}>{c}</Text>
              </Pressable>
            ))}
          </View>
          <View style={s.resultBox}>
            <Text style={s.resultLabel}>{tAnti('antiscam.convertedValue')}</Text>
            <Text style={s.resultValue}>{currency} {converted}</Text>
          </View>
        </View>

        <Text style={[s.h2, { textAlign }]}>{tAnti('antiscam.traps.title')}</Text>
        <TrapCard
          icon="cart-outline"
          title={tAnti('antiscam.trap.spice.title')}
          desc={tAnti('antiscam.trap.spice.desc')}
          rowDirection={rowDirection}
          textAlign={textAlign}
        />
        <TrapCard
          icon="diamond-outline"
          title={tAnti('antiscam.trap.gem.title')}
          desc={tAnti('antiscam.trap.gem.desc')}
          rowDirection={rowDirection}
          textAlign={textAlign}
        />
        <TrapCard
          icon="train-outline"
          title={tAnti('antiscam.trap.train.title')}
          desc={tAnti('antiscam.trap.train.desc')}
          rowDirection={rowDirection}
          textAlign={textAlign}
        />
        <TrapCard
          icon="storefront-outline"
          title={tAnti('antiscam.trap.temple.title')}
          desc={tAnti('antiscam.trap.temple.desc')}
          rowDirection={rowDirection}
          textAlign={textAlign}
        />
        <TrapCard
          icon="camera-outline"
          title={tAnti('antiscam.trap.elephant.title')}
          desc={tAnti('antiscam.trap.elephant.desc')}
          rowDirection={rowDirection}
          textAlign={textAlign}
        />
        <TrapCard
          icon="person-outline"
          title={tAnti('antiscam.trap.stranger.title')}
          desc={tAnti('antiscam.trap.stranger.desc')}
          rowDirection={rowDirection}
          textAlign={textAlign}
        />

        <View style={s.safetyBox}>
          <Ionicons name="checkmark-circle" size={22} color="#4ade80" />
          <Text style={[s.safetyTitle, { textAlign }]}>{tAnti('antiscam.safety.title')}</Text>
          <Text style={[s.safetyText, { textAlign }]}>{tAnti('antiscam.safety.text')}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function TrapCard({ title, desc, icon, rowDirection, textAlign }: { title: string; desc: string; icon: keyof typeof Ionicons.glyphMap; rowDirection: 'row' | 'row-reverse'; textAlign: 'left' | 'right' }) {
  return (
    <View style={s.card}>
      <View style={[s.trapHeader, { flexDirection: rowDirection }]}>
        <Ionicons name={icon} size={22} color="#f1c575" />
        <Text style={[s.trapTitle, { textAlign }]}>{title}</Text>
      </View>
      <Text style={[s.p, { textAlign }]}>{desc}</Text>
    </View>
  );
}

function Top({ title, onBack, textAlign, rowDirection }: { title: string; onBack: () => void; textAlign: 'left' | 'right'; rowDirection: 'row' | 'row-reverse' }) {
  return (
    <View style={[s.top, { flexDirection: rowDirection }]}>
      <Pressable onPress={onBack} style={s.backBtn} accessibilityRole="button" accessibilityLabel="Back">
        <Ionicons name={rowDirection === 'row-reverse' ? 'chevron-forward' : 'chevron-back'} size={24} color="#fff" />
      </Pressable>
      <Text style={s.topTitle}>{title}</Text>
      <View style={{ width: 44 }} />
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, width:'100%',maxWidth:700,alignSelf:'center',backgroundColor:'#041c18' },
  top: { minHeight: 60, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  topTitle: { flex: 1, textAlign: 'center', color: '#fff', fontSize: 20, fontFamily: royalFonts.uiBold },
  content: { padding: 16, paddingBottom: 48 },
  headerBox: { alignItems: 'center', paddingVertical: 20, marginBottom: 8,backgroundColor:'#103830',borderRadius:20 },
  headerTitle: { color: '#fff', fontSize: 26, fontFamily: royalFonts.display, marginTop: 12 },
  headerSub: { color: '#f1c575', fontSize: 13, marginTop: 4, letterSpacing: 0.5 },
  h2: { color: '#fff', fontSize: 18, fontFamily: royalFonts.uiBlack, marginBottom: 12, marginTop: 28 },
  card: { backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', marginBottom: 12 },
  p: { color: 'rgba(255,255,255,0.7)', fontSize: 14, lineHeight: 22 },
  inputRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16, marginBottom: 14 },
  input: { flex: 1, minWidth:0, height: 52, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, paddingHorizontal: 16, color: '#fff', fontSize: 18, fontFamily: royalFonts.uiSemiBold, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  inputLabel: { flexShrink:1,maxWidth:'40%',color:'#c6d9d4', fontSize: 16, marginLeft: 12 },
  currencyRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 14 },
  currChip: { minHeight:44,justifyContent:'center',paddingHorizontal:14, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.05)' },
  currChipActive: { borderColor: '#f1c575', backgroundColor: 'rgba(244,183,68,0.15)' },
  currText: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontFamily: royalFonts.uiExtraBold },
  currTextActive: { color: '#f1c575' },
  resultBox: { backgroundColor: 'rgba(244,183,68,0.08)', borderRadius: 12, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(244,183,68,0.28)' },
  resultLabel: { color: '#f1c575', fontSize: 11, fontFamily: royalFonts.uiBlack, letterSpacing: 1.2, marginBottom: 6 },
  resultValue: { textAlign:'center',color: '#fff', fontSize: 24, fontFamily: royalFonts.uiBlack },
  resultSub: { color: '#c6d9d4', fontSize: 16, fontFamily: royalFonts.uiSemiBold },
  trapHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  trapTitle: { color: '#f1c575', fontSize: 15, fontFamily: royalFonts.uiExtraBold, flex: 1 },
  safetyBox: { marginTop: 28, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(74,222,128,0.25)', backgroundColor: 'rgba(74,222,128,0.07)', padding: 16, gap: 8 },
  safetyTitle: { color: '#4ade80', fontSize: 15, fontFamily: royalFonts.uiBlack },
  safetyText: { color: 'rgba(255,255,255,0.7)', fontSize: 13, lineHeight: 20 },
});
