import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import type { MobileLanguage } from './mobileI18n';
import { createPaywallTranslator, paywallFeatures } from './paywallI18n';
import { royalHaptics } from './royalHaptics';
import { royalFonts } from './theme/royalFonts';
import { royalTheme } from './theme/royalTheme';

interface Props {
  language: MobileLanguage;
  onSubscribe: () => void;
  onSkip: () => void;
  onRestore: () => void;
}

function RoyalPriceShimmer({ label }: { label: string }) {
  const shimmer = useSharedValue(0.65);

  useEffect(() => {
    shimmer.value = withRepeat(withTiming(1, { duration: 1800 }), -1, true);
  }, [shimmer]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: shimmer.value }));

  return (
    <Animated.View style={[styles.priceContainer, animatedStyle]}>
      <LinearGradient
        colors={['#f4b744', '#ffd275', '#f4b744']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.priceBadge}
      >
        <Text style={styles.priceText}>{label}</Text>
      </LinearGradient>
    </Animated.View>
  );
}

export function SubscriptionPaywallScreen({ language, onSubscribe, onSkip, onRestore }: Props) {
  const tPaywall = useMemo(() => createPaywallTranslator(language), [language]);
  const features = useMemo(() => paywallFeatures(tPaywall), [tPaywall]);
  const isRTL = language === 'ar';
  const textAlign = isRTL ? 'right' : 'center';

  const handleSubscribe = () => {
    royalHaptics.success();
    onSubscribe();
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['rgba(244, 183, 68, 0.15)', 'transparent', 'transparent']}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.topSpacer} />

        <View style={styles.iconContainer}>
          <View style={styles.iconGlow} />
          <View style={styles.iconCircle}>
            <Ionicons name="ribbon-outline" size={54} color="#f4b744" />
          </View>
        </View>

        <Text style={[styles.headline, { textAlign }]}>{tPaywall('paywall.headline')}</Text>
        <Text style={[styles.subHeadline, { textAlign }]}>{tPaywall('paywall.subHeadline')}</Text>

        <RoyalPriceShimmer label={tPaywall('paywall.price')} />

        <View style={styles.featuresList}>
          {features.map((feature, index) => (
            <View key={index} style={[styles.featureRow, isRTL && styles.featureRowRtl]}>
              <View style={styles.checkCircle}>
                <Ionicons name="checkmark" size={14} color="#00120f" />
              </View>
              <Text style={[styles.featureText, { textAlign: isRTL ? 'right' : 'left' }]}>{feature}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.reassuranceText, { textAlign }]}>{tPaywall('paywall.reassurance')}</Text>

        <View style={styles.buttonContainer}>
          <Pressable onPress={handleSubscribe} style={styles.subscribeBtnWrap}>
            <LinearGradient
              colors={['#f4b744', '#ffd275']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.subscribeButton}
            >
              <Text style={styles.subscribeText}>{tPaywall('paywall.subscribe')}</Text>
            </LinearGradient>
          </Pressable>

          <Pressable onPress={onSkip} style={styles.skipButton}>
            <Text style={styles.skipText}>{tPaywall('paywall.skip')}</Text>
          </Pressable>
        </View>

        <Pressable onPress={onRestore} style={styles.restoreLink}>
          <Text style={styles.restoreText}>{tPaywall('paywall.restore')}</Text>
        </Pressable>

        <View style={styles.legalRow}>
          <Pressable onPress={() => void Linking.openURL('https://torism-8b895.web.app/admin/privacy.html')}>
            <Text style={styles.legalLink}>{language === 'fr' ? 'Politique de confidentialité' : 'Privacy Policy'}</Text>
          </Pressable>
          <Text style={styles.legalDot}>·</Text>
          <Pressable onPress={() => void Linking.openURL('https://torism-8b895.web.app/admin/terms.html')}>
            <Text style={styles.legalLink}>{language === 'fr' ? 'Conditions d’utilisation' : 'Terms of Service'}</Text>
          </Pressable>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#00120f',
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  topSpacer: {
    height: 60,
  },
  iconContainer: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  iconGlow: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(244, 183, 68, 0.2)',
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 1.5,
    borderColor: 'rgba(244, 183, 68, 0.4)',
    backgroundColor: 'rgba(0, 18, 15, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#f4b744',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  headline: {
    fontSize: 32,
    fontFamily: royalFonts.display,
    color: royalTheme.colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subHeadline: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.65)',
    textAlign: 'center',
    paddingHorizontal: 16,
    marginBottom: 24,
    lineHeight: 20,
  },
  priceContainer: {
    marginBottom: 30,
  },
  priceBadge: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
  },
  priceText: {
    color: '#00120f',
    fontSize: 16,
    fontFamily: royalFonts.uiBlack,
    letterSpacing: 0.5,
  },
  featuresList: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.035)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(244, 183, 68, 0.15)',
    padding: 20,
    marginBottom: 20,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  featureRowRtl: {
    flexDirection: 'row-reverse',
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#f4b744',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 14,
    fontFamily: royalFonts.uiBold,
    flex: 1,
  },
  reassuranceText: {
    color: 'rgba(255, 255, 255, 0.45)',
    fontSize: 12,
    marginBottom: 24,
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
    alignItems: 'center',
  },
  subscribeBtnWrap: {
    width: '100%',
    height: 54,
    borderRadius: 16,
    overflow: 'hidden',
  },
  subscribeButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subscribeText: {
    color: '#00120f',
    fontSize: 16,
    fontFamily: royalFonts.uiBlack,
  },
  skipButton: {
    width: '100%',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipText: {
    color: 'rgba(255, 255, 255, 0.65)',
    fontSize: 14,
    fontFamily: royalFonts.uiBold,
    textDecorationLine: 'underline',
  },
  restoreLink: {
    marginTop: 20,
    padding: 8,
  },
  restoreText: {
    color: 'rgba(255, 255, 255, 0.35)',
    fontSize: 12,
    fontFamily: royalFonts.uiSemiBold,
  },
  legalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
  },
  legalLink: {
    color: 'rgba(255, 255, 255, 0.55)',
    fontSize: 12,
    textDecorationLine: 'underline',
    fontFamily: royalFonts.ui,
  },
  legalDot: {
    color: 'rgba(255, 255, 255, 0.35)',
    fontSize: 12,
  },
  bottomSpacer: {
    height: 150,
  },
});
