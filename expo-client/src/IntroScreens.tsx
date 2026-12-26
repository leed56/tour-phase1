import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Fragment, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { MobileLanguage, MobileTranslationKey, getAppSupportedLanguages } from './mobileI18n';
import { getMobileLoginContent, getMobileOnboardingSlides, getMobileSafetyContent } from './mobileOnboardingContent';
import { continueAsPreview, hasMobileFirebaseConfig, mobileSignIn, mobileSignInWithGoogle, mobileSignUp } from './mobileFirebaseAuth';
import { getExtraCopy } from './extraI18n';
import { royalFonts } from './theme/royalFonts';
import { royalTheme } from './theme/royalTheme';

const brandMark = require('../assets/brand/royal-mark.png');
const heroSigiriya = require('../assets/home/hero-sigiriya.png');
const mirissa = require('../assets/home/mirissa.png');
const sigiriya = require('../assets/home/sigiriya.png');
const galle = require('../assets/home/galle.png');
const ella = require('../assets/home/ella.png');
const vehicleRentals = require('../assets/home/vehicle-rentals.png');
const aiItinerary = require('../assets/home/ai-itinerary.png');
const travelConcierge = require('../assets/home/travel-concierge.png');
const dambulla = require('../assets/pois/dambulla-cave-temple/cover.jpg');
const yala = require('../assets/pois/yala-national-park/cover.jpg');
const sriLankaMap = require('../assets/home/sri-lanka-map.png');

type PremiumIcon = keyof typeof MaterialCommunityIcons.glyphMap;

export function SplashScreen() {
  return (
    <ImageBackground source={heroSigiriya} style={styles.full} imageStyle={styles.coverImage}>
      <LinearGradient colors={['rgba(0,22,20,0.42)', 'rgba(0,18,16,0.72)', '#00110f']} style={StyleSheet.absoluteFill} />
      <SparkField />
      <View style={styles.splashCenter}>
        <View style={styles.royalSeal}>
          <Image source={brandMark} style={styles.splashBrandMark} resizeMode="contain" />
        </View>
        <Text style={styles.splashBrand}>CEYLON ROYAL</Text>
        <Text style={styles.splashBrandSub}>TRAVELS · SRI LANKA</Text>
        <Text style={styles.splashTagline}>Curated Luxury Journeys & AI Concierge</Text>
        <GoldDivider />
      </View>
      <View style={styles.splashFooter}>
        <View style={styles.loadingTrack}>
          <LinearGradient colors={['transparent', '#ffd36f', 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.loadingGlow} />
        </View>
        <Text style={styles.loadingText}>Preparing your Sri Lanka journey...</Text>
      </View>
    </ImageBackground>
  );
}

export function LanguageSelectScreen({ selected, onChoose, t }: { selected: MobileLanguage; onChoose: (language: MobileLanguage) => void; t: (key: MobileTranslationKey) => string }) {
  const rtl = selected === 'ar';
  return (
    <PremiumBackground>
      <View style={styles.languageHero}>
        <View style={[styles.languageIcon, rtl && styles.alignEnd]}>
          <Ionicons name="language-outline" size={34} color="#20efe3" />
        </View>
        <Text style={[styles.kicker, rtl && styles.textRight]}>{t('language.kicker')}</Text>
        <Text style={[styles.languageTitle, rtl && styles.textRight]}>{t('language.title')}</Text>
        <Text style={[styles.languageSub, rtl && styles.textRight]}>{t('language.subtitle')}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.languageList}>
        {getAppSupportedLanguages().map((language) => {
          const active = language.code === selected;
          return (
            <Pressable key={language.code} onPress={() => onChoose(language.code)} style={[styles.languageCard, active && styles.languageCardActive, rtl && styles.rowReverse]}>
              <View style={styles.languageCopy}>
                <Text style={[styles.languageNative, rtl && styles.textRight]}>{language.nativeName}</Text>
                <Text style={[styles.languageEnglish, rtl && styles.textRight]}>{language.englishName}</Text>
              </View>
              <View style={[styles.languageBadge, active && styles.languageBadgeActive]}>
                {active ? <Ionicons name="checkmark" size={18} color="#071512" /> : <Text style={styles.languageBadgeText}>{language.code.toUpperCase()}</Text>}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </PremiumBackground>
  );
}

export function SafetyAwarenessScreen({ language = 'en', onNext }: { language?: MobileLanguage; onNext: () => void }) {
  const content = getMobileSafetyContent(language);
  const rtl = language === 'ar';

  return (
    <PremiumBackground>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.safetyWrap}>
        <View style={[styles.safetyBadge, rtl && styles.alignEnd]}>
          <MaterialCommunityIcons name="shield-check" size={34} color="#ffd36f" />
        </View>
        <Text style={[styles.kicker, rtl && styles.textRight]}>{content.badge}</Text>
        <Text style={[styles.safetyTitle, rtl && styles.textRight]}>{content.title}</Text>
        <Text style={[styles.safetyText, rtl && styles.textRight]}>{content.text}</Text>

        <View style={styles.safetyGrid}>
          {content.alerts.map((alert) => (
            <View key={alert.title} style={[styles.safetyCard, rtl && styles.rowReverse]}>
              <View style={styles.safetyIcon}>
                <MaterialCommunityIcons name={alert.icon as PremiumIcon} size={24} color="#20efe3" />
              </View>
              <View style={styles.safetyCopy}>
                <Text style={[styles.safetyCardTitle, rtl && styles.textRight]}>{alert.title}</Text>
                <Text style={[styles.safetyCardText, rtl && styles.textRight]}>{alert.text}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={[styles.crowdPanel, rtl && styles.rowReverse]}>
          <View style={styles.crowdIcon}>
            <MaterialCommunityIcons name="account-group-outline" size={25} color="#071512" />
          </View>
          <View style={styles.safetyCopy}>
            <Text style={[styles.crowdTitle, rtl && styles.textRight]}>{content.crowdTitle}</Text>
            <Text style={[styles.crowdText, rtl && styles.textRight]}>{content.crowdText}</Text>
          </View>
        </View>

        <Pressable onPress={onNext} style={styles.safetyButton}>
          <Text style={styles.goldText}>{content.button}</Text>
          <Ionicons name={rtl ? 'arrow-back' : 'arrow-forward'} size={20} color="#071512" />
        </Pressable>
      </ScrollView>
    </PremiumBackground>
  );
}

export function OnboardingScreen({ index, language = 'en', onNext, onSkip, t }: { index: number; language?: MobileLanguage; onNext: () => void; onSkip: () => void; t: (key: MobileTranslationKey) => string }) {
  const slides = getMobileOnboardingSlides(language);
  const slideIndex = Math.min(index, slides.length - 1);
  const slide = slides[slideIndex] ?? slides[0];
  const rtl = language === 'ar';
  const { height } = useWindowDimensions();
  const compact = height < 760;

  if (slideIndex === 0) {
    return (
      <ImageBackground source={mirissa} style={styles.full} imageStyle={styles.coverImage}>
        <LinearGradient colors={['rgba(0,10,12,0.05)', 'rgba(0,27,25,0.35)', '#00110f']} style={StyleSheet.absoluteFill} />
        <SparkField />
        <SkipButton onPress={onSkip} label={t('onboarding.skip')} rtl={rtl} />
        <View style={styles.onboardingBottom}>
          <View style={styles.crownMedallion}>
            <MaterialCommunityIcons name="crown-outline" size={35} color="#ffd36f" />
          </View>
          <Text style={[styles.onboardingTitle, rtl && styles.textRight]}>{slide.title}</Text>
          <Text style={[styles.onboardingText, rtl && styles.textRight]}>{slide.text}</Text>
          <OnboardingControls index={slideIndex} total={slides.length} onNext={onNext} rtl={rtl} />
        </View>
      </ImageBackground>
    );
  }

  if (slideIndex === 1) {
    return (
      <PremiumBackground>
        <SkipButton onPress={onSkip} label={t('onboarding.skip')} rtl={rtl} />
        <View style={[styles.discoverStage, compact && styles.discoverStageCompact]}>
          <ImageBackground source={sigiriya} resizeMode="cover" style={[styles.discoverHero, compact && styles.discoverHeroCompact]} imageStyle={styles.discoverHeroImage}>
            <LinearGradient colors={['rgba(0,0,0,0.02)', 'rgba(0,18,15,0.35)']} style={StyleSheet.absoluteFill} />
          </ImageBackground>
          <View style={styles.collageRow}>
            <View style={[styles.collageHalf, compact && styles.collageHalfCompact]}>
              <Image source={yala} style={styles.collageHalfImage} resizeMode="cover" />
            </View>
            <View style={[styles.collageHalf, compact && styles.collageHalfCompact]}>
              <Image source={ella} style={styles.collageHalfImage} resizeMode="cover" />
            </View>
          </View>
          <Image source={dambulla} style={[styles.collageWide, compact && styles.collageWideCompact]} />
          <View style={[styles.discoverPanel, compact && styles.discoverPanelCompact]}>
            <View style={styles.pinMedallion}>
              <MaterialCommunityIcons name="map-marker" size={34} color="#ffd36f" />
            </View>
            <Text style={[styles.onboardingTitle, rtl && styles.textRight]}>{slide.title}</Text>
            <Text style={[styles.onboardingText, rtl && styles.textRight]}>{slide.text}</Text>
          </View>
        </View>
        <OnboardingControls index={slideIndex} total={slides.length} onNext={onNext} rtl={rtl} floating />
      </PremiumBackground>
    );
  }

  if (slideIndex === 2) {
    return (
      <PremiumBackground>
        <SkipButton onPress={onSkip} label={t('onboarding.skip')} rtl={rtl} />
        <View style={styles.experienceHeader}>
          <Text style={[styles.experienceTitle, rtl && styles.textRight]}>{slide.title}</Text>
          <View style={[styles.titleLine, rtl && styles.alignEnd]} />
        </View>
        <View style={[styles.experienceList, compact && styles.experienceListCompact]}>
          {(slide.experienceCards || []).map((card, cardIndex) => (
            <ExperienceCard
              key={card.title}
              icon={card.icon as PremiumIcon}
              title={card.title}
              text={card.text}
              image={cardIndex === 0 ? galle : cardIndex === 1 ? vehicleRentals : aiItinerary}
            />
          ))}
        </View>
        <OnboardingControls index={slideIndex} total={slides.length} onNext={onNext} rtl={rtl} floating />
      </PremiumBackground>
    );
  }

  return (
    <ImageBackground source={sriLankaMap} style={styles.full} imageStyle={styles.mapContainImage}>
      <LinearGradient colors={['transparent', 'rgba(0,18,16,0.6)', '#00110f']} style={StyleSheet.absoluteFill} />
      <SkipButton onPress={onSkip} label={t('onboarding.skip')} rtl={rtl} />
      <View style={styles.onboardingBottom}>
        <Text style={[styles.aiTitle, rtl && styles.textRight]}>{slide.title}</Text>
        <Text style={[styles.aiText, rtl && styles.textRight]}>
          {slide.text.split('with AI recommendations.').map((part, i, arr) => 
            <Fragment key={i}>
              {part}
              {i < arr.length - 1 && <Text style={{ color: '#f6b544', fontFamily: royalFonts.uiExtraBold }}>with AI recommendations.</Text>}
            </Fragment>
          )}
        </Text>
        <View style={[styles.aiFeatures, { marginBottom: 30 }]}>
          {(slide.features || []).map((feature, index) => (
            <FeatureChip key={feature.label} icon={feature.icon as PremiumIcon} label={feature.label} index={index} />
          ))}
        </View>
        <OnboardingControls index={slideIndex} total={slides.length} onNext={onNext} rtl={rtl} />
      </View>
    </ImageBackground>
  );
}

export function LoginPreviewScreen({ language = 'en', onContinue }: { language?: MobileLanguage; onContinue: () => void; t?: (key: MobileTranslationKey) => string }) {
  const login = getMobileLoginContent(language);
  const extra = getExtraCopy(language);
  const rtl = language === 'ar';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(hasMobileFirebaseConfig() ? login.firebase : login.demo);

  const authenticate = async (mode: 'google' | 'signin' | 'signup' | 'preview') => {
    setIsLoading(true);
    setStatus(mode === 'preview' ? login.previewStatus : login.connectingStatus);
    try {
      if (mode === 'google') {
        await mobileSignInWithGoogle();
      } else if (mode === 'preview') {
        await continueAsPreview(email || 'guest@ceylonroyaltravels.com');
      } else if (!email.trim() || password.length < 6) {
        setStatus(login.validation);
        setIsLoading(false);
        return;
      } else if (mode === 'signup') {
        await mobileSignUp(email.trim(), password);
      } else {
        await mobileSignIn(email.trim(), password);
      }
      onContinue();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : login.failed);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PremiumBackground>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.loginWrap} keyboardShouldPersistTaps="handled">
        <View style={styles.crownMedallion}>
          <Image source={brandMark} style={styles.loginBrandMark} resizeMode="contain" />
        </View>
        <Text style={[styles.kicker, rtl && styles.textRight]}>{login.kicker}</Text>
        <Text style={[styles.languageTitle, rtl && styles.textRight]}>{login.title}</Text>
        <Text style={[styles.languageSub, rtl && styles.textRight]}>{login.text}</Text>

        {hasMobileFirebaseConfig() ? (
          <Pressable disabled={isLoading} onPress={() => authenticate('google')} style={[styles.googleButton, isLoading && styles.disabled]}>
            <Ionicons name="logo-google" size={20} color="#071512" />
            <Text style={styles.googleButtonText}>{extra.continueWithGoogle}</Text>
          </Pressable>
        ) : null}

        <View style={styles.loginCard}>
          <Text style={[styles.loginLabel, rtl && styles.textRight]}>{hasMobileFirebaseConfig() ? login.firebase : login.demo}</Text>
          <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder={login.emailPlaceholder || 'you@example.com'} placeholderTextColor="rgba(255,255,255,0.38)" style={[styles.loginInput, rtl && styles.textRight]} />
          <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder={login.passwordPlaceholder || 'Password'} placeholderTextColor="rgba(255,255,255,0.38)" style={[styles.loginInput, rtl && styles.textRight]} />
          <Text style={[styles.statusText, rtl && styles.textRight]}>{status}</Text>
        </View>
        <Pressable disabled={isLoading} onPress={() => authenticate('signin')} style={[styles.goldButton, isLoading && styles.disabled]}>
          {isLoading ? <ActivityIndicator color="#071512" /> : <Text style={styles.goldText}>{hasMobileFirebaseConfig() ? login.signIn : login.continue}</Text>}
        </Pressable>
        {hasMobileFirebaseConfig() && <Pressable disabled={isLoading} onPress={() => authenticate('signup')} style={styles.outlineButton}><Text style={styles.outlineText}>{login.createAccount}</Text></Pressable>}
        <Pressable disabled={isLoading} onPress={() => authenticate('preview')} style={styles.previewButton}><Text style={styles.previewText}>{login.preview}</Text></Pressable>
      </ScrollView>
    </PremiumBackground>
  );
}

function PremiumBackground({ children }: { children: ReactNode }) {
  return (
    <LinearGradient colors={['#001b1b', '#002b28', '#00110f']} style={styles.full}>
      <View style={styles.tealAuraOne} />
      <View style={styles.tealAuraTwo} />
      <SparkField />
      {children}
    </LinearGradient>
  );
}

function SkipButton({ label, onPress, rtl }: { label: string; onPress: () => void; rtl: boolean }) {
  return (
    <Pressable onPress={onPress} style={[styles.skipButton, rtl ? styles.skipButtonLeft : styles.skipButtonRight]}>
      <Text style={styles.skipText}>{label}</Text>
    </Pressable>
  );
}

function GoldDivider() {
  return (
    <View style={styles.goldDivider}>
      <View style={styles.goldLine} />
      <MaterialCommunityIcons name="crown-outline" size={18} color="#ffd36f" />
      <View style={styles.goldLine} />
    </View>
  );
}

function OnboardingControls({ index, total, onNext, rtl, floating }: { index: number; total: number; onNext: () => void; rtl: boolean; floating?: boolean }) {
  return (
    <View style={[styles.controls, floating && styles.controlsFloating, rtl && styles.rowReverse]}>
      <View style={[styles.dots, rtl && styles.rowReverse]}>
        {Array.from({ length: total }).map((_, dotIndex) => <View key={dotIndex} style={[styles.dot, dotIndex === index && styles.dotActive]} />)}
      </View>
      <Pressable onPress={onNext} style={styles.nextButton}>
        <Ionicons name={rtl ? 'arrow-back' : 'arrow-forward'} size={30} color="#111006" />
      </Pressable>
    </View>
  );
}

function ExperienceCard({ icon, title, text, image }: { icon: PremiumIcon; title: string; text: string; image: ImageSourcePropType }) {
  return (
    <View style={styles.experienceCard}>
      <View style={styles.experienceIcon}>
        <MaterialCommunityIcons name={icon} size={27} color="#ffd36f" />
      </View>
      <View style={styles.experienceCopy}>
        <Text style={styles.experienceCardTitle}>{title}</Text>
        <Text style={styles.experienceCardText}>{text}</Text>
      </View>
      <Image source={image} style={styles.experienceImage} />
    </View>
  );
}

function FeatureChip({ icon, label, index }: { icon: PremiumIcon; label: string; index?: number }) {
  return (
    <View style={styles.featureChip}>
      <LinearGradient colors={['rgba(21, 66, 60, 0.95)', 'rgba(3, 27, 26, 0.95)']} style={[StyleSheet.absoluteFill, { borderRadius: 16 }]} />
      <MaterialCommunityIcons name={icon} size={28} color="#f6b544" style={{ marginBottom: 6 }} />
      <Text style={styles.featureLabel}>{label}</Text>
      {index === 0 && <View style={styles.featureChipDot} />}
    </View>
  );
}

function SriLankaMapGraphic({ compact = false }: { compact?: boolean }) {
  const pins = [
    { left: '50%', top: '17%' },
    { left: '60%', top: '31%' },
    { left: '43%', top: '43%' },
    { left: '58%', top: '55%' },
    { left: '46%', top: '68%' },
    { left: '57%', top: '80%' },
  ];
  const mapSparks = [
    { left: '42%', top: '9%', size: 3 },
    { left: '55%', top: '13%', size: 2 },
    { left: '62%', top: '20%', size: 3 },
    { left: '47%', top: '27%', size: 2 },
    { left: '66%', top: '37%', size: 2 },
    { left: '39%', top: '49%', size: 3 },
    { left: '62%', top: '61%', size: 2 },
    { left: '50%', top: '75%', size: 3 },
    { left: '44%', top: '85%', size: 2 },
    { left: '64%', top: '86%', size: 2 },
  ];

  return (
    <View style={[styles.mapGraphic, compact && styles.mapGraphicCompact]}>
      <View style={styles.mapGlow} />
      <View style={styles.mapOrbitOne} />
      <View style={styles.mapOrbitTwo} />
      
      <Image source={sriLankaMap} style={styles.realMapImage} />

      {mapSparks.map((spark, sparkIndex) => (
        <View key={sparkIndex} style={[styles.mapSpark, { left: spark.left as `${number}%`, top: spark.top as `${number}%`, width: spark.size, height: spark.size, borderRadius: spark.size / 2 }]} />
      ))}
      
      {pins.map((pin, pinIndex) => (
        <View key={pinIndex} style={[styles.mapPinWrap, { left: pin.left as `${number}%`, top: pin.top as `${number}%` }]}>
          <View style={styles.mapPinGlow} />
          <MaterialCommunityIcons name="map-marker" size={23} color="#ffb42a" />
        </View>
      ))}
      <View style={styles.mapBottomFlare} />
      <View style={[styles.mapBubble, styles.mapBubbleOne]}><Image source={ella} style={styles.mapBubbleImage} /></View>
      <View style={[styles.mapBubble, styles.mapBubbleTwo]}><Image source={mirissa} style={styles.mapBubbleImage} /></View>
      <View style={[styles.mapBubble, styles.mapBubbleThree]}><Image source={yala} style={styles.mapBubbleImage} /></View>
      <View style={[styles.mapBubble, styles.mapBubbleFour]}><Image source={dambulla} style={styles.mapBubbleImage} /></View>
      <View style={styles.aiBadge}>
        <View style={[styles.aiTrace, styles.aiTraceTop]} />
        <View style={[styles.aiTrace, styles.aiTraceRight]} />
        <View style={[styles.aiTrace, styles.aiTraceBottom]} />
        <View style={[styles.aiTrace, styles.aiTraceLeft]} />
        <Text style={styles.aiBadgeText}>AI</Text>
      </View>
    </View>
  );
}

function SparkField() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.spark, { left: '18%', top: '13%' }]} />
      <View style={[styles.sparkSmall, { left: '72%', top: '18%' }]} />
      <View style={[styles.sparkSmall, { left: '32%', top: '35%' }]} />
      <View style={[styles.spark, { left: '82%', top: '44%' }]} />
      <View style={[styles.sparkSmall, { left: '14%', top: '68%' }]} />
      <View style={[styles.spark, { left: '58%', top: '78%' }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1, backgroundColor: '#00110f' },
  coverImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  mapContainImage: { width: '100%', height: '100%', resizeMode: 'contain' },
  tealAuraOne: { position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(0,224,210,0.12)', right: -90, top: 20 },
  tealAuraTwo: { position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(255,196,82,0.10)', left: -120, bottom: 80 },
  spark: { position: 'absolute', width: 4, height: 4, borderRadius: 2, backgroundColor: '#ffd36f', opacity: 0.8 },
  sparkSmall: { position: 'absolute', width: 2, height: 2, borderRadius: 1, backgroundColor: '#20efe3', opacity: 0.75 },

  splashCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  royalSeal: { width: 142, height: 142, borderRadius: 71, borderWidth: 2, borderColor: '#ffd36f', backgroundColor: 'rgba(0,35,31,0.72)', alignItems: 'center', justifyContent: 'center', shadowColor: '#ffd36f', shadowOpacity: 0.8, shadowRadius: 18, elevation: 10 },
  sealLetters: { color: royalTheme.colors.goldSoft, fontFamily: royalFonts.display, fontSize: 28, letterSpacing: 2, marginTop: -8 },
  splashBrand: { color: royalTheme.colors.text, fontFamily: royalFonts.display, fontSize: 42, lineHeight: 47, letterSpacing: 2.8, marginTop: 32 },
  splashBrandSub: { color: royalTheme.colors.text, fontFamily: royalFonts.display, fontSize: 25, lineHeight: 29, letterSpacing: 1.5 },
  splashTagline: { color: '#fff', fontSize: 13, fontFamily: royalFonts.uiBold, marginTop: 10 },
  goldDivider: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 22 },
  goldLine: { width: 58, height: 1, backgroundColor: '#ffd36f' },
  splashFooter: { position: 'absolute', left: 0, right: 0, bottom: 86, alignItems: 'center' },
  loadingTrack: { width: 180, height: 5, borderRadius: 3, borderWidth: 1, borderColor: 'rgba(255,211,111,0.65)', overflow: 'hidden', backgroundColor: 'rgba(0,0,0,0.28)' },
  loadingGlow: { height: '100%', width: '72%' },
  loadingText: { color: '#fff', marginTop: 14, fontSize: 13, fontFamily: royalFonts.uiExtraBold },

  languageHero: { paddingHorizontal: 24, paddingTop: 56, paddingBottom: 16 },
  languageIcon: { width: 66, height: 66, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(32,239,227,0.36)', backgroundColor: 'rgba(32,239,227,0.08)', alignItems: 'center', justifyContent: 'center', marginBottom: 22 },
  kicker: { color: royalTheme.colors.goldSoft, fontSize: 11, fontFamily: royalFonts.uiBlack, letterSpacing: 2.5, textTransform: 'uppercase' },
  languageTitle: { color: royalTheme.colors.text, fontFamily: royalFonts.display, fontSize: 34, lineHeight: 39, marginTop: 10 },
  languageSub: { color: 'rgba(255,255,255,0.68)', fontSize: 14, lineHeight: 22, marginTop: 12 },
  languageList: { gap: 10, paddingHorizontal: 24, paddingBottom: 30 },
  languageCard: { minHeight: 64, borderRadius: 19, borderWidth: 1, borderColor: 'rgba(255,211,111,0.16)', backgroundColor: 'rgba(255,255,255,0.055)', paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  languageCardActive: { borderColor: 'rgba(255,211,111,0.72)', backgroundColor: 'rgba(255,211,111,0.13)' },
  languageCopy: { flex: 1 },
  languageNative: { color: '#fff', fontSize: 17, fontFamily: royalFonts.uiBlack },
  languageEnglish: { color: 'rgba(255,255,255,0.48)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.4, marginTop: 3 },
  languageBadge: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  languageBadgeActive: { backgroundColor: '#ffd36f' },
  languageBadgeText: { color: 'rgba(255,255,255,0.58)', fontSize: 10, fontFamily: royalFonts.uiBlack },

  safetyWrap: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 56, paddingBottom: 42 },
  safetyBadge: { width: 62, height: 62, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(255,211,111,0.55)', backgroundColor: 'rgba(255,211,111,0.10)', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  safetyTitle: { color: royalTheme.colors.text, fontFamily: royalFonts.display, fontSize: 29, lineHeight: 34, marginTop: 10 },
  safetyText: { color: 'rgba(255,255,255,0.70)', fontSize: 14, lineHeight: 22, marginTop: 12 },
  safetyGrid: { gap: 9, marginTop: 18 },
  safetyCard: { minHeight: 74, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(32,239,227,0.18)', backgroundColor: 'rgba(255,255,255,0.06)', padding: 11, flexDirection: 'row', alignItems: 'center', gap: 12 },
  safetyIcon: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: 'rgba(32,239,227,0.38)', backgroundColor: 'rgba(32,239,227,0.10)', alignItems: 'center', justifyContent: 'center' },
  safetyCopy: { flex: 1 },
  safetyCardTitle: { color: '#fff', fontSize: 14, fontFamily: royalFonts.uiBlack },
  safetyCardText: { color: 'rgba(255,255,255,0.64)', fontSize: 11, lineHeight: 16, marginTop: 4 },
  crowdPanel: { marginTop: 14, minHeight: 86, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(255,211,111,0.35)', backgroundColor: 'rgba(255,211,111,0.10)', padding: 13, flexDirection: 'row', alignItems: 'center', gap: 12 },
  crowdIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#ffd36f', alignItems: 'center', justifyContent: 'center' },
  crowdTitle: { color: '#fff', fontSize: 14, fontFamily: royalFonts.uiBlack },
  crowdText: { color: 'rgba(255,255,255,0.68)', fontSize: 11, lineHeight: 16, marginTop: 4 },
  safetyButton: { marginTop: 18, minHeight: 54, borderRadius: 20, backgroundColor: '#ffd36f', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10 },

  skipButton: { position: 'absolute', top: 18, zIndex: 30, padding: 10 },
  skipButtonRight: { right: 22 },
  skipButtonLeft: { left: 22 },
  skipText: { color: '#fff', fontSize: 14, fontFamily: royalFonts.uiBlack },
  onboardingBottom: { position: 'absolute', left: 26, right: 26, bottom: 28, alignItems: 'center' },
  crownMedallion: { width: 70, height: 70, borderRadius: 35, borderWidth: 1.4, borderColor: '#ffd36f', backgroundColor: 'rgba(0,43,38,0.82)', alignItems: 'center', justifyContent: 'center', shadowColor: '#ffd36f', shadowOpacity: 0.8, shadowRadius: 12, elevation: 8 },
  pinMedallion: { position: 'absolute', top: -38, alignSelf: 'center', width: 76, height: 76, borderRadius: 38, borderWidth: 1.5, borderColor: '#ffd36f', backgroundColor: 'rgba(0,43,38,0.92)', alignItems: 'center', justifyContent: 'center', zIndex: 3 },
  onboardingTitle: { color: royalTheme.colors.text, fontFamily: royalFonts.display, fontSize: 19, lineHeight: 24, textAlign: 'center', marginTop: 8 },
  onboardingText: { color: '#fff', fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 10 },
  controls: { width: '100%', minHeight: 74, marginTop: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  controlsFloating: { position: 'absolute', left: 32, right: 32, bottom: 28, width: 'auto' },
  dots: { flexDirection: 'row', gap: 9, alignItems: 'center' },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.25)' },
  dotActive: { backgroundColor: '#ffd36f', shadowColor: '#ffd36f', shadowOpacity: 0.9, shadowRadius: 8, elevation: 5 },
  nextButton: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#ffbd2d', alignItems: 'center', justifyContent: 'center', shadowColor: '#ffbd2d', shadowOpacity: 0.9, shadowRadius: 16, elevation: 10 },

  discoverStage: { flex: 1, paddingHorizontal: 22, paddingTop: 56, paddingBottom: 118 },
  discoverStageCompact: { paddingTop: 62, paddingBottom: 96 },
  discoverHero: { height: 205, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,211,111,0.34)' },
  discoverHeroCompact: { height: 154 },
  discoverHeroImage: { width: '100%', height: '100%', borderRadius: 24, resizeMode: 'cover' },
  collageRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  // `<Image flex:1>` directly inside this row doesn't reliably grow on web
  // (react-native-web renders Image as a plain <img>, which resolved to
  // flex-grow:0/flex-basis:auto in testing instead of respecting flex:1) —
  // the two collage photos ended up wildly uneven widths (105px vs 317px)
  // regardless of viewport. Wrapping in a View that owns flex:1 sidesteps it.
  collageHalf: { flex: 1, height: 150, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,211,111,0.28)' },
  collageHalfImage: { width: '100%', height: '100%' },
  collageHalfCompact: { height: 96 },
  collageWide: { height: 130, borderRadius: 20, marginTop: 12, borderWidth: 1, borderColor: 'rgba(255,211,111,0.28)' },
  collageWideCompact: { height: 78 },
  discoverPanel: { minHeight: 200, marginTop: 12, marginBottom: 90, borderTopLeftRadius: 40, borderTopRightRadius: 40, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, backgroundColor: 'rgba(0,35,31,0.94)', borderWidth: 1, borderColor: 'rgba(32,239,227,0.17)', paddingHorizontal: 22, paddingTop: 42, paddingBottom: 28, alignItems: 'center' },
  discoverPanelCompact: { minHeight: 156, paddingTop: 30, paddingBottom: 20 },

  experienceHeader: { paddingTop: 72, paddingHorizontal: 34 },
  experienceTitle: { color: royalTheme.colors.text, fontFamily: royalFonts.display, fontSize: 31, lineHeight: 35 },
  titleLine: { width: 116, height: 1, backgroundColor: '#ffd36f', marginTop: 14 },
  experienceList: { paddingHorizontal: 22, marginTop: 28, gap: 14, marginBottom: 100 },
  experienceListCompact: { marginTop: 18, gap: 10, marginBottom: 80 },
  experienceCard: { minHeight: 160, borderRadius: 22, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(32,239,227,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 16, paddingHorizontal: 12, gap: 8 },
  experienceIcon: { width: 54, height: 54, borderRadius: 27, borderWidth: 1, borderColor: 'rgba(255,211,111,0.6)', backgroundColor: 'rgba(0,44,38,0.82)', alignItems: 'center', justifyContent: 'center', zIndex: 2, flexShrink: 0, marginTop: 2 },
  experienceCopy: { flex: 1, minWidth: 0, zIndex: 2 },
  experienceCardTitle: { color: '#fff', fontSize: 14, fontFamily: royalFonts.uiBlack, lineHeight: 19, flexWrap: 'wrap' },
  experienceCardText: { color: '#9ff8ee', fontSize: 10, lineHeight: 15, marginTop: 3, flexWrap: 'wrap' },
  experienceImage: { width: 80, height: 65, borderRadius: 14, flexShrink: 0 },

  mapStage: { flex: 1, paddingHorizontal: 24, paddingTop: 66, paddingBottom: 112, justifyContent: 'flex-end' },
  mapStageCompact: { paddingTop: 56, paddingBottom: 100 },
  mapGraphic: { flex: 1, minHeight: 420, marginTop: 0 },
  mapGraphicCompact: { minHeight: 342 },
  mapGlow: { position: 'absolute', left: '11%', right: '7%', top: '1%', bottom: '5%', borderRadius: 190, backgroundColor: 'rgba(255,179,38,0.10)', borderWidth: 1, borderColor: 'rgba(255,211,111,0.12)', shadowColor: '#ffb42a', shadowOpacity: 0.36, shadowRadius: 28 },
  mapOrbitOne: { position: 'absolute', left: '19%', top: '6%', width: 214, height: 260, borderRadius: 118, borderWidth: 1, borderColor: 'rgba(255,211,111,0.28)', transform: [{ rotate: '-25deg' }] },
  mapOrbitTwo: { position: 'absolute', left: '24%', top: '15%', width: 178, height: 236, borderRadius: 112, borderWidth: 1, borderColor: 'rgba(32,239,227,0.18)', transform: [{ rotate: '21deg' }] },
  realMapImage: { position: 'absolute', width: '100%', height: '100%', resizeMode: 'contain', opacity: 0.95 },
  mapSpark: { position: 'absolute', backgroundColor: '#ffe7a3', shadowColor: '#ffd36f', shadowOpacity: 1, shadowRadius: 6 },
  mapPinWrap: { position: 'absolute', width: 28, height: 28, marginLeft: -14, marginTop: -14, alignItems: 'center', justifyContent: 'center' },
  mapPinGlow: { position: 'absolute', width: 19, height: 19, borderRadius: 10, backgroundColor: 'rgba(255,179,38,0.26)', shadowColor: '#ffb42a', shadowOpacity: 1, shadowRadius: 10 },
  mapBottomFlare: { position: 'absolute', left: '42%', bottom: '5%', width: 92, height: 28, borderRadius: 46, backgroundColor: 'rgba(255,179,38,0.36)', shadowColor: '#ffb42a', shadowOpacity: 1, shadowRadius: 26 },
  mapBubble: { position: 'absolute', width: 78, height: 78, borderRadius: 39, borderWidth: 2, borderColor: '#f6b544', overflow: 'hidden', backgroundColor: '#002b28', shadowColor: '#f6b544', shadowOpacity: 0.55, shadowRadius: 10 },
  mapBubbleImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  mapBubbleOne: { left: 3, top: 152 },
  mapBubbleTwo: { right: 4, top: 74 },
  mapBubbleThree: { left: 22, top: 260 },
  mapBubbleFour: { right: 0, top: 178 },
  aiBadge: { position: 'absolute', left: '50%', top: '48%', width: 72, height: 72, marginLeft: -36, borderRadius: 22, borderWidth: 1.5, borderColor: '#ffd36f', backgroundColor: 'rgba(0,58,51,0.96)', alignItems: 'center', justifyContent: 'center', shadowColor: '#ffd36f', shadowOpacity: 0.9, shadowRadius: 18, elevation: 9 },
  aiTrace: { position: 'absolute', backgroundColor: '#ffd36f', opacity: 0.78 },
  aiTraceTop: { top: 8, width: 34, height: 1 },
  aiTraceRight: { right: 8, width: 1, height: 34 },
  aiTraceBottom: { bottom: 8, width: 34, height: 1 },
  aiTraceLeft: { left: 8, width: 1, height: 34 },
  aiBadgeText: { color: '#ffd36f', fontSize: 25, fontFamily: royalFonts.uiBlack },
  aiTitle: { color: royalTheme.colors.text, fontFamily: royalFonts.display, fontSize: 26, lineHeight: 32, textAlign: 'center', marginTop: 15 },
  aiText: { color: 'rgba(255,255,255,0.7)', fontSize: 14, lineHeight: 22, textAlign: 'center', marginTop: 10, marginBottom: 25 },
  aiFeatures: { flexDirection: 'row', gap: 12, width: '100%', paddingHorizontal: 20 },
  featureChip: { flex: 1, minHeight: 92, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, borderWidth: 1, borderColor: 'rgba(32,239,227,0.1)' },
  featureLabel: { color: '#fff', fontSize: 11, fontFamily: royalFonts.uiBold, textAlign: 'center', lineHeight: 15 },
  featureChipDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#f6b544', position: 'absolute', bottom: 10 },

  loginWrap: { flexGrow: 1, paddingHorizontal: 26, paddingVertical: 32, justifyContent: 'center' },
  splashBrandMark: { width: 88, height: 88 },
  loginBrandMark: { width: 52, height: 52 },
  googleButton: {
    height: 54,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 18,
    marginBottom: 4,
  },
  googleButtonText: { color: '#071512', fontSize: 15, fontFamily: royalFonts.uiBlack },
  loginCard: { marginTop: 26, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,211,111,0.20)', backgroundColor: 'rgba(255,255,255,0.06)', padding: 18, gap: 10 },
  loginLabel: { color: '#ffd36f', fontSize: 11, textTransform: 'uppercase', letterSpacing: 2, fontFamily: royalFonts.uiBlack },
  loginInput: { minHeight: 50, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(0,0,0,0.24)', color: '#fff', paddingHorizontal: 14 },
  statusText: { color: 'rgba(255,255,255,0.60)', fontSize: 12, lineHeight: 18 },
  goldButton: { marginTop: 24, borderRadius: 20, backgroundColor: '#ffd36f', paddingVertical: 16, alignItems: 'center' },
  goldText: { color: '#071512', fontFamily: royalFonts.uiBlack, fontSize: 15 },
  outlineButton: { marginTop: 12, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,211,111,0.38)', paddingVertical: 15, alignItems: 'center' },
  outlineText: { color: '#ffd36f', fontFamily: royalFonts.uiBlack },
  previewButton: { paddingVertical: 16, alignItems: 'center' },
  previewText: { color: 'rgba(255,255,255,0.62)', fontFamily: royalFonts.uiExtraBold },
  disabled: { opacity: 0.65 },

  rowReverse: { flexDirection: 'row-reverse' },
  textRight: { textAlign: 'right' },
  alignEnd: { alignSelf: 'flex-end' },
});
