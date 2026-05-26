import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MobileLanguage, MobileTranslationKey, mobileLanguages } from './mobileI18n';
import { getMobileOnboardingSlides } from './mobileOnboardingContent';
import { hasMobileFirebaseConfig, mobileSignIn, mobileSignUp } from './mobileFirebaseAuth';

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

export function LanguageSelectScreen({ selected, onChoose, t }: { selected: MobileLanguage; onChoose: (language: MobileLanguage) => void; t: (key: MobileTranslationKey) => string }) {
  const rtl = selected === 'ar';
  return (
    <View style={styles.languageFull}>
      <View style={styles.aura} />
      <View style={styles.languageHeader}>
        <View style={[styles.onboardIcon, rtl && styles.alignEnd]}><Ionicons name="globe" size={42} color="#d4af37" /></View>
        <Text style={[styles.eyebrow, rtl && styles.textRight]}>{t('language.kicker')}</Text>
        <Text style={[styles.onboardTitle, rtl && styles.textRight]}>{t('language.title')}</Text>
        <Text style={[styles.onboardText, rtl && styles.textRight]}>{t('language.subtitle')}</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.languageList}>
        {mobileLanguages.map((language) => {
          const active = language.code === selected;
          return (
            <Pressable key={language.code} onPress={() => onChoose(language.code)} style={[styles.languageCard, rtl && styles.rowReverse, active && styles.languageCardActive]}>
              <View>
                <Text style={[styles.languageNative, rtl && styles.textRight]}>{language.nativeName}</Text>
                <Text style={[styles.languageEnglish, rtl && styles.textRight]}>{language.englishName}</Text>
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

export function OnboardingScreen({ index, language = 'en', onNext, onSkip, t }: { index: number; language?: MobileLanguage; onNext: () => void; onSkip: () => void; t: (key: MobileTranslationKey) => string }) {
  const slides = getMobileOnboardingSlides(language);
  const slide = slides[index] ?? slides[0];
  const rtl = language === 'ar';
  return (
    <View style={styles.fullPadded}>
      <Pressable onPress={onSkip} style={[styles.skipButton, rtl ? styles.skipButtonRTL : styles.skipButtonLTR]}><Text style={styles.skipText}>{t('onboarding.skip')}</Text></Pressable>
      <View style={[styles.onboardIcon, rtl && styles.alignEnd]}><Ionicons name={slide.icon} size={42} color="#d4af37" /></View>
      <Text style={[styles.eyebrow, rtl && styles.textRight]}>Premium Travel App</Text>
      <Text style={[styles.onboardTitle, rtl && styles.onboardTitleRTL]}>{slide.title}</Text>
      <Text style={[styles.onboardText, rtl && styles.onboardTextRTL]}>{slide.text}</Text>
      <View style={[styles.dots, rtl && styles.dotsRTL]}>{slides.map((_, i) => <View key={i} style={[styles.dot, i === index && styles.dotActive]} />)}</View>
      <Pressable onPress={onNext} style={styles.goldButton}><Text style={styles.goldText}>{index === slides.length - 1 ? t('onboarding.start') : t('onboarding.next')}</Text></Pressable>
    </View>
  );
}

export function LoginPreviewScreen({ onContinue, t }: { onContinue: () => void; t: (key: MobileTranslationKey) => string }) {
  const rtl = t('tab.home') === 'الرئيسية';
  const [email, setEmail] = useState('guest@ceylonroyaltravels.com');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(hasMobileFirebaseConfig() ? 'Firebase login enabled' : 'Preview mode: Firebase config not added yet');

  const authenticate = async (mode: 'signin' | 'signup' | 'preview') => {
    setIsLoading(true);
    setStatus(mode === 'preview' ? 'Continuing in preview mode...' : 'Connecting...');
    try {
      if (mode === 'preview') {
        await mobileSignIn(email || 'guest@ceylonroyaltravels.com', password || 'preview');
      } else if (!email.trim() || password.length < 6) {
        setStatus('Enter an email and password with at least 6 characters.');
        setIsLoading(false);
        return;
      } else if (mode === 'signup') {
        await mobileSignUp(email.trim(), password);
      } else {
        await mobileSignIn(email.trim(), password);
      }
      onContinue();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.fullPadded}>
      <View style={[styles.logoRingSmall, rtl && styles.alignEnd]}><Text style={styles.logoSmall}>🦁</Text></View>
      <Text style={[styles.eyebrow, rtl && styles.textRight]}>{t('login.kicker')}</Text>
      <Text style={[styles.onboardTitle, rtl && styles.onboardTitleRTL]}>{t('login.title')}</Text>
      <Text style={[styles.onboardText, rtl && styles.onboardTextRTL]}>{t('login.text')}</Text>
      <View style={styles.loginCard}>
        <Text style={[styles.loginLabel, rtl && styles.textRight]}>{hasMobileFirebaseConfig() ? 'Firebase Auth' : t('login.demo')}</Text>
        <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Email" placeholderTextColor="rgba(255,255,255,0.35)" style={[styles.loginInput, rtl && styles.textRight]} />
        <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Password" placeholderTextColor="rgba(255,255,255,0.35)" style={[styles.loginInput, rtl && styles.textRight]} />
        <Text style={[styles.statusText, rtl && styles.textRight]}>{status}</Text>
      </View>
      <Pressable disabled={isLoading} onPress={() => authenticate('signin')} style={[styles.goldButton, isLoading && styles.disabled]}>
        {isLoading ? <ActivityIndicator color="#090805" /> : <Text style={styles.goldText}>{hasMobileFirebaseConfig() ? 'Sign in' : t('login.continue')}</Text>}
      </Pressable>
      {hasMobileFirebaseConfig() && <Pressable disabled={isLoading} onPress={() => authenticate('signup')} style={styles.outlineButton}><Text style={styles.outlineText}>Create account</Text></Pressable>}
      <Pressable disabled={isLoading} onPress={() => authenticate('preview')} style={styles.previewButton}><Text style={styles.previewText}>Continue as guest preview</Text></Pressable>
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
  rowReverse: { flexDirection: 'row-reverse' },
  textRight: { textAlign: 'right' },
  alignEnd: { alignSelf: 'flex-end' },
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
  skipButton: { position: 'absolute', top: 56, padding: 10 },
  skipButtonLTR: { right: 24 },
  skipButtonRTL: { left: 24 },
  skipText: { color: 'rgba(255,255,255,0.55)', fontWeight: '700' },
  onboardIcon: { width: 96, height: 96, borderRadius: 48, borderWidth: 1, borderColor: 'rgba(212,175,55,0.30)', backgroundColor: 'rgba(255,255,255,0.055)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  onboardTitle: { color: '#fff', fontSize: 38, lineHeight: 44, fontWeight: '900', marginTop: 14 },
  onboardTitleRTL: { textAlign: 'right', fontSize: 34, lineHeight: 44 },
  onboardText: { color: 'rgba(255,255,255,0.62)', fontSize: 15, lineHeight: 24, marginTop: 16 },
  onboardTextRTL: { textAlign: 'right', lineHeight: 26 },
  dots: { flexDirection: 'row', gap: 8, marginTop: 34 },
  dotsRTL: { flexDirection: 'row-reverse', alignSelf: 'flex-end' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.20)' },
  dotActive: { width: 26, backgroundColor: '#d4af37' },
  goldButton: { marginTop: 24, borderRadius: 20, backgroundColor: '#d4af37', paddingVertical: 16, alignItems: 'center' },
  goldText: { color: '#090805', fontWeight: '900', fontSize: 15 },
  loginCard: { marginTop: 28, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 18, gap: 10 },
  loginLabel: { color: '#d4af37', fontSize: 11, textTransform: 'uppercase', letterSpacing: 2, fontWeight: '800' },
  loginValue: { color: '#fff', marginTop: 8, fontWeight: '800' },
  loginInput: { minHeight: 48, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(0,0,0,0.22)', color: '#fff', paddingHorizontal: 14 },
  statusText: { color: 'rgba(255,255,255,0.55)', fontSize: 12, lineHeight: 18 },
  outlineButton: { marginTop: 12, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(212,175,55,0.35)', paddingVertical: 15, alignItems: 'center' },
  outlineText: { color: '#d4af37', fontWeight: '900' },
  previewButton: { paddingVertical: 16, alignItems: 'center' },
  previewText: { color: 'rgba(255,255,255,0.58)', fontWeight: '800' },
  disabled: { opacity: 0.65 },
});
