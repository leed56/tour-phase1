import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MobileLanguage, MobileTranslationKey, mobileLanguages } from './mobileI18n';

export function SplashScreen() {
  return (
    <LinearGradient colors={['#050403', '#120f08', '#000000']} style={styles.full}>
      <View style={styles.aura} />
      <View style={styles.logoRing}>
        <Text style={styles.logo}>🦁</Text>
      </View>
      <Text style={styles.eyebrow}>Ceylon Royal Travels</Text>
      <Text style={styles.splashTitle}>SRI LANKA</Text>
      <Text style={styles.splashSub}>Luxury journeys, private comfort</Text>
    </LinearGradient>
  );
}

const slides = [
  { icon: 'diamond', title: 'Luxury Sri Lanka', text: 'Explore handpicked hotels, destinations, vehicles and curated routes.' },
  { icon: 'car-sport', title: 'Private Chauffeur', text: 'Plan comfortable family, VIP, business and holiday journeys.' },
  { icon: 'sparkles', title: 'AI Concierge', text: 'Ask for premium routes, beach stays, hill country and safari plans.' },
] as const;

export function LanguageSelectScreen({ selected, onChoose, t }: { selected: MobileLanguage; onChoose: (language: MobileLanguage) => void; t: (key: MobileTranslationKey) => string }) {
  return (
    <View style={styles.languageFull}>
      <View style={styles.aura} />
      <View style={styles.languageHeader}>
        <View style={styles.onboardIcon}><Ionicons name="globe" size={42} color="#d4af37" /></View>
        <Text style={styles.eyebrow}>{t('language.kicker')}</Text>
        <Text style={styles.onboardTitle}>{t('language.title')}</Text>
        <Text style={styles.onboardText}>{t('language.subtitle')}</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.languageList}>
        {mobileLanguages.map((language) => {
          const active = language.code === selected;
          return (
            <Pressable key={language.code} onPress={() => onChoose(language.code)} style={[styles.languageCard, active && styles.languageCardActive]}>
              <View>
                <Text style={styles.languageNative}>{language.nativeName}</Text>
                <Text style={styles.languageEnglish}>{language.englishName}</Text>
              </View>
              <View style={[styles.languageBadge, active && styles.languageBadgeActive]}>
                <Text style={[styles.languageBadgeText, active && styles.languageBadgeTextActive]}>{active ? '✓' : language.code.toUpperCase()}</Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export function OnboardingScreen({ index, onNext, onSkip, t }: { index: number; onNext: () => void; onSkip: () => void; t: (key: MobileTranslationKey) => string }) {
  const slide = slides[index];
  return (
    <View style={styles.fullPadded}>
      <Pressable onPress={onSkip} style={styles.skipButton}><Text style={styles.skipText}>{t('onboarding.skip')}</Text></Pressable>
      <View style={styles.onboardIcon}><Ionicons name={slide.icon} size={42} color="#d4af37" /></View>
      <Text style={styles.eyebrow}>Premium Travel App</Text>
      <Text style={styles.onboardTitle}>{slide.title}</Text>
      <Text style={styles.onboardText}>{slide.text}</Text>
      <View style={styles.dots}>{slides.map((_, i) => <View key={i} style={[styles.dot, i === index && styles.dotActive]} />)}</View>
      <Pressable onPress={onNext} style={styles.goldButton}><Text style={styles.goldText}>{index === slides.length - 1 ? t('onboarding.start') : t('onboarding.next')}</Text></Pressable>
    </View>
  );
}

export function LoginPreviewScreen({ onContinue, t }: { onContinue: () => void; t: (key: MobileTranslationKey) => string }) {
  return (
    <View style={styles.fullPadded}>
      <View style={styles.logoRingSmall}><Text style={styles.logoSmall}>🦁</Text></View>
      <Text style={styles.eyebrow}>{t('login.kicker')}</Text>
      <Text style={styles.onboardTitle}>{t('login.title')}</Text>
      <Text style={styles.onboardText}>{t('login.text')}</Text>
      <View style={styles.loginCard}>
        <Text style={styles.loginLabel}>{t('login.demo')}</Text>
        <Text style={styles.loginValue}>guest@ceylonroyaltravels.com</Text>
      </View>
      <Pressable onPress={onContinue} style={styles.goldButton}><Text style={styles.goldText}>{t('login.continue')}</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#050403' },
  fullPadded: { flex: 1, backgroundColor: '#080705', padding: 26, justifyContent: 'center' },
  languageFull: { flex: 1, backgroundColor: '#080705', paddingHorizontal: 24, paddingTop: 54, paddingBottom: 20 },
  languageHeader: { paddingBottom: 12 },
  languageList: { gap: 10, paddingBottom: 28 },
  languageCard: { borderRadius: 22, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  languageCardActive: { borderColor: 'rgba(212,175,55,0.58)', backgroundColor: 'rgba(212,175,55,0.10)' },
  languageNative: { color: '#fff', fontSize: 18, fontWeight: '900' },
  languageEnglish: { color: 'rgba(255,255,255,0.45)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.6, marginTop: 4 },
  languageBadge: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  languageBadgeActive: { backgroundColor: '#d4af37' },
  languageBadgeText: { color: 'rgba(255,255,255,0.55)', fontSize: 10, fontWeight: '900' },
  languageBadgeTextActive: { color: '#090805', fontSize: 16 },
  aura: { position: 'absolute', width: 310, height: 310, borderRadius: 155, backgroundColor: 'rgba(212,175,55,0.14)', top: 130 },
  logoRing: { width: 126, height: 126, borderRadius: 63, borderWidth: 1, borderColor: 'rgba(212,175,55,0.45)', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(212,175,55,0.10)' },
  logo: { fontSize: 58 },
  logoRingSmall: { width: 82, height: 82, borderRadius: 41, borderWidth: 1, borderColor: 'rgba(212,175,55,0.38)', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(212,175,55,0.10)', marginBottom: 28 },
  logoSmall: { fontSize: 38 },
  eyebrow: { color: '#d4af37', fontSize: 11, textTransform: 'uppercase', letterSpacing: 3, marginTop: 24, fontWeight: '800' },
  splashTitle: { color: '#fff', fontSize: 48, fontWeight: '900', marginTop: 12, letterSpacing: 4 },
  splashSub: { color: 'rgba(255,255,255,0.55)', fontSize: 14, marginTop: 10 },
  skipButton: { position: 'absolute', right: 24, top: 56, padding: 10 },
  skipText: { color: 'rgba(255,255,255,0.55)', fontWeight: '700' },
  onboardIcon: { width: 96, height: 96, borderRadius: 48, borderWidth: 1, borderColor: 'rgba(212,175,55,0.30)', backgroundColor: 'rgba(255,255,255,0.055)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  onboardTitle: { color: '#fff', fontSize: 38, lineHeight: 44, fontWeight: '900', marginTop: 14 },
  onboardText: { color: 'rgba(255,255,255,0.62)', fontSize: 15, lineHeight: 24, marginTop: 16 },
  dots: { flexDirection: 'row', gap: 8, marginTop: 34 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.20)' },
  dotActive: { width: 26, backgroundColor: '#d4af37' },
  goldButton: { marginTop: 34, borderRadius: 20, backgroundColor: '#d4af37', paddingVertical: 16, alignItems: 'center' },
  goldText: { color: '#090805', fontWeight: '900', fontSize: 15 },
  loginCard: { marginTop: 28, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 18 },
  loginLabel: { color: '#d4af37', fontSize: 11, textTransform: 'uppercase', letterSpacing: 2, fontWeight: '800' },
  loginValue: { color: '#fff', marginTop: 8, fontWeight: '800' },
});
