import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { loadMobileUser } from '../AuthStorage';
import { saveBookingRequest } from '../BookingStorage';
import { buildMobileWhatsAppUrl, loadMobileBookingSettings, type MobileBookingSettings } from '../mobileBookingSettings';
import { createTourismBookingInquiry } from '../tourismApi';
import { RoyalButton } from './RoyalButton';
import { royalFonts } from '../theme/royalFonts';
import { royalTheme } from '../theme/royalTheme';
import { useAppSession } from '../navigation/AppSessionContext';

type RoyalInquirySheetProps = {
  visible: boolean;
  title: string;
  summary: string;
  itemId?: string;
  category?: 'destination' | 'hotel' | 'package' | 'vehicle' | 'itinerary';
  onClose: () => void;
};

export function RoyalInquirySheet({
  visible,
  title,
  summary,
  itemId = 'inquiry-sheet',
  category = 'package',
  onClose,
}: RoyalInquirySheetProps) {
  const { language } = useAppSession();
  const isFr = language === 'fr';
  const [settings, setSettings] = useState<MobileBookingSettings | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverConfirmed, setServerConfirmed] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setSavedMessage(null);
    setErrorMessage(null);
    setServerConfirmed(false);
    setSubmitting(false);
    loadMobileBookingSettings().then(setSettings).catch(() => undefined);
  }, [visible]);

  const persistInquiry = async (source: string): Promise<boolean> => {
    if (submitting || serverConfirmed) return serverConfirmed;
    setSubmitting(true);
    setErrorMessage(null);
    try {
      const user = await loadMobileUser().catch(() => null);
      const serverResult = await createTourismBookingInquiry({
        customerName: user?.name || 'Guest Traveler',
        phone: user?.phone || '',
        message: summary,
        source,
        itemId,
        itemTitle: title,
        userId: user?.id || '',
        userEmail: user?.contact || '',
        authMode: user?.memberTier === 'Premium' ? 'firebase' : 'guest',
      });

      if (!serverResult) {
        setErrorMessage(
          isFr
            ? 'Impossible de confirmer la réception côté serveur. Réessayez ou contactez-nous directement par WhatsApp ou e-mail.'
            : 'Could not confirm receipt with our server. Please retry or contact us directly via WhatsApp or email.',
        );
        return false;
      }

      await saveBookingRequest({
        itemId,
        itemTitle: title,
        category,
        price: 'Quote on request',
        name: user?.name || 'Guest Traveler',
        date: 'Flexible',
        travelers: '2',
        phone: user?.phone || '',
        note: summary,
      }).catch(() => undefined);

      setServerConfirmed(true);
      setSavedMessage(
        isFr
          ? 'Demande confirmée par notre serveur et enregistrée dans vos réservations.'
          : 'Quote request confirmed by our Royal Concierge server and saved to your Bookings.',
      );
      return true;
    } finally {
      setSubmitting(false);
    }
  };

  const openWhatsApp = async () => {
    if (!serverConfirmed && !submitting) {
      await persistInquiry('inquiry-sheet-whatsapp');
    }
    const message = `Ceylon Royal Travels quote request\n${title}\n${summary}`;
    const url = buildMobileWhatsAppUrl(settings?.whatsappNumber || '94714938118', message);
    Linking.openURL(url).catch(() => undefined);
    onClose();
  };

  const openEmail = async () => {
    if (!serverConfirmed && !submitting) {
      await persistInquiry('inquiry-sheet-email');
    }
    const recipient = settings?.contactEmail || 'inquiry@disruptive.lk';
    const subject = encodeURIComponent(`Quote request: ${title}`);
    const body = encodeURIComponent(`${summary}\n\nPlease share a quote-ready Sri Lanka plan.`);
    Linking.openURL(`mailto:${recipient}?subject=${subject}&body=${body}`).catch(() => undefined);
    onClose();
  };

  const submitDirectQuote = async () => {
    if (submitting || serverConfirmed) return;
    await persistInquiry('inquiry-sheet-direct');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(event) => event.stopPropagation()}>
          <View style={styles.handle} />
          <Text style={styles.kicker}>{isFr ? 'DEVIS CONCIERGE ROYAL' : 'ROYAL CONCIERGE QUOTE'}</Text>
          <Text style={styles.title}>{isFr ? 'Demander un devis Royal' : 'Request Royal quote details'}</Text>
          <Text style={styles.text}>
            {isFr
              ? 'Envoyez cet itinéraire à notre équipe. Nous vérifierons les hôtels, la disponibilité du chauffeur privé et préparerons un devis sur mesure.'
              : 'Send this route to our concierge team. We will verify hotels, private chauffeur availability, and prepare a tailored quote.'}
          </Text>
          <View style={styles.summaryBox}>
            <Text style={styles.summaryTitle}>{title}</Text>
            <Text style={styles.summaryText}>{summary}</Text>
          </View>
          {savedMessage ? <Text style={styles.savedNote}>{savedMessage}</Text> : null}
          {errorMessage ? <Text style={styles.errorNote}>{errorMessage}</Text> : null}
          <RoyalButton
            label={
              submitting
                ? (isFr ? 'Envoi de la demande...' : 'Sending inquiry...')
                : serverConfirmed
                  ? (isFr ? 'Demande confirmée' : 'Quote Request Confirmed')
                  : (isFr ? 'Envoyer la demande de devis' : 'Send Quote Request')
            }
            icon={serverConfirmed ? 'checkmark-circle-outline' : 'paper-plane-outline'}
            disabled={submitting || serverConfirmed}
            onPress={submitDirectQuote}
          />
          <Pressable onPress={openWhatsApp} style={styles.emailBtn}>
            <Ionicons name="logo-whatsapp" size={18} color={royalTheme.colors.gold} />
            <Text style={styles.emailText}>{isFr ? 'Concierge WhatsApp' : 'WhatsApp concierge'}</Text>
          </Pressable>
          <Pressable onPress={openEmail} style={styles.emailBtn}>
            <Ionicons name="mail-outline" size={18} color={royalTheme.colors.gold} />
            <Text style={styles.emailText}>{isFr ? 'Demander un devis par e-mail' : 'Email quote request'}</Text>
          </Pressable>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>
              {savedMessage ? (isFr ? 'Terminé' : 'Done') : (isFr ? 'Plus tard' : 'Not now')}
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: royalTheme.colors.backgroundDeep,
    borderWidth: 1,
    borderColor: royalTheme.colors.borderStrong,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 10,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginBottom: 4,
  },
  kicker: { color: royalTheme.colors.goldSoft, fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 1.6, textAlign: 'center' },
  title: { color: royalTheme.colors.text, fontSize: 22, fontFamily: royalFonts.display, textAlign: 'center' },
  text: { color: royalTheme.colors.textMuted, fontSize: 12, lineHeight: 18, fontFamily: royalFonts.ui, textAlign: 'center' },
  summaryBox: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    backgroundColor: royalTheme.colors.surface,
    padding: 14,
    gap: 6,
  },
  summaryTitle: { color: royalTheme.colors.text, fontFamily: royalFonts.uiExtraBold, fontSize: 14 },
  summaryText: { color: royalTheme.colors.textMuted, fontFamily: royalFonts.ui, fontSize: 12, lineHeight: 17 },
  savedNote: {
    color: '#20efe3',
    fontFamily: royalFonts.uiBold,
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 4,
  },
  errorNote: {
    color: '#ffb4a2',
    fontFamily: royalFonts.uiBold,
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 4,
  },
  emailBtn: {
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emailText: { color: royalTheme.colors.gold, fontFamily: royalFonts.uiExtraBold, fontSize: 13 },
  closeBtn: { alignItems: 'center', paddingVertical: 8 },
  closeText: { color: royalTheme.colors.textFaint, fontFamily: royalFonts.uiBold, fontSize: 12 },
});
