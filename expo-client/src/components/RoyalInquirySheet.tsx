import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { loadMobileUser } from '../AuthStorage';
import {
  getOrCreateInquiryDraft,
  saveInquiryDraft,
  submitBookingInquiryOnce,
} from '../BookingStorage';
import { getAuthenticatedCrowdUser } from '../crowdFeedService';
import { buildMobileWhatsAppUrl, loadMobileBookingSettings, type MobileBookingSettings } from '../mobileBookingSettings';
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
  const scopeId = getAuthenticatedCrowdUser()?.uid || 'guest';
  const intentKey = useMemo(() => `sheet_${category}_${itemId}`, [category, itemId]);
  const inFlightRef = useRef(false);

  const [settings, setSettings] = useState<MobileBookingSettings | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverConfirmed, setServerConfirmed] = useState(false);
  const [clientRequestId, setClientRequestId] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [contactInput, setContactInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');

  useEffect(() => {
    if (!visible) return;
    let active = true;
    setSavedMessage(null);
    setDraftNotice(null);
    setErrorMessage(null);
    setServerConfirmed(false);
    setSubmitting(false);
    inFlightRef.current = false;

    void (async () => {
      const [loadedSettings, user, draft] = await Promise.all([
        loadMobileBookingSettings().catch(() => null),
        loadMobileUser().catch(() => null),
        getOrCreateInquiryDraft(
          {
            intentKey,
            itemId,
            itemTitle: title,
            category,
            name: 'Guest Traveler',
            email: '',
            phone: '',
            date: 'Flexible',
            travelers: '2',
            price: 'Quote on request',
            note: summary,
          },
          scopeId,
        ).catch(() => null),
      ]);
      if (!active) return;
      if (loadedSettings) setSettings(loadedSettings);
      if (draft?.clientRequestId) setClientRequestId(draft.clientRequestId);
      setContactInput(draft?.email || user?.contact || '');
      setPhoneInput(draft?.phone || user?.phone || '');
    })();

    return () => {
      active = false;
    };
  }, [visible, intentKey, itemId, title, category, summary, scopeId]);

  const persistDraftInputs = (email: string, phone: string) => {
    if (!clientRequestId || serverConfirmed) return;
    void saveInquiryDraft(
      {
        intentKey,
        clientRequestId,
        itemId,
        itemTitle: title,
        category,
        name: 'Guest Traveler',
        email,
        phone,
        date: 'Flexible',
        travelers: '2',
        price: 'Quote on request',
        note: summary,
        updatedAt: new Date().toISOString(),
      },
      scopeId,
    );
  };

  const submitDirectQuote = async () => {
    if (inFlightRef.current || submitting || serverConfirmed) return;
    const user = await loadMobileUser().catch(() => null);
    const email = contactInput.trim();
    const phone = phoneInput.trim();
    if (!email && !phone) {
      setErrorMessage(
        isFr
          ? 'Veuillez saisir votre e-mail ou numéro WhatsApp pour recevoir notre devis.'
          : 'Please enter your email or phone/WhatsApp number so our team can send your quote.',
      );
      return;
    }

    inFlightRef.current = true;
    setSubmitting(true);
    setErrorMessage(null);
    setDraftNotice(null);
    try {
      const result = await submitBookingInquiryOnce(
        {
          intentKey,
          clientRequestId: clientRequestId || undefined,
          itemId,
          itemTitle: title,
          category,
          source: 'inquiry-sheet-direct',
          price: 'Quote on request',
          name: user?.name || 'Guest Traveler',
          email,
          phone,
          date: 'Flexible',
          travelers: '2',
          note: summary,
        },
        scopeId,
      );

      if (!result.ok) {
        setClientRequestId(result.clientRequestId);
        setErrorMessage(
          result.error ||
            (isFr
              ? 'Impossible de confirmer la réception côté serveur. Votre brouillon est conservé — réessayez sans risque.'
              : 'Could not confirm receipt with our server. Your draft is preserved so you can retry safely.'),
        );
        return;
      }

      setServerConfirmed(true);
      setSavedMessage(
        isFr
          ? `Demande enregistrée (Réf. : ${result.referenceNumber}). Statut : en attente de confirmation de notre équipe.`
          : `Inquiry received (Ref: ${result.referenceNumber}). Status: Pending team confirmation — saved to your Bookings.`,
      );
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  // Opening WhatsApp or Email ONLY opens an external draft app — NEVER silently marks sent or booked.
  const openWhatsApp = async () => {
    const message = `Ceylon Royal Travels quote request\n${title}\n${summary}`;
    const url = buildMobileWhatsAppUrl(settings?.whatsappNumber || '94714938118', message);
    try {
      await Linking.openURL(url);
      setDraftNotice(
        isFr
          ? 'Brouillon WhatsApp ouvert. Non envoyé ni réservé tant que vous ne l’envoyez pas.'
          : 'WhatsApp draft opened — not submitted or booked until you send the message and our team confirms.',
      );
    } catch {
      setErrorMessage(
        isFr
          ? 'Impossible d’ouvrir WhatsApp sur cet appareil.'
          : 'Could not open WhatsApp on this device.',
      );
    }
  };

  const openEmail = async () => {
    const recipient = settings?.contactEmail || 'inquiry@disruptive.lk';
    const subject = encodeURIComponent(`Quote request: ${title}`);
    const body = encodeURIComponent(`${summary}\n\nPlease share a quote-ready Sri Lanka plan.`);
    try {
      await Linking.openURL(`mailto:${recipient}?subject=${subject}&body=${body}`);
      setDraftNotice(
        isFr
          ? 'Brouillon e-mail ouvert. Non envoyé ni réservé tant que vous ne l’envoyez pas.'
          : 'Email draft opened — not submitted or booked until you send the email and our team confirms.',
      );
    } catch {
      setErrorMessage(
        isFr
          ? 'Impossible d’ouvrir votre messagerie sur cet appareil.'
          : 'Could not open your email app on this device.',
      );
    }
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
          <TextInput
            value={contactInput}
            onChangeText={(value) => {
              setContactInput(value);
              persistDraftInputs(value, phoneInput);
            }}
            placeholder={isFr ? 'Votre e-mail (ex: nom@exemple.com)' : 'Your email (e.g. name@example.com)'}
            placeholderTextColor="rgba(255,255,255,0.45)"
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!serverConfirmed && !submitting}
            accessibilityLabel={isFr ? 'Votre adresse e-mail' : 'Your email address'}
            style={styles.contactInput}
          />
          <TextInput
            value={phoneInput}
            onChangeText={(value) => {
              setPhoneInput(value);
              persistDraftInputs(contactInput, value);
            }}
            placeholder={isFr ? 'Téléphone / WhatsApp (optionnel si e-mail fourni)' : 'Phone / WhatsApp (optional if email provided)'}
            placeholderTextColor="rgba(255,255,255,0.45)"
            keyboardType="phone-pad"
            editable={!serverConfirmed && !submitting}
            accessibilityLabel={isFr ? 'Téléphone ou WhatsApp' : 'Phone or WhatsApp number'}
            style={styles.contactInput}
          />
          {savedMessage ? <Text style={styles.savedNote}>{savedMessage}</Text> : null}
          {draftNotice ? <Text style={styles.draftNote}>{draftNotice}</Text> : null}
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
            onPress={() => void submitDirectQuote()}
          />
          <Pressable onPress={() => void openWhatsApp()} style={styles.emailBtn} accessibilityRole="button">
            <Ionicons name="logo-whatsapp" size={18} color={royalTheme.colors.gold} />
            <Text style={styles.emailText}>{isFr ? 'Ouvrir un brouillon WhatsApp' : 'Open WhatsApp draft'}</Text>
          </Pressable>
          <Pressable onPress={() => void openEmail()} style={styles.emailBtn} accessibilityRole="button">
            <Ionicons name="mail-outline" size={18} color={royalTheme.colors.gold} />
            <Text style={styles.emailText}>{isFr ? 'Ouvrir un brouillon e-mail' : 'Open email draft'}</Text>
          </Pressable>
          <Pressable onPress={onClose} style={styles.closeBtn} accessibilityRole="button">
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
  draftNote: {
    color: '#ffd275',
    fontFamily: royalFonts.uiSemiBold,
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
  contactInput: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    backgroundColor: 'rgba(255,255,255,0.05)',
    color: royalTheme.colors.text,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    fontFamily: royalFonts.ui,
  },
});
