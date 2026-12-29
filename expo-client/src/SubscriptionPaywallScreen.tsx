import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { MobileLanguage } from './mobileI18n';
import { createPaywallTranslator, paywallFeatures } from './paywallI18n';
import { royalHaptics } from './royalHaptics';
import {
  getManageSubscriptionUrl,
  getSubscriptionDetails,
  loadMonthlyOffering,
  purchaseRoyalSubscriptionDetailed,
  restoreRoyalSubscriptionDetailed,
  type MonthlyOfferingResult,
  type SubscriptionDetails,
} from './SubscriptionState';
import { royalFonts } from './theme/royalFonts';
import { royalTheme } from './theme/royalTheme';

const heroSigiriya = require('../assets/home/hero-sigiriya.png');
const PRIVACY_URL = 'https://torism-8b895.web.app/admin/privacy.html';
const TERMS_URL = 'https://torism-8b895.web.app/admin/terms.html';

interface Props {
  language: MobileLanguage;
  onSubscribe: () => void | Promise<void>;
  onSkip: () => void;
  onRestore: () => void | Promise<void>;
}

type StatusBanner = {
  tone: 'info' | 'success' | 'warning' | 'error';
  text: string;
};

export function SubscriptionPaywallScreen({ language, onSubscribe, onSkip, onRestore }: Props) {
  const tPaywall = useMemo(() => createPaywallTranslator(language), [language]);
  const features = useMemo(() => paywallFeatures(tPaywall), [tPaywall]);
  const isRTL = language === 'ar';
  const isFr = language === 'fr';
  const textAlign = isRTL ? 'right' : 'left';
  const rowDir = isRTL ? 'row-reverse' : 'row';

  const [loadingOffering, setLoadingOffering] = useState(true);
  const [offering, setOffering] = useState<MonthlyOfferingResult | null>(null);
  const [details, setDetails] = useState<SubscriptionDetails | null>(null);
  const [busyAction, setBusyAction] = useState<'subscribe' | 'restore' | null>(null);
  const [banner, setBanner] = useState<StatusBanner | null>(null);

  const refreshState = useCallback(async () => {
    setLoadingOffering(true);
    setBanner(null);
    try {
      const [off, sub] = await Promise.all([loadMonthlyOffering(), getSubscriptionDetails()]);
      setOffering(off);
      setDetails(sub);
    } finally {
      setLoadingOffering(false);
    }
  }, []);

  useEffect(() => {
    void refreshState();
  }, [refreshState]);

  const isActiveRoyal = details?.status === 'royal';
  const canPurchase =
    !loadingOffering &&
    !busyAction &&
    !isActiveRoyal &&
    offering?.state === 'ready' &&
    Boolean(offering.priceString);

  const handleSubscribe = async () => {
    if (busyAction || isActiveRoyal) return;
    setBanner(null);

    if (!offering || offering.state !== 'ready') {
      setBanner({
        tone: 'warning',
        text: isFr
          ? 'La facturation boutique n’est pas encore activée sur cette plateforme. Continuez avec Free Explorer.'
          : 'Store billing is not yet connected on this platform. You can continue with Free Explorer.',
      });
      return;
    }

    setBusyAction('subscribe');
    royalHaptics.light();
    try {
      const result = await purchaseRoyalSubscriptionDetailed();
      if (result.ok && result.status === 'royal') {
        royalHaptics.success();
        setDetails(await getSubscriptionDetails());
        setBanner({
          tone: 'success',
          text: isFr ? 'Abonnement Ceylon Royal activé !' : 'Ceylon Royal Membership is now active!',
        });
        await Promise.resolve(onSubscribe());
      } else if (result.reason === 'cancelled') {
        setBanner({
          tone: 'info',
          text: isFr ? 'Achat annulé. Aucun frais n’a été facturé.' : 'Purchase cancelled. You were not charged.',
        });
      } else if (result.reason === 'network_error') {
        setBanner({
          tone: 'error',
          text: isFr
            ? 'Réseau indisponible. Vérifiez votre connexion Internet et réessayez.'
            : 'Network unavailable. Please check your internet connection and try again.',
        });
      } else if (result.reason === 'no_product' || result.reason === 'unconfigured') {
        setBanner({
          tone: 'warning',
          text: isFr
            ? 'Aucun forfait mensuel disponible pour le moment dans la boutique.'
            : 'No monthly subscription product is currently available from the store.',
        });
      } else {
        setBanner({
          tone: 'error',
          text:
            result.message ||
            (isFr ? 'L’achat n’a pas pu être finalisé. Veuillez réessayer.' : 'Purchase could not be completed. Please try again.'),
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleRestore = async () => {
    if (busyAction) return;
    setBusyAction('restore');
    setBanner(null);
    try {
      const result = await restoreRoyalSubscriptionDetailed();
      if (result.ok && result.status === 'royal') {
        royalHaptics.success();
        setDetails(await getSubscriptionDetails());
        setBanner({
          tone: 'success',
          text: isFr ? 'Abonnement Ceylon Royal restauré avec succès.' : 'Ceylon Royal Membership restored successfully.',
        });
        await Promise.resolve(onRestore());
      } else if (result.reason === 'no_active_subscription') {
        setBanner({
          tone: 'info',
          text: isFr
            ? 'Aucun abonnement actif trouvé pour ce compte.'
            : 'No active previous subscription was found for this account.',
        });
      } else if (result.reason === 'unconfigured') {
        setBanner({
          tone: 'warning',
          text: isFr
            ? 'La restauration nécessite la facturation native App Store / Google Play ou Web Billing configurée.'
            : 'Restore requires App Store, Google Play, or Web Billing to be configured for this platform.',
        });
      } else if (result.reason === 'network_error') {
        setBanner({
          tone: 'error',
          text: isFr ? 'Réseau indisponible. Réessayez plus tard.' : 'Network unavailable. Please try again shortly.',
        });
      } else {
        setBanner({
          tone: 'error',
          text: isFr ? 'Impossible de restaurer les achats pour le moment.' : 'Unable to restore purchases right now.',
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleManageSubscription = () => {
    const url = getManageSubscriptionUrl(details);
    if (url) {
      void Linking.openURL(url);
    } else {
      setBanner({
        tone: 'info',
        text: isFr
          ? 'Gérez votre abonnement depuis les réglages de votre boutique (App Store ou Google Play).'
          : 'Manage your subscription from your Apple App Store or Google Play account settings.',
      });
    }
  };

  const comparisonRows = useMemo(
    () => [
      {
        label: isFr ? 'Destinations, circuits, hôtels & véhicules' : 'Destinations, tours, hotels & vehicles',
        free: isFr ? 'Inclus' : 'Included',
        royal: isFr ? 'Inclus' : 'Included',
      },
      {
        label: isFr ? 'Concierge IA Royal' : 'AI Royal Concierge',
        free: isFr ? '5 / jour' : '5 / day',
        royal: isFr ? 'Illimité' : 'Unlimited',
      },
      {
        label: isFr ? 'Générateur d’itinéraires IA' : 'AI Itinerary Generator',
        free: isFr ? '5 / jour' : '5 / day',
        royal: isFr ? 'Illimité' : 'Unlimited',
      },
      {
        label: isFr ? 'Lieux secrets du Sri Lanka' : 'Secret Sri Lanka POIs',
        free: '—',
        royal: isFr ? 'Débloqué' : 'Unlocked',
      },
      {
        label: isFr ? 'Hôtels de luxe à proximité' : 'Nearby luxury hotel matches',
        free: isFr ? 'Top 3' : 'Top 3',
        royal: isFr ? 'Top 5' : 'Top 5',
      },
      {
        label: isFr ? 'Itinéraires enregistrés (Mes Voyages)' : 'Saved itineraries (My Trips)',
        free: isFr ? 'Inclus' : 'Included',
        royal: isFr ? 'Inclus' : 'Included',
      },
    ],
    [isFr],
  );

  const periodSuffix = isFr ? '/ mois' : '/ month';

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top bar with close/skip button */}
        <View style={[styles.topBar, { flexDirection: rowDir }]}>
          <Text style={styles.brandKicker}>CEYLON ROYAL TRAVELS</Text>
          <Pressable
            onPress={onSkip}
            accessibilityRole="button"
            accessibilityLabel={tPaywall('paywall.skip')}
            style={styles.closeBtn}
            hitSlop={8}
          >
            <Ionicons name="close" size={20} color="#E6ECE9" />
          </Pressable>
        </View>

        {/* Luxury Sri Lanka Hero */}
        <View style={styles.heroCard}>
          <Image source={heroSigiriya} style={styles.heroImage} resizeMode="cover" />
          <LinearGradient
            colors={['rgba(0,18,15,0.22)', 'rgba(0,18,15,0.82)', 'rgba(0,18,15,0.98)']}
            locations={[0, 0.58, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.heroBody}>
            <View style={styles.emblemCircle}>
              <Ionicons name="ribbon-outline" size={28} color={royalTheme.colors.gold} />
            </View>
            <Text style={[styles.headline, { textAlign: isRTL ? 'right' : 'center' }]}>
              {tPaywall('paywall.headline')}
            </Text>
            <Text style={[styles.subHeadline, { textAlign: isRTL ? 'right' : 'center' }]}>
              {tPaywall('paywall.subHeadline')}
            </Text>
          </View>
        </View>

        {/* Live Localized Store Price or State Card */}
        <View style={styles.priceCard}>
          {loadingOffering ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={royalTheme.colors.gold} />
              <Text style={styles.loadingText}>
                {isFr ? 'Chargement du tarif boutique...' : 'Loading store pricing...'}
              </Text>
            </View>
          ) : isActiveRoyal ? (
            <View style={styles.activeBlock}>
              <View style={styles.activePill}>
                <Ionicons name="checkmark-circle" size={16} color="#00120f" />
                <Text style={styles.activePillText}>
                  {isFr ? 'MEMBRE CEYLON ROYAL ACTIF' : 'ACTIVE CEYLON ROYAL MEMBER'}
                </Text>
              </View>
              {details?.expiresAt ? (
                <Text style={styles.renewalMeta}>
                  {details.willRenew === false
                    ? (isFr ? 'Expire le ' : 'Expires on ')
                    : (isFr ? 'Renouvellement le ' : 'Renews on ')}
                  {new Date(details.expiresAt).toLocaleDateString()}
                </Text>
              ) : null}
            </View>
          ) : offering?.state === 'ready' && offering.priceString ? (
            <View style={styles.priceReady}>
              <Text style={styles.planTag}>
                {isFr ? 'ABONNEMENT MENSUEL' : 'MONTHLY SUBSCRIPTION'}
              </Text>
              <View style={[styles.priceLine, { flexDirection: rowDir }]}>
                <Text style={styles.priceAmount}>{offering.priceString}</Text>
                <Text style={styles.pricePeriod}> {periodSuffix}</Text>
              </View>
              <Text style={styles.priceSub}>
                {isFr
                  ? 'Facturé mensuellement via votre boutique · Annulable à tout moment'
                  : 'Billed monthly via your store account · Cancel anytime'}
              </Text>
            </View>
          ) : (
            <View style={styles.unavailableBox}>
              {offering?.isDevPreview ? (
                <View style={styles.devPreviewBadge}>
                  <Ionicons name="flask-outline" size={13} color={royalTheme.colors.goldSoft} />
                  <Text style={styles.devPreviewText}>
                    {isFr ? 'APERÇU DÉVELOPPEMENT UNIQUEMENT' : 'DEVELOPMENT PREVIEW ONLY'}
                  </Text>
                </View>
              ) : null}
              <Text style={styles.unavailableTitle}>
                {offering?.state === 'network_error'
                  ? (isFr ? 'Connexion réseau indisponible' : 'Network unavailable')
                  : offering?.state === 'no_product'
                    ? (isFr ? 'Forfait boutique indisponible' : 'No subscription product available')
                    : (isFr
                        ? 'Facturation boutique non configurée sur cette plateforme'
                        : `Store billing not configured on ${Platform.OS === 'web' ? 'Web' : Platform.OS}`)}
              </Text>
              <Text style={styles.unavailableText}>
                {offering?.state === 'network_error'
                  ? (isFr
                      ? 'Impossible de contacter la boutique pour récupérer les tarifs localisés.'
                      : 'Unable to reach the store to fetch localized pricing. Please check your connection.')
                  : (isFr
                      ? 'Le tarif mensuel localisé (cible 1,99 USD/mois) s’affichera automatiquement dès que la clé RevenueCat et le produit mensuel seront actifs.'
                      : 'Localized monthly store pricing (target USD 1.99/month) appears automatically once the RevenueCat SDK key and monthly store product are configured.')}
              </Text>
              <Pressable onPress={() => void refreshState()} style={styles.retryBtn}>
                <Ionicons name="refresh-outline" size={14} color={royalTheme.colors.gold} />
                <Text style={styles.retryBtnText}>{isFr ? 'Réessayer' : 'Retry'}</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Status Banner */}
        {banner ? (
          <View
            style={[
              styles.banner,
              banner.tone === 'success' && styles.bannerSuccess,
              banner.tone === 'error' && styles.bannerError,
              banner.tone === 'warning' && styles.bannerWarning,
            ]}
          >
            <Ionicons
              name={
                banner.tone === 'success'
                  ? 'checkmark-circle-outline'
                  : banner.tone === 'error'
                    ? 'alert-circle-outline'
                    : 'information-circle-outline'
              }
              size={16}
              color={
                banner.tone === 'success'
                  ? '#34d399'
                  : banner.tone === 'error'
                    ? '#fda4af'
                    : royalTheme.colors.goldSoft
              }
            />
            <Text style={[styles.bannerText, { textAlign }]}>{banner.text}</Text>
          </View>
        ) : null}

        {/* Free Explorer vs Ceylon Royal Comparison */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }]}>
            {isFr ? 'Free Explorer vs Ceylon Royal' : 'Free Explorer vs. Ceylon Royal'}
          </Text>
          <View style={[styles.compHeader, { flexDirection: rowDir }]}>
            <Text style={[styles.compColLabel, { flex: 1.5, textAlign }]}>
              {isFr ? 'Fonctionnalité' : 'Feature'}
            </Text>
            <Text style={styles.compColHead}>Free</Text>
            <Text style={[styles.compColHead, styles.compColGold]}>Royal</Text>
          </View>
          {comparisonRows.map((row) => (
            <View key={row.label} style={[styles.compRow, { flexDirection: rowDir }]}>
              <Text style={[styles.compFeature, { flex: 1.5, textAlign }]}>{row.label}</Text>
              <Text style={styles.compValFree}>{row.free}</Text>
              <Text style={styles.compValRoyal}>{row.royal}</Text>
            </View>
          ))}
        </View>

        {/* Included Royal Benefits */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }]}>
            {isFr ? 'Inclus dans Ceylon Royal' : 'Included with Ceylon Royal'}
          </Text>
          {features.map((feature, index) => (
            <View key={index} style={[styles.featureRow, { flexDirection: rowDir }]}>
              <View style={styles.checkCircle}>
                <Ionicons name="checkmark" size={13} color="#00120f" />
              </View>
              <Text style={[styles.featureText, { textAlign }]}>{feature}</Text>
            </View>
          ))}
        </View>

        {/* Primary & Secondary Actions */}
        <View style={styles.buttonContainer}>
          {isActiveRoyal ? (
            <Pressable
              onPress={handleManageSubscription}
              accessibilityRole="button"
              style={styles.subscribeBtnWrap}
            >
              <LinearGradient
                colors={['#f4b744', '#ffd275']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.subscribeButton}
              >
                <Text style={styles.subscribeText}>
                  {isFr ? 'Gérer mon abonnement' : 'Manage Subscription'}
                </Text>
              </LinearGradient>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => void handleSubscribe()}
              disabled={!canPurchase}
              accessibilityRole="button"
              accessibilityState={{ disabled: !canPurchase, busy: busyAction === 'subscribe' }}
              style={[styles.subscribeBtnWrap, !canPurchase && styles.subscribeBtnDisabled]}
            >
              <LinearGradient
                colors={['#f4b744', '#ffd275']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.subscribeButton}
              >
                {busyAction === 'subscribe' ? (
                  <ActivityIndicator size="small" color="#00120f" />
                ) : (
                  <Text style={styles.subscribeText}>
                    {offering?.state === 'ready' && offering.priceString
                      ? `${tPaywall('paywall.subscribe')} · ${offering.priceString} ${periodSuffix}`
                      : tPaywall('paywall.subscribe')}
                  </Text>
                )}
              </LinearGradient>
            </Pressable>
          )}

          <Pressable
            onPress={onSkip}
            accessibilityRole="button"
            style={styles.skipButton}
          >
            <Text style={styles.skipText}>{tPaywall('paywall.skip')}</Text>
          </Pressable>
        </View>

        {/* Restore Purchases */}
        <Pressable
          onPress={() => void handleRestore()}
          disabled={Boolean(busyAction)}
          accessibilityRole="button"
          style={styles.restoreLink}
        >
          {busyAction === 'restore' ? (
            <ActivityIndicator size="small" color={royalTheme.colors.goldSoft} />
          ) : (
            <Text style={styles.restoreText}>{tPaywall('paywall.restore')}</Text>
          )}
        </Pressable>

        {/* Monthly Auto-Renewal & Store Disclosure */}
        <Text style={styles.disclosureText}>{tPaywall('paywall.reassurance')}</Text>

        {/* Legal Links */}
        <View style={styles.legalRow}>
          <Pressable onPress={() => void Linking.openURL(PRIVACY_URL)} accessibilityRole="link">
            <Text style={styles.legalLink}>
              {isFr ? 'Politique de confidentialité' : 'Privacy Policy'}
            </Text>
          </Pressable>
          <Text style={styles.legalDot}>·</Text>
          <Pressable onPress={() => void Linking.openURL(TERMS_URL)} accessibilityRole="link">
            <Text style={styles.legalLink}>
              {isFr ? 'Conditions d’utilisation' : 'Terms of Service'}
            </Text>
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
    paddingHorizontal: 16,
    paddingTop: 14,
    maxWidth: 540,
    width: '100%',
    alignSelf: 'center',
  },
  topBar: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  brandKicker: {
    color: '#CFA958',
    fontSize: 10,
    fontFamily: royalFonts.uiBlack,
    letterSpacing: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(244,183,68,0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(244, 183, 68, 0.34)',
    minHeight: 210,
    justifyContent: 'flex-end',
    marginBottom: 14,
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  heroBody: {
    padding: 18,
    alignItems: 'center',
    gap: 8,
  },
  emblemCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.2,
    borderColor: 'rgba(244, 183, 68, 0.55)',
    backgroundColor: 'rgba(0, 18, 15, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headline: {
    fontSize: 26,
    lineHeight: 32,
    fontFamily: royalFonts.display,
    color: '#FFFFFF',
  },
  subHeadline: {
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(232, 240, 236, 0.85)',
    fontFamily: royalFonts.ui,
  },
  priceCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(244, 183, 68, 0.34)',
    backgroundColor: 'rgba(16, 40, 34, 0.92)',
    padding: 16,
    marginBottom: 14,
    alignItems: 'center',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  loadingText: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 13,
    fontFamily: royalFonts.uiSemiBold,
  },
  activeBlock: {
    alignItems: 'center',
    gap: 8,
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#f4b744',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  activePillText: {
    color: '#00120f',
    fontSize: 11,
    fontFamily: royalFonts.uiBlack,
    letterSpacing: 0.8,
  },
  renewalMeta: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    fontFamily: royalFonts.ui,
  },
  priceReady: {
    alignItems: 'center',
    gap: 4,
  },
  planTag: {
    color: royalTheme.colors.goldSoft,
    fontSize: 10,
    fontFamily: royalFonts.uiBlack,
    letterSpacing: 1.6,
  },
  priceLine: {
    alignItems: 'baseline',
    marginTop: 2,
  },
  priceAmount: {
    color: '#FFFFFF',
    fontSize: 30,
    fontFamily: royalFonts.display,
  },
  pricePeriod: {
    color: royalTheme.colors.gold,
    fontSize: 14,
    fontFamily: royalFonts.uiBold,
  },
  priceSub: {
    color: 'rgba(255,255,255,0.68)',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
    fontFamily: royalFonts.ui,
  },
  unavailableBox: {
    alignItems: 'center',
    gap: 8,
  },
  devPreviewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(244,183,68,0.45)',
    backgroundColor: 'rgba(244,183,68,0.12)',
  },
  devPreviewText: {
    color: royalTheme.colors.goldSoft,
    fontSize: 10,
    fontFamily: royalFonts.uiBlack,
    letterSpacing: 0.8,
  },
  unavailableTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: royalFonts.uiBold,
    textAlign: 'center',
  },
  unavailableText: {
    color: 'rgba(255,255,255,0.68)',
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
    fontFamily: royalFonts.ui,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(244,183,68,0.4)',
    marginTop: 2,
  },
  retryBtnText: {
    color: royalTheme.colors.gold,
    fontSize: 12,
    fontFamily: royalFonts.uiBold,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(244,183,68,0.35)',
    backgroundColor: 'rgba(244,183,68,0.10)',
    padding: 12,
    marginBottom: 14,
  },
  bannerSuccess: {
    borderColor: 'rgba(52,211,153,0.4)',
    backgroundColor: 'rgba(16,185,129,0.12)',
  },
  bannerError: {
    borderColor: 'rgba(253,164,175,0.4)',
    backgroundColor: 'rgba(244,63,94,0.12)',
  },
  bannerWarning: {
    borderColor: 'rgba(244,183,68,0.4)',
    backgroundColor: 'rgba(244,183,68,0.10)',
  },
  bannerText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    lineHeight: 17,
    flex: 1,
    fontFamily: royalFonts.uiSemiBold,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    backgroundColor: 'rgba(16, 40, 34, 0.72)',
    padding: 16,
    marginBottom: 14,
    gap: 10,
  },
  cardTitle: {
    color: '#F8D58A',
    fontSize: 14,
    fontFamily: royalFonts.uiExtraBold,
    marginBottom: 2,
  },
  compHeader: {
    alignItems: 'center',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.10)',
    gap: 8,
  },
  compColLabel: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 11,
    fontFamily: royalFonts.uiBold,
  },
  compColHead: {
    width: 66,
    textAlign: 'center',
    color: 'rgba(255,255,255,0.65)',
    fontSize: 11,
    fontFamily: royalFonts.uiBlack,
  },
  compColGold: {
    color: royalTheme.colors.gold,
  },
  compRow: {
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
    gap: 8,
  },
  compFeature: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 12,
    lineHeight: 16,
    fontFamily: royalFonts.ui,
  },
  compValFree: {
    width: 66,
    textAlign: 'center',
    color: 'rgba(255,255,255,0.6)',
    fontSize: 11,
    fontFamily: royalFonts.uiSemiBold,
  },
  compValRoyal: {
    width: 66,
    textAlign: 'center',
    color: royalTheme.colors.goldSoft,
    fontSize: 11,
    fontFamily: royalFonts.uiBlack,
  },
  featureRow: {
    alignItems: 'center',
    gap: 10,
  },
  checkCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#f4b744',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 13,
    lineHeight: 18,
    fontFamily: royalFonts.uiSemiBold,
    flex: 1,
  },
  buttonContainer: {
    gap: 10,
    marginTop: 4,
  },
  subscribeBtnWrap: {
    width: '100%',
    minHeight: 52,
    borderRadius: 16,
    overflow: 'hidden',
  },
  subscribeBtnDisabled: {
    opacity: 0.45,
  },
  subscribeButton: {
    minHeight: 52,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subscribeText: {
    color: '#00120f',
    fontSize: 15,
    fontFamily: royalFonts.uiBlack,
    textAlign: 'center',
  },
  skipButton: {
    width: '100%',
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipText: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 13.5,
    fontFamily: royalFonts.uiBold,
  },
  restoreLink: {
    alignSelf: 'center',
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  restoreText: {
    color: royalTheme.colors.goldSoft,
    fontSize: 12.5,
    fontFamily: royalFonts.uiSemiBold,
    textDecorationLine: 'underline',
  },
  disclosureText: {
    color: 'rgba(255,255,255,0.50)',
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 8,
    fontFamily: royalFonts.ui,
  },
  legalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 12,
  },
  legalLink: {
    color: 'rgba(255,255,255,0.68)',
    fontSize: 12,
    textDecorationLine: 'underline',
    fontFamily: royalFonts.ui,
  },
  legalDot: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 12,
  },
  bottomSpacer: {
    height: 110,
  },
});
