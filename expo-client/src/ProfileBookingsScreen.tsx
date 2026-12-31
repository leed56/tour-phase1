import { getAuthenticatedCrowdUser } from './crowdFeedService';
import { loadScopedTrips, migrateGuestTripsToUser, type MyTrip } from './tripPlannerService';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Alert, Image, Linking, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { loadMobileBookingSettings } from './mobileBookingSettings';
import { MobileSkeletonProfile } from './MobileSkeleton';
import { RoyalAvatar } from './components/RoyalAvatar';
import { clearMobileUser, loadMobileUser, saveMobileUser, type MobileUser } from './AuthStorage';
import { hasMobileFirebaseConfig, mobileDeleteAccount, mobileSendPasswordReset, mobileSignIn, mobileSignOut, mobileSignUp } from './mobileFirebaseAuth';
import { useSocialAuth } from './useSocialAuth';
import { AppleSignInButton } from './components/AppleSignInButton';
import { getExtraCopy } from './extraI18n';
import { BookingRequest, loadBookingRequests } from './BookingStorage';
import { RoyalInquirySheet } from './components/RoyalInquirySheet';
import { MobileFavorite } from './favorites';
import { getAppSupportedLanguages, type MobileLanguage } from './mobileI18n';
import type { MainAppTranslationKey } from './mainAppI18n';
import { deleteSavedItinerary, loadSavedItineraries, type SavedItinerary } from './savedItineraries';
import { FREE_TIER_DAILY_LIMIT, getConciergeUsageCount, getItineraryUsageCount } from './freeTierLimits';
import {
  getManageSubscriptionUrl,
  getSubscriptionDetails,
  restoreRoyalSubscriptionDetailed,
  subscribeEntitlementStatus,
  type SubStatus,
  type SubscriptionDetails,
} from './SubscriptionState';
import { SubscriptionPaywallScreen } from './SubscriptionPaywallScreen';
import { useAppSession } from './navigation/AppSessionContext';
import type { ProfileView } from './navigation/types';
import { getVerifiedPoiCoverImage } from './VerifiedPoiImageRegistry';
import { royalFonts } from './theme/royalFonts';

const PROFILE_LANGUAGES = getAppSupportedLanguages();
const LEGAL_BASE_URL = process.env.EXPO_PUBLIC_WEB_APP_URL || 'https://torism-8b895.web.app/admin';

export function ProfileBookingsScreen() {
  const { overlay, setScreen, favorites, toggleFavorite, openFavoriteItem, profileView: view, setProfileView: setView, changeLanguage, language, tMain, textAlign, rowDirection } = useAppSession();
  const [user, setUser] = useState<MobileUser | null>(null);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [savedTrips, setSavedTrips] = useState<SavedItinerary[]>([]);
  const [plans, setPlans] = useState<MyTrip[]>([]);
  const scope = getAuthenticatedCrowdUser()?.uid || 'guest';
  useEffect(() => {
    if (overlay) return;
    let current = true;
    setPlans([]);
    loadScopedTrips(scope).then(items => { if (current) setPlans(items); }).catch(()=>undefined);
    return () => { current = false; };
  }, [scope, overlay]);
  const [selectedTrip, setSelectedTrip] = useState<SavedItinerary | null>(null);
  const [subStatus, setSubStatus] = useState<SubStatus>('free');
  const [subDetails, setSubDetails] = useState<SubscriptionDetails | null>(null);
  const [conciergeUsed, setConciergeUsed] = useState(0);
  const [itineraryUsed, setItineraryUsed] = useState(0);
  const [restoreNotice, setRestoreNotice] = useState<string | null>(null);
  const [restoreBusy, setRestoreBusy] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [tripInquiryOpen, setTripInquiryOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editContact, setEditContact] = useState('');
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [supportEmail, setSupportEmail] = useState('inquiry@disruptive.lk');
  const [supportMsg, setSupportMsg] = useState('');
  const [supportStatus, setSupportStatus] = useState<'idle' | 'draft_opened' | 'unavailable' | 'copied'>('idle');
  const [supportError, setSupportError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMobileBookingSettings()
      .then((settings) => {
        if (settings?.contactEmail) setSupportEmail(settings.contactEmail);
      })
      .catch(() => undefined);
  }, []);

  const loadData = async () => {
    const activeScope = getAuthenticatedCrowdUser()?.uid || 'guest';
    const loadedUser = await loadMobileUser();
    setUser(loadedUser);
    if (loadedUser) {
      setEditName(loadedUser.name);
      setEditContact(loadedUser.contact);
    } else {
      setEditName('');
      setEditContact('');
    }
    setBookings(await loadBookingRequests(activeScope));
    setSavedTrips(await loadSavedItineraries());
    const [details, cUsed, iUsed] = await Promise.all([
      getSubscriptionDetails(),
      getConciergeUsageCount(activeScope),
      getItineraryUsageCount(activeScope),
    ]);
    setSubDetails(details);
    setSubStatus(details.status);
    setConciergeUsed(cUsed);
    setItineraryUsed(iUsed);
    setLoading(false);
  };

  useEffect(() => {
    setBookings([]);
    setSavedTrips([]);
    void loadData();
    return subscribeEntitlementStatus((nextStatus) => {
      setSubStatus(nextStatus);
      void getSubscriptionDetails().then(setSubDetails);
    });
  }, [scope]);

  const handleSaveSettings = async () => {
    setSaveBusy(true);
    setSaveError(null);
    const nextUser: MobileUser = user
      ? { ...user, name: editName.trim() || user.name, contact: editContact.trim() || user.contact }
      : {
          id: `guest-${Date.now()}`,
          name: editName.trim() || 'Royal Traveler',
          contact: editContact.trim(),
          memberTier: 'Guest',
        };
    try {
      await saveMobileUser(nextUser);
      setUser(nextUser);
      setView('main');
    } catch (error) {
      setSaveError(
        error instanceof Error && error.message
          ? error.message
          : (language === 'fr'
              ? 'Échec de l’enregistrement. Vos modifications sont conservées — réessayez.'
              : 'Could not save profile changes. Your edits are preserved — please retry.'),
      );
    } finally {
      setSaveBusy(false);
    }
  };

  const buildSupportMailtoUrl = () => {
    const subject = encodeURIComponent('Ceylon Royal Travels — Support Request');
    const body = encodeURIComponent(supportMsg.trim());
    return `mailto:${supportEmail}?subject=${subject}&body=${body}`;
  };

  const handleOpenSupportEmail = async () => {
    setSupportError(null);
    const trimmed = supportMsg.trim();
    if (!trimmed) {
      setSupportError(
        language === 'fr'
          ? 'Veuillez saisir votre message avant d’ouvrir le brouillon e-mail.'
          : 'Please enter your message before opening an email draft.',
      );
      return;
    }
    const mailtoUrl = buildSupportMailtoUrl();
    try {
      await Linking.openURL(mailtoUrl);
      // Opening a mailto draft does NOT prove delivery; preserve the text so the user can still copy/edit it.
      setSupportStatus('draft_opened');
    } catch {
      setSupportStatus('unavailable');
      setSupportError(
        language === 'fr'
          ? `Aucune application e-mail disponible. Copiez votre message ci-dessous et envoyez-le à ${supportEmail}.`
          : `No email app could be opened. Copy your message below and send it to ${supportEmail}.`,
      );
    }
  };

  const handleCopySupportMessage = async () => {
    const payload = `To: ${supportEmail}\nSubject: Ceylon Royal Travels — Support Request\n\n${supportMsg.trim()}`;
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(payload);
        setSupportStatus('copied');
        setSupportError(null);
        return;
      }
      await Share.share({
        title: 'Ceylon Royal Travels Support',
        message: payload,
      });
      setSupportStatus('copied');
      setSupportError(null);
    } catch {
      setSupportError(
        language === 'fr'
          ? `Impossible de copier automatiquement. Adresse support : ${supportEmail}`
          : `Could not copy automatically. Support address: ${supportEmail}`,
      );
    }
  };

  const social = useSocialAuth(async () => {
    await loadData();
  });

  const handleLogout = async () => {
    await mobileSignOut().catch(() => undefined);
    await clearMobileUser();
    setUser(null);
    setEditName('');
    setEditContact('');
    setBookings([]);
    setSavedTrips([]);
    setPlans([]);
    setConciergeUsed(0);
    setItineraryUsed(0);
    setSubStatus('free');
    setView('main');
  };

  const handleEmailAuth = async (mode: 'signin' | 'signup' | 'reset') => {
    setAuthBusy(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      const cleanEmail = authEmail.trim();
      if (mode === 'reset') {
        await mobileSendPasswordReset(cleanEmail);
        setAuthNotice(
          language === 'fr'
            ? 'Lien de réinitialisation envoyé à votre adresse e-mail.'
            : 'Password reset link sent to your email address.',
        );
        return;
      }
      if (!cleanEmail || authPassword.length < 6) {
        setAuthError(
          language === 'fr'
            ? 'Saisissez un e-mail valide et un mot de passe d’au moins 6 caractères.'
            : 'Enter a valid email and a password of at least 6 characters.',
        );
        return;
      }
      const signedIn = mode === 'signup' ? await mobileSignUp(cleanEmail, authPassword) : await mobileSignIn(cleanEmail, authPassword);
      if (signedIn?.uid && signedIn.mode === 'firebase') {
        const guestPlans = await loadScopedTrips('guest');
        if (guestPlans.length > 0) {
          const msg =
            language === 'fr'
              ? `Importer ${guestPlans.length} voyage(s) créé(s) en tant qu’invité dans ce compte ?`
              : `Move ${guestPlans.length} guest trip(s) saved on this device into your account?`;
          const doMigrate =
            Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.confirm === 'function'
              ? window.confirm(msg)
              : await new Promise<boolean>((resolve) => {
                  Alert.alert(language === 'fr' ? 'Importer les voyages invités ?' : 'Import guest trips?', msg, [
                    { text: language === 'fr' ? 'Non' : 'Keep separate', style: 'cancel', onPress: () => resolve(false) },
                    { text: language === 'fr' ? 'Importer' : 'Import trips', onPress: () => resolve(true) },
                  ]);
                });
          if (doMigrate) {
            await migrateGuestTripsToUser(signedIn.uid).catch(() => undefined);
          }
        }
      }
      setAuthPassword('');
      setAuthOpen(false);
      await loadData();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Sign-in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const executeDeleteAccount = async () => {
    const isFrLocal = language === 'fr';
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      const { subscriptionNotice } = await mobileDeleteAccount();
      await clearMobileUser();
      setUser(null);
      setEditName('');
      setEditContact('');
      setBookings([]);
      setSavedTrips([]);
      setPlans([]);
      setSubStatus('free');
      setView('main');
      Alert.alert(
        isFrLocal ? 'Compte supprimé' : 'Account Deleted',
        subscriptionNotice,
      );
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Unable to delete account right now.');
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleDeleteAccount = () => {
    const isFrLocal = language === 'fr';
    const title = isFrLocal ? 'Supprimer le compte ?' : 'Delete Account?';
    const message = isFrLocal
      ? 'Votre compte, vos voyages et vos préférences seront supprimés. Les références de demandes sont conservées anonymisées sans nom, e-mail ni téléphone. Les abonnements App Store / Google Play restent gérés par votre boutique.'
      : 'Your account, saved trips, and preferences will be permanently deleted. Inquiry reference numbers are retained anonymized (without your name, email, or phone) for operational audit integrity. Active App Store / Google Play subscriptions are NOT cancelled automatically.';
    if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.confirm === 'function') {
      if (window.confirm(`${title}\n\n${message}`)) {
        void executeDeleteAccount();
      }
      return;
    }
    Alert.alert(title, message, [
      { text: isFrLocal ? 'Annuler' : 'Cancel', style: 'cancel' },
      { text: isFrLocal ? 'Supprimer' : 'Delete', style: 'destructive', onPress: () => void executeDeleteAccount() },
    ]);
  };

  const handleManageSubscription = () => {
    const url = getManageSubscriptionUrl(subDetails);
    if (url) {
      void Linking.openURL(url);
      return;
    }
    setRestoreNotice(
      language === 'fr'
        ? 'Gérez votre abonnement depuis les réglages de votre boutique (App Store ou Google Play).'
        : 'Manage your subscription from your Apple App Store or Google Play account settings.',
    );
  };

  const handleRestoreMembership = async () => {
    if (restoreBusy) return;
    setRestoreBusy(true);
    setRestoreNotice(null);
    try {
      const result = await restoreRoyalSubscriptionDetailed();
      const details = await getSubscriptionDetails();
      setSubDetails(details);
      setSubStatus(details.status);
      if (result.ok) {
        setRestoreNotice(language === 'fr' ? 'Abonnement Ceylon Royal restauré.' : 'Ceylon Royal Membership restored.');
      } else if (result.reason === 'no_active_subscription') {
        setRestoreNotice(language === 'fr' ? 'Aucun abonnement actif trouvé.' : 'No active subscription found for this account.');
      } else if (result.reason === 'unconfigured') {
        setRestoreNotice(
          language === 'fr'
            ? 'Facturation boutique non configurée sur cette plateforme.'
            : 'Store billing is not configured on this platform yet.',
        );
      } else {
        setRestoreNotice(language === 'fr' ? 'Restauration indisponible pour le moment.' : 'Could not restore purchases right now.');
      }
    } finally {
      setRestoreBusy(false);
    }
  };

  const handleRemoveFavorite = async (item: MobileFavorite) => {
    await toggleFavorite(item);
  };

  const handleDeleteTrip = async (id: string) => {
    await deleteSavedItinerary(id);
    const next = await loadSavedItineraries();
    setSavedTrips(next);
    setSelectedTrip(null);
    setView('trips');
  };

  if (showPaywall) {
    return (
      <SubscriptionPaywallScreen
        language={language}
        onSubscribe={async () => {
          const details = await getSubscriptionDetails();
          setSubDetails(details);
          setSubStatus(details.status);
          if (details.status === 'royal') setShowPaywall(false);
        }}
        onSkip={() => setShowPaywall(false)}
        onRestore={async () => {
          const details = await getSubscriptionDetails();
          setSubDetails(details);
          setSubStatus(details.status);
          if (details.status === 'royal') setShowPaywall(false);
        }}
      />
    );
  }

  const planTitle = language === 'fr' ? 'Mon voyage' : 'My Trip';
  const planPreview = (
    <Pressable accessibilityRole="button" onPress={() => setScreen('mytrip')} style={[styles.myTripsPreview, { flexDirection: rowDirection }]}>
      <Image source={require('../assets/home/ella.png')} style={{width:58,height:76,borderRadius:14,marginRight:12}}/>
      <View style={{flex:1,gap:5}}>
        <Text style={[styles.kicker,{textAlign}]}>{planTitle.toUpperCase()}</Text>
        <Text style={[styles.previewTitle,{textAlign}]} numberOfLines={2}>{plans[0]?.title || (language==='fr'?'Créer mon voyage':'Build My Trip')}</Text>
        <Text style={[styles.previewText,{textAlign}]}>{plans.length ? plans[0].regions.join(' · ') : language==='fr'?'Organisez vos étapes jour par jour':'Plan your stops, day by day'}</Text>
      </View>
      <Ionicons name={rowDirection==='row-reverse'?'arrow-back':'arrow-forward'} size={22} color="#f1c575"/>
    </Pressable>
  );

  if (view === 'trips') {
    return (
      <View style={styles.screen}>
        <TopBar title={tMain('profile.trips.title')} onBack={() => setView('main')} textAlign={textAlign} rowDirection={rowDirection} />
        <ScrollView showsVerticalScrollIndicator={false} style={styles.subScroll}>
          {planPreview}
          <View style={styles.tripsHero}>
            <Text style={[styles.kicker, { textAlign }]}>{tMain('profile.trips.kicker')}</Text>
            <Text style={[styles.tripsHeroTitle, { textAlign }]}>{tMain('profile.trips.heroTitle')}</Text>
            <Text style={[styles.tripsHeroText, { textAlign }]}>{tMain('profile.trips.heroText')}</Text>
          </View>
          {savedTrips.length ? savedTrips.map((trip) => <TripRow key={trip.id} trip={trip} onPress={() => { setSelectedTrip(trip); setView('tripDetail'); }} tMain={tMain} textAlign={textAlign} />) : <EmptyState icon="map-outline" title={tMain('profile.trips.emptyTitle')} text={tMain('profile.trips.emptyText')} textAlign={textAlign} />}
        </ScrollView>
      </View>
    );
  }

  if (view === 'tripDetail' && selectedTrip) {
    const days = selectedTrip.days || [];
    return (
      <View style={styles.screen}>
        <TopBar title={tMain('profile.tripDetail.title')} onBack={() => setView('trips')} textAlign={textAlign} rowDirection={rowDirection} />
        <ScrollView showsVerticalScrollIndicator={false} style={styles.subScroll}>
          <LinearGradient colors={['#fff0cf', '#f7dfaa']} style={styles.tripDetailHero}>
            <Text style={styles.tripDetailKicker}>{selectedTrip.source.toUpperCase()} {tMain('profile.tripDetail.proposal')}</Text>
            <Text style={styles.tripDetailTitle}>{selectedTrip.title || tMain('profile.tripDetail.defaultTitle')}</Text>
            <Text style={styles.tripDetailText}>{selectedTrip.summary || tMain('profile.tripDetail.defaultSummary')}</Text>
            <View style={[styles.tripMetaRow, { flexDirection: rowDirection }]}>
              <MetaBox label={tMain('profile.meta.style')} value={selectedTrip.style || tMain('profile.meta.luxury')} textAlign={textAlign} />
              <MetaBox label={tMain('profile.meta.days')} value={String(days.length || 1)} textAlign={textAlign} />
              <MetaBox label={tMain('profile.meta.saved')} value={new Date(selectedTrip.createdAt).toLocaleDateString()} textAlign={textAlign} />
            </View>
          </LinearGradient>

          <Text style={[styles.sectionTitle, { textAlign }]}>{tMain('profile.tripDetail.journeyTimeline')}</Text>
          {days.length ? days.map((day, index) => <TripDay key={`${selectedTrip.id}-${index}`} index={index} day={day} tMain={tMain} textAlign={textAlign} />) : <EmptyState icon="calendar-outline" title={tMain('profile.tripDetail.timelineEmptyTitle')} text={tMain('profile.tripDetail.timelineEmptyText')} textAlign={textAlign} />}

          <View style={styles.tripActions}>
            <Pressable onPress={() => setTripInquiryOpen(true)} style={[styles.goldAction, { flexDirection: rowDirection }]}><Ionicons name="mail" size={18} color="#071512" /><Text style={styles.goldActionText}>{tMain('profile.tripDetail.requestQuote')}</Text></Pressable>
            <Pressable onPress={() => handleDeleteTrip(selectedTrip.id)} style={[styles.deleteAction, { flexDirection: rowDirection }]}><Ionicons name="trash-outline" size={18} color="#ff8a8a" /><Text style={styles.deleteActionText}>{tMain('profile.tripDetail.deleteTrip')}</Text></Pressable>
          </View>
        </ScrollView>
        <RoyalInquirySheet
          visible={tripInquiryOpen}
          title={selectedTrip.title || tMain('profile.tripDetail.defaultTitle')}
          summary={`${selectedTrip.style || 'Luxury'} · ${days.length || 1} days · ${selectedTrip.summary || ''}`}
          itemId={selectedTrip.id}
          category="itinerary"
          onClose={() => {
            setTripInquiryOpen(false);
            void loadBookingRequests(scope).then(setBookings);
          }}
        />
      </View>
    );
  }

  if (view === 'favorites') {
    return (
      <View style={styles.screen}>
        <TopBar title={tMain('profile.favorites.title')} onBack={() => setView('main')} textAlign={textAlign} rowDirection={rowDirection} />
        <ScrollView showsVerticalScrollIndicator={false} style={styles.subScroll}>
          {favorites.length ? favorites.map((fav) => {
            const cover = fav.type === 'poi' || fav.type === 'destination' ? getVerifiedPoiCoverImage(fav.id) : null;
            return (
              <View key={`${fav.type}:${fav.id}`} style={[styles.favRow, { flexDirection: rowDirection }]}>
                <Pressable
                  onPress={() => openFavoriteItem(fav)}
                  style={{ flex: 1, flexDirection: rowDirection, alignItems: 'center', gap: 12 }}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${fav.title}`}
                >
                  {cover ? (
                    <Image source={cover.source} style={styles.favThumb} />
                  ) : (
                    <View style={styles.favIconPlaceholder}>
                      <Ionicons name="heart" size={20} color="#f1c575" />
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.favTitle, { textAlign }]}>{fav.title}</Text>
                    <Text style={[styles.favType, { textAlign }]}>{fav.type.toUpperCase()}</Text>
                  </View>
                  <Ionicons name={rowDirection === 'row-reverse' ? 'chevron-back' : 'chevron-forward'} size={16} color="rgba(255,255,255,0.45)" />
                </Pressable>
                <Pressable
                  onPress={() => void handleRemoveFavorite(fav)}
                  style={styles.removeBtn}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${fav.title}`}
                >
                  <Ionicons name="trash-outline" size={18} color="#ff7b7b" />
                </Pressable>
              </View>
            );
          }) : <EmptyState icon="heart-outline" title={tMain('profile.favorites.emptyTitle')} text={tMain('profile.favorites.emptyText')} textAlign={textAlign} />}
        </ScrollView>
      </View>
    );
  }

  const isFr = language === 'fr';
  const conciergeRemaining = Math.max(0, FREE_TIER_DAILY_LIMIT - conciergeUsed);
  const itineraryRemaining = Math.max(0, FREE_TIER_DAILY_LIMIT - itineraryUsed);

  const renderMembershipCard = () => (
    <View style={styles.membershipCard}>
      <View style={[styles.membershipHeader, { flexDirection: rowDirection }]}>
        <View style={styles.membershipIconWrap}>
          <Ionicons name="ribbon-outline" size={20} color="#f1c575" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.membershipKicker, { textAlign }]}>
            {isFr ? 'ABONNEMENT' : 'MEMBERSHIP'}
          </Text>
          <Text style={[styles.membershipPlan, { textAlign }]}>
            {subStatus === 'royal' ? 'Ceylon Royal' : 'Free Explorer'}
          </Text>
        </View>
        <View style={[styles.membershipStatusPill, subStatus === 'royal' && styles.membershipStatusPillRoyal]}>
          <Text style={[styles.membershipStatusText, subStatus === 'royal' && styles.membershipStatusTextRoyal]}>
            {subStatus === 'royal' ? (isFr ? 'ACTIF' : 'ACTIVE') : (isFr ? 'GRATUIT' : 'FREE')}
          </Text>
        </View>
      </View>

      {subStatus === 'free' ? (
        <>
          <View style={styles.usageGrid}>
            <View style={styles.usageItem}>
              <Text style={styles.usageValue}>{conciergeRemaining}/{FREE_TIER_DAILY_LIMIT}</Text>
              <Text style={styles.usageLabel}>{isFr ? 'Concierge IA / jour' : 'AI Concierge left today'}</Text>
            </View>
            <View style={styles.usageItem}>
              <Text style={styles.usageValue}>{itineraryRemaining}/{FREE_TIER_DAILY_LIMIT}</Text>
              <Text style={styles.usageLabel}>{isFr ? 'Itinéraires IA / jour' : 'AI Itineraries left today'}</Text>
            </View>
          </View>
          <View style={styles.membershipActions}>
            <Pressable onPress={() => setShowPaywall(true)} style={styles.membershipPrimaryBtn} accessibilityRole="button">
              <Ionicons name="sparkles" size={15} color="#00120f" />
              <Text style={styles.membershipPrimaryText}>
                {isFr ? 'Passer à Ceylon Royal' : 'Compare plans & upgrade'}
              </Text>
            </Pressable>
          </View>
        </>
      ) : (
        <>
          <Text style={[styles.membershipMetaText, { textAlign }]}>
            {subDetails?.expiresAt
              ? `${subDetails.willRenew === false ? (isFr ? 'Expire le ' : 'Expires on ') : (isFr ? 'Renouvellement le ' : 'Renews on ')}${new Date(subDetails.expiresAt).toLocaleDateString()}`
              : (isFr ? 'Accès Royal actif sur votre compte.' : 'Active Ceylon Royal access on your account.')}
          </Text>
          <View style={styles.membershipActions}>
            <Pressable onPress={handleManageSubscription} style={styles.membershipPrimaryBtn} accessibilityRole="button">
              <Ionicons name="open-outline" size={15} color="#00120f" />
              <Text style={styles.membershipPrimaryText}>
                {isFr ? 'Gérer l’abonnement' : 'Manage Subscription'}
              </Text>
            </Pressable>
            <Pressable onPress={() => void handleRestoreMembership()} disabled={restoreBusy} style={styles.membershipSecondaryBtn} accessibilityRole="button">
              <Text style={styles.membershipSecondaryText}>
                {restoreBusy ? (isFr ? 'Vérification...' : 'Checking...') : (isFr ? 'Restaurer les achats' : 'Restore Purchases')}
              </Text>
            </Pressable>
          </View>
        </>
      )}
      {restoreNotice ? <Text style={[styles.membershipNotice, { textAlign }]}>{restoreNotice}</Text> : null}
    </View>
  );

  if (view === 'payments') {
    return (
      <View style={styles.screen}>
        <TopBar title={isFr ? 'Abonnement' : 'Membership'} onBack={() => setView('main')} textAlign={textAlign} rowDirection={rowDirection} />
        <ScrollView style={styles.subScroll} showsVerticalScrollIndicator={false}>
          {renderMembershipCard()}
        </ScrollView>
      </View>
    );
  }

  if (view === 'notifications') {
    return <View style={styles.screen}><TopBar title={tMain('profile.notifications.title')} onBack={() => setView('main')} textAlign={textAlign} rowDirection={rowDirection} /><ScrollView style={styles.subScroll}><Notification title={tMain('profile.notifications.item1Title')} desc={tMain('profile.notifications.item1Desc')} rowDirection={rowDirection} textAlign={textAlign} /><Notification title={tMain('profile.notifications.item2Title')} desc={tMain('profile.notifications.item2Desc')} rowDirection={rowDirection} textAlign={textAlign} /></ScrollView></View>;
  }

  if (view === 'settings') {
    return (
      <View style={styles.screen}>
        <TopBar title={tMain('profile.settings.title')} onBack={() => setView('main')} textAlign={textAlign} rowDirection={rowDirection} />
        <ScrollView showsVerticalScrollIndicator={false} style={styles.subScroll}>
          <Text style={[styles.fieldLabel, { textAlign }]}>{tMain('profile.settings.profileName')}</Text><TextInput value={editName} onChangeText={setEditName} style={[styles.inputField, { textAlign }]} placeholder={tMain('profile.settings.namePlaceholder')} placeholderTextColor="rgba(255,255,255,0.4)" />
          <Text style={[styles.fieldLabel, { textAlign }]}>{tMain('profile.settings.email')}</Text><TextInput value={editContact} onChangeText={setEditContact} style={[styles.inputField, { textAlign }]} placeholder={tMain('profile.settings.emailPlaceholder')} placeholderTextColor="rgba(255,255,255,0.4)" />
          <Text style={[styles.fieldLabel, { textAlign }]}>{tMain('profile.settings.subscription')}</Text>
          {renderMembershipCard()}
          <Text style={[styles.fieldLabel, { textAlign }]}>{tMain('profile.settings.switchLanguage')}</Text>
          <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={false} style={styles.langList} contentContainerStyle={styles.langListContent}>
            {PROFILE_LANGUAGES.map((lang) => {
              const active = language === lang.code;
              return (
                <Pressable
                  key={lang.code}
                  onPress={() => void changeLanguage(lang.code)}
                  style={[styles.langOption, { flexDirection: rowDirection }, active && styles.langOptionActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={lang.englishName}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.langNative, { textAlign }, active && styles.langNativeActive]}>{lang.nativeName}</Text>
                    {lang.nativeName !== lang.englishName && <Text style={[styles.langEnglish, { textAlign }]}>{lang.englishName}</Text>}
                  </View>
                  <Text style={[styles.langCode, active && styles.langCodeActive]}>{lang.code.toUpperCase()}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <Text style={[styles.fieldLabel, { textAlign }]}>{tMain('profile.settings.legal')}</Text>
          <Pressable onPress={() => void Linking.openURL(`${LEGAL_BASE_URL}/privacy.html`)} style={[styles.langOption, { flexDirection: rowDirection }]}>
            <View style={{ flex: 1 }}><Text style={[styles.langNative, { textAlign }]}>{tMain('profile.settings.privacyPolicy')}</Text></View>
            <Ionicons name={rowDirection === 'row-reverse' ? 'chevron-back' : 'chevron-forward'} size={16} color="rgba(255,255,255,0.4)" />
          </Pressable>
          <Pressable onPress={() => void Linking.openURL(`${LEGAL_BASE_URL}/terms.html`)} style={[styles.langOption, { flexDirection: rowDirection, marginTop: 8 }]}>
            <View style={{ flex: 1 }}><Text style={[styles.langNative, { textAlign }]}>{tMain('profile.settings.termsOfService')}</Text></View>
            <Ionicons name={rowDirection === 'row-reverse' ? 'chevron-back' : 'chevron-forward'} size={16} color="rgba(255,255,255,0.4)" />
          </Pressable>
          <Pressable disabled={saveBusy} onPress={handleSaveSettings} style={[styles.saveBtn, { marginTop: 15, opacity: saveBusy ? 0.65 : 1 }]} accessibilityRole="button">
            <Text style={styles.saveBtnText}>
              {saveBusy
                ? (language === 'fr' ? 'Enregistrement...' : 'Saving...')
                : saveError
                  ? (language === 'fr' ? 'Réessayer l’enregistrement' : 'Retry Save')
                  : tMain('profile.settings.saveChanges')}
            </Text>
          </Pressable>
          {saveError ? <Text style={[styles.googleErrorText, { textAlign }]}>{saveError}</Text> : null}
          {user ? (
            <>
              <Pressable onPress={handleLogout} style={[styles.logoutBtn, { flexDirection: rowDirection }]}><Ionicons name="log-out-outline" size={18} color="#ff7b7b" /><Text style={styles.logoutBtnText}>{tMain('profile.settings.logout')}</Text></Pressable>
              <Pressable disabled={deleteBusy} onPress={handleDeleteAccount} style={[styles.logoutBtn, { flexDirection: rowDirection, marginTop: 10, opacity: deleteBusy ? 0.6 : 1 }]}>
                <Ionicons name="trash-outline" size={18} color="#ff7b7b" />
                <Text style={styles.logoutBtnText}>
                  {deleteBusy
                    ? (language === 'fr' ? 'Suppression...' : 'Deleting account...')
                    : (language === 'fr' ? 'Supprimer mon compte' : 'Delete Account')}
                </Text>
              </Pressable>
              {deleteError ? <Text style={styles.googleErrorText}>{deleteError}</Text> : null}
            </>
          ) : null}
        </ScrollView>
      </View>
    );
  }

  if (view === 'help') {
    return (
      <View style={styles.screen}>
        <TopBar title={tMain('profile.menu.help')} onBack={() => setView('main')} textAlign={textAlign} rowDirection={rowDirection} />
        <ScrollView style={styles.subScroll}>
          <Text style={[styles.helpTitle, { textAlign }]}>{tMain('profile.help.title')}</Text>
          <Text style={[styles.helpText, { textAlign }]}>{tMain('profile.help.text')}</Text>
          <Text style={[styles.fieldLabel, { textAlign }]} selectable>
            {language === 'fr' ? `E-mail support : ${supportEmail}` : `Support email: ${supportEmail}`}
          </Text>
          <TextInput
            value={supportMsg}
            onChangeText={(next) => {
              setSupportMsg(next);
              if (supportStatus !== 'idle') setSupportStatus('idle');
              if (supportError) setSupportError(null);
            }}
            placeholder={tMain('profile.help.placeholder')}
            placeholderTextColor="rgba(255,255,255,0.4)"
            multiline
            style={[styles.inputField, { height: 110, paddingTop: 12, textAlignVertical: 'top', textAlign }]}
          />
          <Pressable onPress={() => void handleOpenSupportEmail()} style={styles.saveBtn} accessibilityRole="button">
            <Text style={styles.saveBtnText}>{tMain('profile.help.prepare')}</Text>
          </Pressable>
          <Pressable
            onPress={() => void handleCopySupportMessage()}
            style={[styles.membershipSecondaryBtn, { marginTop: 10 }]}
            accessibilityRole="button"
          >
            <Text style={styles.membershipSecondaryText}>
              {language === 'fr' ? 'Copier / Partager le message & l’e-mail' : 'Copy / Share Message & Support Email'}
            </Text>
          </Pressable>
          {supportStatus === 'draft_opened' ? (
            <Text style={[styles.successText, { textAlign }]}>{tMain('profile.help.success')}</Text>
          ) : null}
          {supportStatus === 'copied' ? (
            <Text style={[styles.successText, { textAlign }]}>
              {language === 'fr'
                ? `Message prêt à envoyer à ${supportEmail}.`
                : `Message ready to send to ${supportEmail}.`}
            </Text>
          ) : null}
          {supportError ? <Text style={[styles.googleErrorText, { textAlign }]}>{supportError}</Text> : null}
        </ScrollView>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.screen}>
        <MobileSkeletonProfile />
      </View>
    );
  }

  const menuItems = [
    { label: tMain('profile.menu.myTrips'), icon: 'map', action: () => setView('trips') },
    { label: tMain('profile.menu.favorites'), icon: 'heart', action: () => setView('favorites') },
    { label: tMain('profile.menu.notifications'), icon: 'notifications', action: () => setView('notifications') },
    { label: tMain('profile.menu.settings'), icon: 'settings', action: () => setView('settings') },
    { label: tMain('profile.menu.help'), icon: 'help-circle', action: () => setView('help') },
  ] as const;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { flexDirection: rowDirection }]}><RoyalAvatar name={user?.name || tMain('profile.guestName')} size={60} /><View style={{ flex: 1 }}><Text style={[styles.name, { textAlign }]}>{user?.name || tMain('profile.guestName')}</Text><Text style={[styles.member, { textAlign }]}>{user?.contact ? user.contact : (subStatus === 'royal' ? tMain('profile.royalMember') : tMain('profile.freeMember'))}</Text></View><Pressable onPress={() => setView('settings')} hitSlop={12} accessibilityRole="button" accessibilityLabel={tMain('profile.menu.settings')}><Ionicons name="settings-outline" size={22} color="#fff" /></Pressable></View>
      {hasMobileFirebaseConfig() && (!user || !user.contact) ? (
        <View style={styles.googleCard}>
          <Pressable onPress={() => setAuthOpen((v) => !v)} style={styles.membershipSecondaryBtn} accessibilityRole="button">
            <Text style={styles.membershipSecondaryText}>
              {authOpen
                ? (isFr ? 'Fermer la connexion' : 'Close Sign-In')
                : (isFr ? 'Se connecter / Créer un compte' : 'Sign In / Create Account')}
            </Text>
          </Pressable>
          {authOpen ? (
            <View style={{ gap: 8, marginTop: 6 }}>
              <TextInput
                value={authEmail}
                onChangeText={setAuthEmail}
                placeholder={isFr ? 'Adresse e-mail' : 'Email address'}
                placeholderTextColor="rgba(255,255,255,0.45)"
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.inputField}
              />
              <TextInput
                value={authPassword}
                onChangeText={setAuthPassword}
                placeholder={isFr ? 'Mot de passe (6+ car.)' : 'Password (6+ chars)'}
                placeholderTextColor="rgba(255,255,255,0.45)"
                secureTextEntry
                autoCapitalize="none"
                style={styles.inputField}
              />
              {authError ? <Text style={styles.googleErrorText}>{authError}</Text> : null}
              {authNotice ? <Text style={styles.successText}>{authNotice}</Text> : null}
              <Pressable disabled={authBusy} onPress={() => void handleEmailAuth('signin')} style={styles.membershipPrimaryBtn} accessibilityRole="button">
                <Text style={styles.membershipPrimaryText}>{authBusy ? (isFr ? 'Connexion...' : 'Please wait...') : (isFr ? 'Se connecter' : 'Sign In')}</Text>
              </Pressable>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable disabled={authBusy} onPress={() => void handleEmailAuth('signup')} style={[styles.membershipSecondaryBtn, { flex: 1 }]} accessibilityRole="button">
                  <Text style={styles.membershipSecondaryText}>{isFr ? 'Créer' : 'Create Account'}</Text>
                </Pressable>
                <Pressable disabled={authBusy} onPress={() => void handleEmailAuth('reset')} style={[styles.membershipSecondaryBtn, { flex: 1 }]} accessibilityRole="button">
                  <Text style={styles.membershipSecondaryText}>{isFr ? 'Mot de passe ?' : 'Reset Password'}</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
          {social.showAppleButton ? (
            <AppleSignInButton
              cornerRadius={14}
              height={48}
              disabled={social.appleBusy || social.googleBusy || authBusy}
              onPress={() => void social.signInWithApple()}
            />
          ) : null}
          {social.showGoogleButton ? (
            <Pressable
              disabled={social.googleBusy || social.appleBusy || authBusy}
              onPress={() => void social.signInWithGoogle()}
              style={[styles.googleBtn, (social.googleBusy || social.appleBusy) && { opacity: 0.6 }]}
              accessibilityRole="button"
            >
              <Ionicons name="logo-google" size={18} color="#071512" />
              <Text style={styles.googleBtnText}>{social.googleBusy ? getExtraCopy(language).signingInGoogle : getExtraCopy(language).continueWithGoogle}</Text>
            </Pressable>
          ) : null}
          {social.socialError ? <Text style={styles.googleErrorText}>{social.socialError}</Text> : null}
        </View>
      ) : null}
      <View style={styles.stats}><Stat value={String(plans.length)} label={tMain('profile.stat.trips')} onPress={() => setScreen('mytrip')} textAlign={textAlign} /><Stat value={String(favorites.length)} label={tMain('profile.stat.favorites')} onPress={() => setView('favorites')} textAlign={textAlign} /><Stat value={String(savedTrips.length)} label={language==='fr'?'Itinéraires IA':'AI itineraries'} onPress={() => setView('trips')} textAlign={textAlign} /></View>
      {planPreview}
      {renderMembershipCard()}
      <Text style={[styles.sectionTitle, { textAlign }]}>{tMain('profile.conciergeNotes')}</Text>
      <View style={styles.bookingList}>{bookings.length ? bookings.slice(0, 3).map((booking) => <View key={booking.id} style={[styles.bookingRow, { flexDirection: rowDirection }]}><View style={{ flex: 1 }}><Text style={[styles.bookingTitle, { textAlign }]}>{booking.itemTitle}</Text><Text style={[styles.bookingMeta, { textAlign }]}>{booking.date} · {booking.travelers}</Text></View><Text style={styles.pending}>{tMain('profile.notes.saved')}</Text></View>) : <EmptyState icon="sparkles-outline" title={tMain('profile.notes.emptyTitle')} text={tMain('profile.notes.emptyText')} textAlign={textAlign} />}</View>
      <View style={styles.menuBox}>{menuItems.map((item, index) => <Pressable key={item.label} onPress={item.action} style={[styles.menuRow, { flexDirection: rowDirection }, index === menuItems.length - 1 && { borderBottomWidth: 0 }]}><Ionicons name={item.icon as any} size={18} color="#f1c575" style={rowDirection === 'row-reverse' ? { marginLeft: 10 } : { marginRight: 10 }} /><Text style={[styles.menuText, { textAlign }]}>{item.label}</Text><Ionicons name={rowDirection === 'row-reverse' ? 'chevron-back' : 'chevron-forward'} size={18} color="rgba(255,255,255,0.55)" /></Pressable>)}</View>
    </View>
  );
}

function Stat({ value, label, onPress, textAlign }: { value: string; label: string; onPress: () => void; textAlign: 'left' | 'right' }) { return <Pressable onPress={onPress} style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={[styles.statLabel, { textAlign }]}>{label}</Text></Pressable>; }
function TopBar({ title, onBack, textAlign, rowDirection }: { title: string; onBack: () => void; textAlign: 'left' | 'right'; rowDirection: 'row' | 'row-reverse' }) { return <View style={[styles.topBar, { flexDirection: rowDirection }]}><Pressable onPress={onBack} style={styles.backBtn} accessibilityRole="button" accessibilityLabel="Back"><Ionicons name={rowDirection === 'row-reverse' ? 'chevron-forward' : 'chevron-back'} size={22} color="#fff" /></Pressable><Text style={styles.topTitle}>{title}</Text><View style={{ width: 44 }} /></View>; }
function EmptyState({ icon, title, text, textAlign }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string; textAlign: 'left' | 'right' }) { return <View style={styles.emptyBox}><Ionicons name={icon} size={32} color="#f1c575" style={{ alignSelf: 'center', marginBottom: 10 }} /><Text style={[styles.emptyTitle, { textAlign }]}>{title}</Text><Text style={[styles.emptyText, { textAlign }]}>{text}</Text></View>; }
function Notification({ title, desc, rowDirection, textAlign }: { title: string; desc: string; rowDirection: 'row' | 'row-reverse'; textAlign: 'left' | 'right' }) { return <View style={[styles.notifCard, { flexDirection: rowDirection }]}><Ionicons name="sparkles" size={20} color="#f1c575" /><View style={{ flex: 1 }}><Text style={[styles.notifTitle, { textAlign }]}>{title}</Text><Text style={[styles.notifDesc, { textAlign }]}>{desc}</Text></View></View>; }
function MetaBox({ label, value, textAlign }: { label: string; value: string; textAlign: 'left' | 'right' }) { return <View style={styles.metaBox}><Text style={[styles.metaBoxLabel, { textAlign }]}>{label}</Text><Text style={[styles.metaBoxValue, { textAlign }]}>{value}</Text></View>; }
function TripRow({ trip, onPress, tMain, textAlign }: { trip: SavedItinerary; onPress: () => void; tMain: (key: MainAppTranslationKey) => string; textAlign: 'left' | 'right' }) { return <Pressable onPress={onPress} style={styles.tripRow}><View style={styles.tripIcon}><Ionicons name="map" size={22} color="#f1c575" /></View><View style={{ flex: 1 }}><Text style={[styles.tripTitle, { textAlign }]}>{trip.title || tMain('profile.tripRow.defaultTitle')}</Text><Text style={[styles.tripMeta, { textAlign }]}>{trip.style} · {trip.days?.length || 1} days · {new Date(trip.createdAt).toLocaleDateString()}</Text><Text numberOfLines={2} style={[styles.tripSummary, { textAlign }]}>{trip.summary || tMain('profile.tripRow.defaultSummary')}</Text></View><Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.55)" /></Pressable>; }
function TripDay({ index, day, tMain, textAlign }: { index: number; day: any; tMain: (key: MainAppTranslationKey) => string; textAlign: 'left' | 'right' }) { return <View style={styles.tripDay}><Text style={[styles.tripDayKicker, { textAlign }]}>DAY {String(day.day || index + 1).padStart(2, '0')}</Text><Text style={[styles.tripDayTitle, { textAlign }]}>{day.title || tMain('profile.tripDay.curated')}</Text>{day.morning ? <Text style={[styles.tripDayText, { textAlign }]}>{tMain('profile.tripDay.morning')}: {day.morning}</Text> : null}{day.afternoon ? <Text style={[styles.tripDayText, { textAlign }]}>{tMain('profile.tripDay.afternoon')}: {day.afternoon}</Text> : null}{day.evening ? <Text style={[styles.tripDayText, { textAlign }]}>{tMain('profile.tripDay.evening')}: {day.evening}</Text> : null}{day.hotelSuggestion ? <Text style={[styles.tripDayGold, { textAlign }]}>{tMain('profile.tripDay.hotel')}: {day.hotelSuggestion}</Text> : null}{day.chauffeurNote ? <Text style={[styles.tripDayGold, { textAlign }]}>{tMain('profile.tripDay.chauffeur')}: {day.chauffeurNote}</Text> : null}</View>; }

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 2, paddingTop: 10, paddingBottom: 14 }, header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 4 }, avatar: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: '#f1c575' }, name: { color: '#fff', fontSize: 21, fontFamily: royalFonts.uiBold }, member: { color: '#f1c575', marginTop: 3, fontSize: 12 }, stats: { flexDirection: 'row', paddingVertical: 16, marginVertical: 16, borderRadius: 18, backgroundColor:'#102f29' }, stat: { flex:1, minHeight:44, alignItems: 'center' }, statValue: { color: '#f1c575', fontSize: 20, fontFamily: royalFonts.uiBold }, statLabel: { color: '#c8d9d2', fontSize: 12, marginTop: 4 }, sectionTitle: { color: '#fff', fontSize: 18, fontFamily: royalFonts.uiBlack, marginBottom: 12 }, subScroll: { flex: 1 }, topBar: { minHeight: 48, gap:8, flexDirection: 'row', alignItems: 'center', marginBottom: 20 }, backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.10)', alignItems: 'center', justifyContent: 'center' }, topTitle: { color: '#fff', flex: 1, textAlign: 'center', fontSize: 20, fontFamily: royalFonts.uiBold }, kicker: { color: '#f1c575', fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 2 }, myTripsPreview: { borderRadius: 20, borderWidth: 1, borderColor:'#33564c', backgroundColor:'#10352b', padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 18 }, previewTitle: { color: '#fff', fontSize: 16, fontFamily: royalFonts.uiBold, marginTop: 6 }, previewText: { color: 'rgba(255,255,255,0.62)', fontSize: 12, lineHeight: 18, marginTop: 6 }, tripsHero: { borderRadius: 24, borderWidth: 1, borderColor: 'rgba(244,183,68,0.26)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 18, marginBottom: 14 }, tripsHeroTitle: { color: '#fff', fontSize: 22, fontFamily: royalFonts.uiBlack, marginTop: 7 }, tripsHeroText: { color: 'rgba(255,255,255,0.62)', fontSize: 13, lineHeight: 20, marginTop: 7 }, tripRow: { borderRadius: 20, borderWidth: 1, borderColor: 'rgba(244,183,68,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }, tripIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(244,183,68,0.10)', alignItems: 'center', justifyContent: 'center' }, tripTitle: { color: '#fff', fontSize: 15, fontFamily: royalFonts.uiBlack }, tripMeta: { color: '#f1c575', fontSize: 11, fontFamily: royalFonts.uiExtraBold, marginTop: 4 }, tripSummary: { color: 'rgba(255,255,255,0.58)', fontSize: 12, lineHeight: 17, marginTop: 5 }, tripDetailHero: { borderRadius: 26, padding: 18, marginBottom: 20, borderWidth: 1, borderColor: '#e4b94e' }, tripDetailKicker: { color: '#8a5b10', fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 2 }, tripDetailTitle: { color: '#120d05', fontSize: 24, fontFamily: royalFonts.uiBlack, marginTop: 8 }, tripDetailText: { color: '#2d1f0b', fontSize: 13, lineHeight: 20, fontFamily: royalFonts.uiExtraBold, marginTop: 7 }, tripMetaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 15 }, metaBox: { flexGrow: 1, borderRadius: 15, backgroundColor: 'rgba(18,13,5,0.10)', padding: 10 }, metaBoxLabel: { color: '#7a5316', fontSize: 9, fontFamily: royalFonts.uiBlack, textTransform: 'uppercase' }, metaBoxValue: { color: '#120d05', fontSize: 12, fontFamily: royalFonts.uiBlack, marginTop: 3 }, tripDay: { borderRadius: 20, borderWidth: 1, borderColor: 'rgba(244,183,68,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 15, marginBottom: 12 }, tripDayKicker: { color: '#f1c575', fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 2 }, tripDayTitle: { color: '#fff', fontSize: 17, fontFamily: royalFonts.uiBlack, marginTop: 6 }, tripDayText: { color: 'rgba(255,255,255,0.72)', fontSize: 12, lineHeight: 18, marginTop: 8, fontFamily: royalFonts.uiBold }, tripDayGold: { color: '#ffd275', fontSize: 12, lineHeight: 18, marginTop: 8, fontFamily: royalFonts.uiBlack }, tripActions: { gap: 10, marginBottom: 40 }, goldAction: { height: 52, borderRadius: 16, backgroundColor: '#f1c575', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, goldActionText: { color: '#071512', fontFamily: royalFonts.uiBlack }, deleteAction: { height: 52, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,123,123,0.30)', backgroundColor: 'rgba(255,123,123,0.08)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, deleteActionText: { color: '#ff8a8a', fontFamily: royalFonts.uiBlack }, bookingList: { gap: 10, marginBottom: 18 }, bookingRow: { borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.055)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', padding: 13, flexDirection: 'row', alignItems: 'center', gap: 10 }, bookingTitle: { color: '#fff', fontFamily: royalFonts.uiBlack }, bookingMeta: { color: 'rgba(255,255,255,0.58)', fontSize: 11, marginTop: 4 }, pending: { color: '#071512', backgroundColor: '#f1c575', borderRadius: 999, overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 6, fontSize: 11, fontFamily: royalFonts.uiBlack }, emptyBox: { borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.055)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', padding: 15, marginBottom: 12 }, emptyTitle: { color: '#fff', fontFamily: royalFonts.uiBlack, textAlign: 'center' }, emptyText: { color: 'rgba(255,255,255,0.58)', fontSize: 12, lineHeight: 18, marginTop: 6, textAlign: 'center' }, menuBox: { borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(255,255,255,0.055)', marginTop: 15 }, menuRow: { minHeight: 49, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' }, menuText: { color: '#fff', flex: 1, fontSize: 14, fontFamily: royalFonts.uiExtraBold }, upgradeCard: { borderRadius: 16, overflow: 'hidden', marginBottom: 20 }, upgradeCardGradient: { padding: 14 }, upgradeCardContent: { flexDirection: 'row', alignItems: 'center', gap: 12 }, upgradeCardTitle: { color: '#00120f', fontFamily: royalFonts.uiBlack, fontSize: 15 }, upgradeCardText: { color: 'rgba(0,18,15,0.7)', fontSize: 11, fontFamily: royalFonts.uiBold, marginTop: 3 }, favRow: { borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.055)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', padding: 13, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 }, favThumb: { width: 52, height: 52, borderRadius: 14 }, favIconPlaceholder: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(244,183,68,0.10)' }, favTitle: { color: '#fff', fontFamily: royalFonts.uiBlack }, favType: { color: '#f1c575', fontSize: 10, fontFamily: royalFonts.uiBlack, marginTop: 4 }, removeBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,123,123,0.08)' }, fieldLabel: { color: 'rgba(255,255,255,0.65)', fontSize: 11, fontFamily: royalFonts.uiBlack, letterSpacing: 1.5, marginTop: 15, marginBottom: 8 }, inputField: { minHeight: 50, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.055)', color: '#fff', paddingHorizontal: 15, fontSize: 13, marginBottom: 5 }, tierToggle: { flexDirection: 'row', gap: 10, marginTop: 5 }, tierBtn: { flex: 1, height: 45, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.055)', alignItems: 'center', justifyContent: 'center' }, tierBtnActive: { borderColor: '#f1c575', backgroundColor: 'rgba(244,183,68,0.15)' }, tierBtnText: { color: 'rgba(255,255,255,0.65)', fontSize: 13, fontFamily: royalFonts.uiExtraBold }, tierBtnTextActive: { color: '#f1c575', fontFamily: royalFonts.uiBlack }, langRow: { flexDirection: 'row', gap: 8, marginTop: 5 }, langList: { maxHeight: 320, marginTop: 5 }, langListContent: { gap: 8, paddingBottom: 8 }, langOption: { minHeight: 52, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.055)', paddingHorizontal: 14, paddingVertical: 10, alignItems: 'center' }, langOptionActive: { borderColor: '#f1c575', backgroundColor: 'rgba(244,183,68,0.15)' }, langNative: { color: '#fff', fontSize: 15, fontFamily: royalFonts.uiBlack }, langNativeActive: { color: '#f1c575' }, langEnglish: { color: 'rgba(255,255,255,0.55)', fontSize: 11, marginTop: 2, fontFamily: royalFonts.uiBold }, langCode: { color: 'rgba(255,255,255,0.45)', fontSize: 11, fontFamily: royalFonts.uiBlack }, langCodeActive: { color: '#f1c575' }, langBtn: { flex: 1, height: 45, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.055)', alignItems: 'center', justifyContent: 'center' }, langBtnActive: { borderColor: '#f1c575', backgroundColor: 'rgba(244,183,68,0.15)' }, langText: { color: '#fff', fontSize: 12, fontFamily: royalFonts.uiBlack }, langTextActive: { color: '#f1c575' }, saveBtn: { height: 52, borderRadius: 14, backgroundColor: '#f1c575', alignItems: 'center', justifyContent: 'center', marginTop: 30 }, saveBtnText: { color: '#071512', fontFamily: royalFonts.uiBlack, fontSize: 15 }, logoutBtn: { height: 52, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,123,123,0.3)', backgroundColor: 'rgba(255,123,123,0.08)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, marginTop: 15, marginBottom: 50 }, logoutBtnText: { color: '#ff7b7b', fontSize: 13, fontFamily: royalFonts.uiBlack }, royalCard: { width: '100%', height: 210, borderRadius: 20, padding: 22, justifyContent: 'space-between', marginBottom: 25 }, cardBrand: { color: '#00120f', fontFamily: royalFonts.uiBlack, letterSpacing: 2, fontSize: 15 }, cardTier: { color: 'rgba(0,18,15,0.6)', fontFamily: royalFonts.uiExtraBold, fontSize: 11 }, cardNumber: { color: '#00120f', fontSize: 20, fontFamily: royalFonts.uiExtraBold, letterSpacing: 3, alignSelf: 'center', marginVertical: 10 }, cardValue: { color: '#00120f', fontSize: 13, fontFamily: royalFonts.uiBlack, marginTop: 3 }, helpTitle: { color: '#fff', fontSize: 19, fontFamily: royalFonts.uiBlack, marginBottom: 8 }, helpText: { color: 'rgba(255,255,255,0.65)', fontSize: 13, lineHeight: 20, marginBottom: 18 }, successText: { color: '#10b981', fontSize: 12, fontFamily: royalFonts.uiExtraBold, marginTop: 20 }, notifCard: { borderRadius: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', backgroundColor: 'rgba(255,255,255,0.04)', padding: 13, flexDirection: 'row', gap: 12, marginBottom: 10 }, notifTitle: { color: '#fff', fontSize: 14, fontFamily: royalFonts.uiBlack }, notifDesc: { color: 'rgba(255,255,255,0.62)', fontSize: 12, marginTop: 4, lineHeight: 18 },
  googleCard: { marginTop: 14, gap: 6 },
  googleBtn: { height: 48, borderRadius: 14, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  googleBtnText: { color: '#071512', fontSize: 14, fontFamily: royalFonts.uiBlack },
  googleErrorText: { color: '#ff8a8a', fontSize: 11, fontFamily: royalFonts.uiBold, textAlign: 'center' },
  membershipCard: { borderRadius: 20, borderWidth: 1, borderColor: 'rgba(244,183,68,0.28)', backgroundColor: 'rgba(16,40,34,0.86)', padding: 16, gap: 12, marginBottom: 18 },
  membershipHeader: { alignItems: 'center', gap: 12 },
  membershipIconWrap: { width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(244,183,68,0.14)', borderWidth: 1, borderColor: 'rgba(244,183,68,0.32)', alignItems: 'center', justifyContent: 'center' },
  membershipKicker: { color: '#CFA958', fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 1.5 },
  membershipPlan: { color: '#FFFFFF', fontSize: 18, fontFamily: royalFonts.display, marginTop: 2 },
  membershipStatusPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  membershipStatusPillRoyal: { backgroundColor: '#f1c575', borderColor: '#f1c575' },
  membershipStatusText: { color: 'rgba(255,255,255,0.8)', fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 0.8 },
  membershipStatusTextRoyal: { color: '#00120f' },
  usageGrid: { flexDirection: 'row', gap: 10 },
  usageItem: { flex: 1, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(0,18,15,0.45)', padding: 11, alignItems: 'center' },
  usageValue: { color: '#f1c575', fontSize: 17, fontFamily: royalFonts.uiBlack },
  usageLabel: { color: 'rgba(255,255,255,0.68)', fontSize: 10.5, fontFamily: royalFonts.uiSemiBold, marginTop: 3, textAlign: 'center' },
  membershipMetaText: { color: 'rgba(255,255,255,0.75)', fontSize: 12.5, lineHeight: 18, fontFamily: royalFonts.ui },
  membershipActions: { gap: 8 },
  membershipPrimaryBtn: { minHeight: 46, borderRadius: 14, backgroundColor: '#f1c575', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 14 },
  membershipPrimaryText: { color: '#00120f', fontSize: 13.5, fontFamily: royalFonts.uiBlack },
  membershipSecondaryBtn: { minHeight: 42, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(244,183,68,0.34)', backgroundColor: 'rgba(244,183,68,0.08)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  membershipSecondaryText: { color: '#f1c575', fontSize: 12.5, fontFamily: royalFonts.uiBold },
  membershipNotice: { color: '#ffd275', fontSize: 11.5, lineHeight: 16, fontFamily: royalFonts.uiSemiBold },
});
